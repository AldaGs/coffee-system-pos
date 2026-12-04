import { Icon } from '@iconify/react';
import { useState, useEffect } from 'react';
import {
  hasLocalCredential,
  getLocalEmail,
  createLocalCredential,
  verifyLocalCredential,
  setLocalPin,
} from '../utils/localAuth';
import { useMenuStore } from '../store/useMenuStore';
import css from './LocalAuthGate.module.css';

// Local ('guest') mode replacement for App.jsx's Supabase device-login gate.
// Self-detects whether this device already has an owner credential:
//   - none yet  → "create" intent: set email + password (the device lock).
//   - exists    → "unlock" intent: verify to enter the app.
// On success it calls onAuthed(), which lets App render the main app.
export default function LocalAuthGate({ onAuthed }) {
  const [intent, setIntent] = useState(null); // 'create' | 'unlock'
  const [createStep, setCreateStep] = useState('account'); // 'account' | 'pin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      const exists = await hasLocalCredential();
      if (!alive) return;
      if (exists) {
        const savedEmail = await getLocalEmail();
        if (alive && savedEmail) setEmail(savedEmail);
      }
      if (alive) setIntent(exists ? 'unlock' : 'create');
    })();
    return () => { alive = false; };
  }, []);

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Validate the account fields (email + password) shared by both intents.
  const accountError = () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) return 'Ingresa un correo válido.';
    if (!password || password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();

    // --- UNLOCK: single step ---
    if (intent === 'unlock') {
      const aErr = accountError();
      if (aErr) { setError(aErr); return; }
      setBusy(true);
      try {
        const ok = await verifyLocalCredential(cleanEmail, password);
        if (!ok) { setError('Correo o contraseña incorrectos.'); setBusy(false); return; }
        onAuthed();
      } catch (err) {
        console.error('Local auth failed:', err);
        setError('Algo salió mal. Intenta de nuevo.');
        setBusy(false);
      }
      return;
    }

    // --- CREATE, step 1: account → advance to PIN step ---
    if (createStep === 'account') {
      const aErr = accountError();
      if (aErr) { setError(aErr); return; }
      if (password !== confirm) { setError('Las contraseñas no coinciden.'); return; }
      setCreateStep('pin');
      return;
    }

    // --- CREATE, step 2: PIN → create everything ---
    if (!/^\d{4,6}$/.test(pin)) {
      setError('El PIN debe tener entre 4 y 6 dígitos.');
      return;
    }
    if (pin !== confirmPin) {
      setError('Los PIN no coinciden.');
      return;
    }
    setBusy(true);
    try {
      await createLocalCredential(cleanEmail, password);
      // Admin PIN: id 0 is the master PIN, id 1 is the "Admin" cashier. Both
      // are set to the chosen PIN; the owner can add cashiers later in Admin.
      await setLocalPin(0, pin);
      await setLocalPin(1, pin);
      // Seed the Admin cashier so the lock screen + admin gate work (replaces
      // the old hardcoded default cashiers). PINs are NOT stored in the menu
      // cache — they live in app_local.
      const store = useMenuStore.getState();
      const existing = store.menuData || {};
      store.setMenuData({
        ...existing,
        cashiers: existing.cashiers?.length
          ? existing.cashiers
          : [{ id: 1, name: 'Admin', role: 'admin', isAdmin: true }],
      });
      onAuthed();
    } catch (err) {
      console.error('Local auth failed:', err);
      setError('Algo salió mal. Intenta de nuevo.');
      setBusy(false);
    }
  };

  // Brief skeleton while we detect create vs unlock — avoids a flash of the
  // wrong title/fields.
  if (intent === null) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
      </div>
    );
  }

  const isCreate = intent === 'create';
  const isPinStep = isCreate && createStep === 'pin';
  const showAccountFields = !isPinStep; // unlock + create-account step

  const headerIcon = isPinStep ? 'lucide:shield' : (isCreate ? 'lucide:store' : 'lucide:lock');
  const headerTitle = isPinStep ? 'Crea tu PIN' : (isCreate ? 'Crea tu tienda local' : 'Desbloquea tu tienda');
  const headerSubtitle = isPinStep
    ? 'Elige un PIN de 4 a 6 dígitos para desbloquear la caja y el panel.'
    : (isCreate
        ? 'Tus datos se guardan solo en este dispositivo. Sin nube, sin cuentas.'
        : 'Ingresa tu correo y contraseña para continuar.');
  const submitLabel = isPinStep ? 'Empezar' : (isCreate ? 'Continuar' : 'Entrar');
  const submitIcon = busy ? 'lucide:loader-2' : (isPinStep ? 'lucide:rocket' : (isCreate ? 'lucide:arrow-right' : 'lucide:unlock'));

  return (
    <div className={`ui-center ${css.center}`}>
      <div className={`fade-in ui-r-xl ui-border ${css.box}`}>
        <div className={css.box2}>
          <div className={`ui-r-xl ui-center ui-fs-3xl ${css.center2}`}>
            <Icon icon={headerIcon} />
          </div>
          <h2 className={`ui-text-main ui-fs-xl ui-fw-heavy ${css.title}`}>
            {headerTitle}
          </h2>
          <p className={`ui-text-muted ui-fs-md ${css.text}`}>
            {headerSubtitle}
          </p>
          {isCreate && (
            <div className={`ui-flex ui-gap-2 ${css.row}`}>
              {['account', 'pin'].map((s) => (
                <span key={s} className={`ui-r-xxs ${css.text2} ${(createStep === s || (s === 'account' && isPinStep)) ? css.textOn : css.textOff}`} />
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="ui-stack ui-gap-6">
          {showAccountFields && (
          <div className="ui-stack ui-gap-3">
            <label className="ui-text-main ui-fs-sm ui-fw-bold">Correo</label>
            <div className={css.box3}>
              <Icon icon="lucide:mail" className={css.Icon} />
              <input type="email" placeholder="tu@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={busy || (!isCreate && !!email)} className={`ui-r-md ui-border ui-text-main ui-fs-md ${css.input}`} />
            </div>
          </div>
          )}

          {showAccountFields && (
          <div className="ui-stack ui-gap-3">
            <label className="ui-text-main ui-fs-sm ui-fw-bold">Contraseña</label>
            <div className={css.box3}>
              <Icon icon="lucide:key" className={css.Icon} />
              <input type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} disabled={busy} className={`ui-r-md ui-border ui-text-main ui-fs-md ${css.input2}`} />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className={`ui-flex ui-text-muted ui-clickable ${css.row2}`} aria-label={showPassword ? 'Ocultar' : 'Mostrar'}>
                <Icon icon={showPassword ? 'lucide:eye-off' : 'lucide:eye'} />
              </button>
            </div>
          </div>
          )}

          {showAccountFields && isCreate && (
            <div className="ui-stack ui-gap-3">
              <label className="ui-text-main ui-fs-sm ui-fw-bold">Confirmar contraseña</label>
              <div className={css.box3}>
                <Icon icon="lucide:key" className={css.Icon} />
                <input type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} disabled={busy} className={`ui-r-md ui-border ui-text-main ui-fs-md ${css.input}`} />
              </div>
            </div>
          )}

          {isPinStep && (
            <>
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-main ui-fs-sm ui-fw-bold">PIN de administrador</label>
                <div className={css.box3}>
                  <Icon icon="lucide:shield" className={css.Icon} />
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    autoFocus
                    placeholder="••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    disabled={busy}
                    className={`ui-r-md ui-border ui-text-main ui-fs-lg ${css.input3}`}
                  />
                </div>
              </div>

              <div className="ui-stack ui-gap-3">
                <label className="ui-text-main ui-fs-sm ui-fw-bold">Confirma tu PIN</label>
                <div className={css.box3}>
                  <Icon icon="lucide:shield-check" className={css.Icon} />
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="••••"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    disabled={busy}
                    className={`ui-r-md ui-border ui-text-main ui-fs-lg ${css.input3}`}
                  />
                </div>
                <small className="ui-text-muted">Entre 4 y 6 dígitos.</small>
              </div>
            </>
          )}

          {showAccountFields && isCreate && (
            <div className={`ui-r-md ui-flex ui-gap-4 ui-fs-sm ${css.row3}`}>
              <Icon icon="lucide:alert-triangle" className={css.Icon2} />
              <span>Guarda bien tu contraseña y PIN: al ser solo locales, no se pueden recuperar si los olvidas o borras los datos del navegador.</span>
            </div>
          )}

          <button type="submit" disabled={busy} className={`ui-r-md ui-center ui-gap-4 ui-fs-md ui-fw-bold ${css.center3} ${(busy) ? css.centerOn : css.centerOff}`}>
            <Icon icon={submitIcon} className={`${(busy) ? css.IconOn : css.IconOff}`} />
            <span>{busy ? 'Un momento…' : submitLabel}</span>
          </button>

          {isPinStep && !busy && (
            <button type="button" onClick={() => { setError(''); setCreateStep('account'); }} className={`ui-center ui-gap-2 ui-text-muted ui-fs-sm ui-clickable ${css.center4}`}>
              <Icon icon="lucide:arrow-left" /> Volver
            </button>
          )}

          {error && (
            <div className={`ui-r-md ui-flex ui-gap-4 ui-fs-sm ${css.row4}`}>
              <Icon icon="lucide:alert-circle" className={css.Icon2} />
              <span>{error}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
