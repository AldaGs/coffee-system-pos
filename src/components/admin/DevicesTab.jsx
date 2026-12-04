import { Icon } from '@iconify/react';
import { useState, useMemo, useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import PendingSyncCard from './PendingSyncCard';
import InfoTip from '../shared/InfoTip';
import { useFlash } from '../../hooks/useFlash';
import css from './DevicesTab.module.css';

const DEVICE_EMAIL_DOMAIN = 'device.tinypos.com';

// Session-scoped keys for the burn-after-reading OAuth round-trip.
// The Management token no longer passes through JS — it lives in an HttpOnly
// cookie set by /api/auth/callback and rides along on our /api calls. `pending`
// holds the form values the user typed before being sent to Supabase; `done`
// is the "OAuth completed, resume provisioning" signal App.jsx sets on return.
// Both are cleared as soon as the device is provisioned (or on failure).
const SS_PENDING = 'tinypos_pending_device';
const SS_OAUTH_FLAG = 'tinypos_devices_oauth_pending';
const SS_OAUTH_DONE = 'tinypos_devices_oauth_done';

// Fire-and-forget burn of the HttpOnly Management-token cookie once we're done.
function clearMgmtToken() {
  try { fetch('/api/supabase?op=clear', { method: 'POST' }).catch(() => {}); } catch { /* noop */ }
}

// Scope: only what's needed to read the project's api keys. Compare with the
// install flow which additionally needs database read/write.
// Scope now lives server-side in api/auth/start.js (flow=devices).

function slugifyDeviceName(name) {
  return (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 32);
}

function projectRefFromUrl(url) {
  // Supabase project URLs are `https://<ref>.supabase.co`.
  try {
    const host = new URL(url).hostname;
    return host.split('.')[0] || null;
  } catch {
    return null;
  }
}

// Cheap email regex — good enough to reject obvious typos before we ship the
// value to Supabase Auth. Auth will do its own stricter check server-side.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function DevicesTab({ showAlert, showConfirm }) {
  const { t } = useTranslation();
  // `deviceName` is reused for both modes: in default mode it's the
  // human-readable identifier that we slugify; in custom-email mode it's
  // the literal email the admin typed.
  const [deviceName, setDeviceName] = useState('');
  const [useCustomEmail, setUseCustomEmail] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState(''); // 'authorizing' | 'provisioning' | ''
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const [copied, flashCopied] = useFlash(1500, null);

  const slug = useMemo(() => slugifyDeviceName(deviceName), [deviceName]);
  const previewEmail = useCustomEmail
    ? (deviceName.trim().toLowerCase())
    : (slug ? `${slug}@${DEVICE_EMAIL_DOMAIN}` : '');

  const supabaseUrl = typeof window !== 'undefined' ? localStorage.getItem('tinypos_supabase_url') : null;

  // Guards against running the post-OAuth resume more than once if React
  // re-runs effects (StrictMode dev double-invoke, fast refresh, etc.).
  const resumedRef = useRef(false);

  // ---- Core: trade token → service_role → user, then burn -----------------
  const provisionDevice = async (pending) => {
    setError('');
    setSubmitting(true);
    setSubmitStep('provisioning');

    const cleanup = () => {
      try {
        sessionStorage.removeItem(SS_OAUTH_DONE);
        sessionStorage.removeItem(SS_PENDING);
      } catch { /* noop */ }
      // Drop the Management-token cookie now that we're finished with it.
      clearMgmtToken();
    };

    try {
      const url = pending.supabaseUrl || supabaseUrl;
      const projectRef = projectRefFromUrl(url);
      if (!projectRef) {
        throw new Error(t('devices.errorMissingProject'));
      }

      // 1. Fetch the project's API keys. The short-lived Management token rides
      //    along as the HttpOnly cookie on this same-origin request.
      const keysRes = await fetch(`/api/get-keys?projectRef=${encodeURIComponent(projectRef)}`);
      if (keysRes.status === 401 || keysRes.status === 403) {
        throw new Error(t('devices.errorAuthExpired'));
      }
      const keysData = await keysRes.json().catch(() => ({}));
      if (!keysRes.ok) {
        throw new Error(keysData?.message || keysData?.error || t('devices.errorFetchKeys'));
      }
      const serviceRoleObj = Array.isArray(keysData)
        ? keysData.find((k) => k.name === 'service_role')
        : null;
      if (!serviceRoleObj?.api_key) {
        throw new Error(t('devices.errorFetchKeys'));
      }

      // 2. Hand the in-memory key to the proxy. It's never written to disk.
      const addRes = await fetch('/api/add-device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supabaseUrl: url,
          serviceRoleKey: serviceRoleObj.api_key,
          email: pending.email,
          password: pending.password,
        }),
      });
      const addData = await addRes.json().catch(() => ({}));
      if (!addRes.ok || !addData.success) {
        throw new Error(addData.error || t('devices.errorCreateFailed'));
      }

      setCreated({
        deviceName: pending.deviceName,
        email: pending.email,
        password: pending.password,
      });
      setDeviceName('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      // Burn: regardless of success or failure, the elevated credential
      // and the pending payload are removed.
      cleanup();
      setSubmitting(false);
      setSubmitStep('');
    }
  };

  // ---- Post-OAuth resume ---------------------------------------------------
  // If the user just came back from Supabase OAuth, App.jsx has set the
  // `done` flag and stripped the marker from the URL; the token itself is in
  // the HttpOnly cookie. Here we detect the pending state, fetch the
  // service_role, mint the device, and wipe everything.
  const resumeProvisioning = useEffectEvent((pending) => provisionDevice(pending));
  useEffect(() => {
    if (resumedRef.current) return;
    const done = typeof window !== 'undefined' ? sessionStorage.getItem(SS_OAUTH_DONE) === '1' : false;
    const pendingRaw = typeof window !== 'undefined' ? sessionStorage.getItem(SS_PENDING) : null;
    if (!done || !pendingRaw) return;
    resumedRef.current = true;

    let pending;
    try {
      pending = JSON.parse(pendingRaw);
    } catch {
      sessionStorage.removeItem(SS_OAUTH_DONE);
      sessionStorage.removeItem(SS_PENDING);
      clearMgmtToken();
      return;
    }

    // Provisioning starts as soon as the tab mounts post-OAuth, once per round-trip.
    resumeProvisioning(pending);
  }, []);

  // ---- Submit: validate, stash, redirect to Supabase OAuth ---------------
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    let email;
    if (useCustomEmail) {
      email = deviceName.trim().toLowerCase();
      if (!EMAIL_RE.test(email)) {
        setError(t('devices.errorInvalidEmail'));
        return;
      }
    } else {
      if (!slug) {
        setError(t('devices.errorInvalidName'));
        return;
      }
      email = `${slug}@${DEVICE_EMAIL_DOMAIN}`;
    }
    if (!password || password.length < 6) {
      setError(t('devices.errorShortPassword'));
      return;
    }
    if (!supabaseUrl) {
      setError(t('devices.errorMissingCreds'));
      return;
    }

    // Stash the form values so we can resume after the OAuth round-trip.
    // sessionStorage is tab-scoped and cleared on close — acceptable for a
    // short-lived hand-off. The Management token never lands in sessionStorage
    // anymore; it stays in the HttpOnly cookie and is burned once provisioning
    // completes.
    try {
      sessionStorage.setItem(SS_PENDING, JSON.stringify({
        deviceName: deviceName.trim(),
        email,
        password,
        supabaseUrl,
      }));
      sessionStorage.setItem(SS_OAUTH_FLAG, '1');
    } catch { /* noop */ }

    setSubmitting(true);
    setSubmitStep('authorizing');

    // Server-side OAuth start: random state + PKCE, and the scope for this
    // flow (api_keys_read) is chosen there, not here.
    window.location.href = '/api/auth/start?flow=devices';
  };

  const copyToClipboard = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      flashCopied(label);
    } catch {
      // ignore
    }
  };

  return (
    <div className="admin-section fade-in">
      <div className={`admin-section-header ${css.boxTitle}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.title}`}>{t('devices.title')}{' '}<InfoTip text={t('pageInfo.devices')} section="devices" /></h1>
        <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>
          {t('devices.subtitle')}
        </p>
      </div>

      {/* Burn-after-reading explainer — always shown above the form. */}
      <div className={`ui-r-md ui-flex ui-gap-4 ui-text-main ui-fs-sm ${css.rowAuthBanner}`}>
        <Icon icon="lucide:shield-check" className={css.Icon} />
        <div>{t('devices.authBanner')}</div>
      </div>

      <div className={css.boxFormTitle}>

        {/* CREATE DEVICE FORM */}
        <form onSubmit={handleSubmit} className="ui-card ui-stack ui-gap-7">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.title}`}>
            <Icon icon="lucide:tablet-smartphone" className={css.Icon2} />
            {t('devices.formTitle')}
          </h3>

          <div className="ui-stack ui-gap-5">
            {/* Email-mode toggle: default 'auto' generates slug@device.tinypos.com.
                'custom' lets the admin type any email — useful when the hardware
                already belongs to a known person/account. */}
            <div className={`ui-border ui-r-md ui-row ui-gap-4 ${css.row}`}>
              <Icon icon="lucide:at-sign" className={css.Icon2} />
              <div className="ui-grow">
                <div className="ui-text-main ui-fs-sm ui-fw-bold">
                  {useCustomEmail ? t('devices.modeCustomLabel') : t('devices.modeAutoLabel')}
                </div>
                <div className="ui-text-muted ui-fs-xs">
                  {useCustomEmail ? t('devices.modeCustomHint') : t('devices.modeAutoHint')}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={useCustomEmail}
                onClick={() => { setUseCustomEmail(v => !v); setDeviceName(''); }}
                disabled={submitting}
                className={`ui-r-pill ui-shrink-0 ui-clickable ${css.btn} ${(useCustomEmail) ? css.btnOn : css.btnOff}`}
              >
                <span aria-hidden="true" className={`ui-r-round ${css.text} ${(useCustomEmail) ? css.textOn : css.textOff}`} />
              </button>
            </div>

            <div className="ui-stack ui-gap-3">
              <label className="ui-text-main ui-fs-sm ui-fw-bold">
                {useCustomEmail ? t('devices.fieldEmail') : t('devices.fieldName')}
              </label>
              <input
                type={useCustomEmail ? 'email' : 'text'}
                placeholder={useCustomEmail ? t('devices.fieldEmailPlaceholder') : t('devices.fieldNamePlaceholder')}
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                className={`ui-border ui-r-md ui-text-main ui-fw-bold ${css.input}`}
                disabled={submitting}
                required
              />
              <small className={`ui-row ui-gap-2 ui-text-muted ${css.rowPreviewPrefix}`}>
                {previewEmail ? (
                  <>
                    <Icon icon="lucide:at-sign" className={css.Icon3} />
                    <span>{t('devices.previewPrefix')} <strong className="ui-text-main">{previewEmail}</strong></span>
                  </>
                ) : (
                  <span>{useCustomEmail ? t('devices.previewHintEmail') : t('devices.previewHint')}</span>
                )}
              </small>
            </div>

            <div className="ui-stack ui-gap-3">
              <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('devices.fieldPassword')}</label>
              <div className={css.boxFieldPasswordPlaceholder}>
                <Icon icon="lucide:key-round" className={css.Icon4} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('devices.fieldPasswordPlaceholder')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`ui-border ui-r-md ui-text-main ui-fw-bold ${css.inputFieldPasswordPlaceholder}`}
                  disabled={submitting}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className={`ui-flex ui-text-muted ui-clickable ${css.row2}`}
                  aria-label={showPassword ? t('devices.hidePassword') : t('devices.showPassword')}
                >
                  <Icon icon={showPassword ? 'lucide:eye-off' : 'lucide:eye'} />
                </button>
              </div>
            </div>

            {error && (
              <div className={`ui-r-md ui-row ui-gap-4 ui-fs-sm ${css.row3}`}>
                <Icon icon="lucide:alert-circle" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`ui-r-lg ui-center ui-gap-4 ui-fs-md ui-fw-heavy ${css.center} ${(submitting) ? css.centerOn : css.centerOff}`}
            >
              <Icon
                icon={submitting ? 'lucide:loader-2' : 'lucide:shield-check'}
 className={`${(submitting) ? css.IconOn : css.IconOff}`}
              />
              {submitting
                ? (submitStep === 'provisioning' ? t('devices.provisioning') : t('devices.authorizing'))
                : t('devices.authorize')}
            </button>
            <small className="ui-center ui-gap-2 ui-text-muted">
              <Icon icon="lucide:shield-check" className={css.Icon5} />
              {t('devices.securityNote')}
            </small>
          </div>
        </form>
      </div>

      {/* SUCCESS MODAL */}
      {created && (
        <div
          onClick={() => setCreated(null)}
          className={`ui-center ${css.centerSuccessTitle}`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`ui-border ui-stack ui-gap-6 ${css.stackSuccessTitle}`}
          >
            <div className="ui-row ui-gap-5">
              <div className={`ui-r-round ui-center ui-fs-xl ${css.center2}`}>
                <Icon icon="lucide:check-circle-2" />
              </div>
              <div>
                <h2 className={`ui-text-main ui-fs-xl ui-fw-heavy ${css.title}`}>{t('devices.successTitle')}</h2>
                <p className={`ui-text-muted ui-fs-sm ${css.successSubtitle}`}>
                  {t('devices.successSubtitle')}
                </p>
              </div>
            </div>

            {created.deviceName && (
              <div className={`ui-r-md ui-border ${css.boxFieldDevice}`}>
                <div className={`ui-text-muted ui-fs-xs ui-fw-bold ${css.fieldDevice}`}>{t('devices.fieldDevice')}</div>
                <div className={`ui-text-main ui-fs-md ui-fw-heavy ${css.box}`}>{created.deviceName}</div>
              </div>
            )}

            <div className="ui-stack ui-gap-4">
              <CredentialRow
                label={t('devices.successFieldEmail')}
                value={created.email}
                icon="lucide:at-sign"
                copied={copied === 'email'}
                onCopy={() => copyToClipboard(created.email, 'email')}
                copyLabel={t('devices.copy')}
                copiedLabel={t('devices.copied')}
                ariaLabel={t('devices.copyAria').replace('{label}', t('devices.successFieldEmail'))}
              />
              <CredentialRow
                label={t('devices.fieldPassword')}
                value={created.password}
                icon="lucide:key-round"
                mono
                copied={copied === 'password'}
                onCopy={() => copyToClipboard(created.password, 'password')}
                copyLabel={t('devices.copy')}
                copiedLabel={t('devices.copied')}
                ariaLabel={t('devices.copyAria').replace('{label}', t('devices.fieldPassword'))}
              />
            </div>

            <div className={`ui-r-md ui-flex ui-gap-4 ui-fs-sm ${css.rowWarnSavePassword}`}>
              <Icon icon="lucide:alert-triangle" className={css.Icon6} />
              <span>{t('devices.warnSavePassword')}</span>
            </div>

            <div className={`ui-flex ui-gap-4 ${css.rowDone}`}>
              <button
                onClick={() => copyToClipboard(`${created.email}\n${created.password}`, 'both')}
                className={`ui-border ui-r-md ui-row ui-gap-3 ui-text-main ui-fw-bold ui-clickable ${css.row4}`}
              >
                <Icon icon={copied === 'both' ? 'lucide:check' : 'lucide:copy'} />
                {copied === 'both' ? t('devices.copyAllDone') : t('devices.copyAll')}
              </button>
              <button
                onClick={() => setCreated(null)}
                className={`ui-r-md ui-row ui-gap-3 ui-fw-heavy ui-clickable ${css.done}`}
              >
                <Icon icon="lucide:check" />
                {t('devices.done')}
              </button>
            </div>
          </div>
        </div>
      )}

      <PendingSyncCard showAlert={showAlert} showConfirm={showConfirm} />
    </div>
  );
}

function CredentialRow({ label, value, icon, mono, copied, onCopy, copyLabel, copiedLabel, ariaLabel }) {
  return (
    <div className={`ui-r-md ui-border ui-row ui-gap-5 ${css.row5}`}>
      <div className={`ui-r-md ui-center ui-shrink-0 ui-text-brand ${css.center3}`}>
        <Icon icon={icon} />
      </div>
      <div className="ui-grow">
        <div className={`ui-text-muted ui-fs-xs ui-fw-bold ${css.fieldDevice}`}>{label}</div>
        <div className={`ui-text-main ui-fs-md ui-fw-heavy ${css.box2} ${(mono) ? css.boxOn : css.boxOff}`}>
          {value}
        </div>
      </div>
      <button
        type="button"
        onClick={onCopy}
        className={`ui-border ui-r-md ui-row ui-gap-2 ui-text-main ui-fs-sm ui-fw-bold ui-clickable ${css.row6}`}
        aria-label={ariaLabel}
      >
        <Icon icon={copied ? 'lucide:check' : 'lucide:copy'} />
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  );
}

export default DevicesTab;
