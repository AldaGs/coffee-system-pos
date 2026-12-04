import { Icon } from '@iconify/react';
import InfoTip from '../../shared/InfoTip';
import { SettingToggle, TimezonePicker } from './fields';
import { parseColorToHex } from './parseColor';
import { useTranslation } from '../../../hooks/useTranslation';

export function StoreIdentitySection({ brandColorInput, brandColorInvalid, commitBrandColor, generalSettings, setBrandColorInput, setBrandColorInvalid, setGeneralSettings }) {
  const { t } = useTranslation();
  return (
    <>
    <div className="ui-stack ui-gap-3">
      <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
        <Icon icon="lucide:terminal" style={{ color: 'var(--brand-color)' }} />
        {t('settings.registerName')}
      </label>
      <input type="text" value={generalSettings.name} onChange={(e) => setGeneralSettings({ ...generalSettings, name: e.target.value })} placeholder="e.g., Front Counter iPad" className="ui-border ui-r-md ui-text-main ui-fs-md" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }} />
    </div>

    {/* Store-wide business type. Synced (lives in generalSettings →
        shop_settings), unlike the per-device layout mode below. Sets
        defaults + vocabulary across the app and is read by sibling apps. */}
    <div className="ui-stack ui-gap-3">
      <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
        <Icon icon="lucide:store" style={{ color: 'var(--brand-color)' }} />
        {t('settings.businessType')}
      </label>
      <small className="ui-text-muted" style={{ marginTop: '-2px' }}>{t('settings.businessTypeDesc')}</small>
      <select
        value={generalSettings.businessType || 'restaurant'}
        onChange={(e) => setGeneralSettings({ ...generalSettings, businessType: e.target.value })}
        className="ui-border ui-r-md ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
      >
        <option value="restaurant">{t('settings.bizRestaurant')}</option>
        <option value="quickservice">{t('settings.bizQuickService')}</option>
        <option value="store">{t('settings.bizStore')}</option>
        <option value="ecommerce">{t('settings.bizEcommerce')}</option>
      </select>
    </div>

    {/* FIX: Changed from Grid to Flex + mobile-flex-stack class */}
    <div className="mobile-flex-stack ui-flex ui-gap-6">
      <div className="ui-stack ui-gap-3 ui-flex-1">
        <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
          <Icon icon="lucide:palette" style={{ color: 'var(--brand-color)' }} />
          {t('settings.brandColor')}
        </label>
        <div className="ui-r-md ui-row ui-gap-4" style={{ background: 'var(--bg-main)', padding: '8px', border: `1px solid ${brandColorInvalid ? 'var(--danger, #e53935)' : 'var(--border)'}`, width: '100%', boxSizing: 'border-box' }}>
          <input
            type="color"
            value={generalSettings.brandColor}
            onChange={(e) => {
              setGeneralSettings({ ...generalSettings, brandColor: e.target.value });
              setBrandColorInput(e.target.value);
              setBrandColorInvalid(false);
            }}
            className="ui-r-sm ui-shrink-0 ui-clickable" style={{ width: '40px', height: '40px', border: 'none', padding: 0, overflow: 'hidden', background: 'none' }}
          />
          <input
            type="text"
            value={brandColorInput}
            onChange={(e) => {
              setBrandColorInput(e.target.value);
              const hex = parseColorToHex(e.target.value);
              if (hex) {
                setGeneralSettings({ ...generalSettings, brandColor: hex });
                setBrandColorInvalid(false);
              } else {
                setBrandColorInvalid(true);
              }
            }}
            onBlur={(e) => commitBrandColor(e.target.value)}
            placeholder="#RRGGBB or rgb(r,g,b)"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className="ui-grow ui-text-main ui-fs-sm ui-fw-bold" style={{ fontFamily: 'monospace', background: 'transparent', border: 'none', outline: 'none', padding: '4px 0' }}
          />
        </div>
      </div>

      <div className="ui-stack ui-gap-3 ui-flex-1">
        <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
          <Icon icon="lucide:languages" style={{ color: 'var(--brand-color)' }} />
          {t('settings.language')}
        </label>
        <select
          value={generalSettings.language || 'en'}
          onChange={(e) => setGeneralSettings({ ...generalSettings, language: e.target.value })}
          className="ui-r-md ui-border ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '12px', background: 'var(--bg-main)', outline: 'none' }}
        >
          <option value="en">English (US)</option>
          <option value="es">Español (MX)</option>
        </select>
      </div>
    </div>

    {/* Timezone — used by the menu scheduler (migration 015) to resolve
        brunch/winter/etc. windows in the shop's wall clock instead of UTC. */}
    <div className="ui-stack ui-gap-3">
      <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
        <Icon icon="lucide:clock" style={{ color: 'var(--brand-color)' }} />
        {t('settings.timezone')}
        <span className="ui-text-muted ui-fs-sm ui-fw-regular">
          {t('settings.timezoneHint')}
        </span>
      </label>
      <TimezonePicker
        value={generalSettings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone}
        onChange={tz => setGeneralSettings({ ...generalSettings, timezone: tz })}
      />
    </div>

    <div className="ui-stack ui-gap-3">
      <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
        <Icon icon="lucide:monitor" style={{ color: 'var(--brand-color)' }} />
        {t('settings.colorTheme')}
      </label>
      <select value={generalSettings.isDarkMode} onChange={(e) => setGeneralSettings({ ...generalSettings, isDarkMode: e.target.value === 'true' })} className="ui-border ui-r-md ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}>
        <option value={false}>☀️ {t('settings.lightMode')}</option>
        <option value={true}>🌙 {t('settings.darkMode')}</option>
      </select>
    </div>
    </>
  );
}

export function BrandingSection({ generalSettings, handleAppLogoUpload, setGeneralSettings }) {
  const { t } = useTranslation();
  return (
    <>
    <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
      <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
        <Icon icon="lucide:image" style={{ color: 'var(--brand-color)' }} />
        {t('settings.appBranding')}
      </h3>

      <div className="ui-stack ui-gap-4">
        <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.appLogo')}</label>
        <div className="ui-row ui-wrap ui-gap-5">
          <label className="ui-border ui-r-md ui-row ui-gap-3 ui-text-main ui-fs-sm ui-fw-bold ui-clickable" style={{ padding: '10px 20px', background: 'var(--bg-main)' }}>
            <Icon icon="lucide:upload" />
            {t('common.upload')}
            <input type="file" accept="image/*" onChange={handleAppLogoUpload} style={{ display: 'none' }} />
          </label>
          {generalSettings.appBootLogo && (
            <button
              onClick={() => setGeneralSettings({ ...generalSettings, appBootLogo: null })}
              className="ui-r-md ui-row ui-gap-2 ui-fs-sm ui-fw-bold ui-clickable" style={{ background: 'rgba(231, 76, 60, 0.1)', border: 'none', color: '#e74c3c', padding: '10px 15px' }}
            >
              <Icon icon="lucide:trash-2" />
              {t('settings.removeLogo')}
            </button>
          )}
        </div>

        {generalSettings.appBootLogo ? (
          <div className="ui-r-lg ui-border ui-sep--dashed" style={{ padding: '15px', background: 'var(--bg-main)', textAlign: 'center' }}>
            <img
              src={generalSettings.appBootLogo}
              alt="App Boot Logo"
              style={{ maxHeight: '80px', maxWidth: '100%', objectFit: 'contain' }}
            />
          </div>
        ) : (
          <div className="ui-r-lg ui-border ui-sep--dashed ui-text-muted ui-fs-sm" style={{ padding: '30px', background: 'var(--bg-main)', textAlign: 'center' }}>
            <Icon icon="lucide:image-plus" style={{ fontSize: '2rem', marginBottom: '8px', opacity: 0.3 }} />
            <div>No logo uploaded</div>
          </div>
        )}
        <small className="ui-text-muted" style={{ lineHeight: '1.4' }}>{t('settings.appLogoDesc')}</small>
      </div>
    </div>

    <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
      <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
        <Icon icon="lucide:shield" style={{ color: 'var(--brand-color)' }} />
        {t('settings.security')}
      </h3>
      <div className="ui-stack ui-gap-3">
        <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.autoLock')}</label>
        <div style={{ position: 'relative' }}>
          <Icon icon="lucide:clock" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input type="number" min="0" value={generalSettings.autoLockMinutes} onChange={(e) => setGeneralSettings({ ...generalSettings, autoLockMinutes: parseInt(e.target.value) || 0 })} className="ui-border ui-r-md ui-text-main ui-fs-md" style={{ width: '100%', padding: '12px 12px 12px 38px', background: 'var(--bg-main)', outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <small className="ui-text-muted">{t('settings.autoLockDesc')}</small>
      </div>
    </div>
    </>
  );
}

export function AccessSection({ generalSettings, setGeneralSettings }) {
  const { t } = useTranslation();
  return (
    <>
    {/* --- ACCESS RESTRICTIONS: opt-in RBAC. Off by default so existing
        shops that share PINs keep working unchanged. --- */}
    <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
      <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
        <Icon icon="lucide:lock-keyhole" style={{ color: 'var(--brand-color)' }} />
        {t('settings.accessGroupTitle')}
      </h3>
      <small className="ui-text-muted" style={{ display: 'block', marginBottom: '14px' }}>
        {t('settings.accessGroupDesc')}{' '}<InfoTip text={t('settings.accessGroupInfo')} section="settings" />
      </small>

      <SettingToggle
        icon="lucide:user-cog"
        label={t('settings.strictAdminAccess')}
        desc={t('settings.strictAdminAccessDesc')}
        checked={!!generalSettings.strictAdminAccess}
        onChange={(v) => setGeneralSettings({ ...generalSettings, strictAdminAccess: v })}
      />

      <SettingToggle
        icon="lucide:receipt-text"
        label={t('settings.strictRegisterOverrides')}
        desc={t('settings.strictRegisterOverridesDesc')}
        checked={!!generalSettings.strictRegisterOverrides}
        onChange={(v) => setGeneralSettings({ ...generalSettings, strictRegisterOverrides: v })}
      />
    </div>
    </>
  );
}
