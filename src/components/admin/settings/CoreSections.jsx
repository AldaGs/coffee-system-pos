import { Icon } from '@iconify/react';
import InfoTip from '../../shared/InfoTip';
import { SettingToggle, TimezonePicker } from './fields';
import { parseColorToHex } from './parseColor';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './CoreSections.module.css';
import { getDeviceTheme, setDeviceTheme } from '../../../contexts/theme-context';

export function StoreIdentitySection({ brandColorInput, brandColorInvalid, commitBrandColor, generalSettings, setBrandColorInput, setBrandColorInvalid, setGeneralSettings }) {
  const { t } = useTranslation();
  return (
    <>
    <div className="ui-stack ui-gap-3">
      <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
        <Icon icon="lucide:terminal" className={css.Icon} />
        {t('settings.registerName')}
      </label>
      <input type="text" value={generalSettings.name} onChange={(e) => setGeneralSettings({ ...generalSettings, name: e.target.value })} placeholder="e.g., Front Counter iPad" className={`ui-border ui-r-md ui-text-main ui-fs-md ${css.input}`} />
    </div>

    {/* Store-wide business type. Synced (lives in generalSettings →
        shop_settings), unlike the per-device layout mode below. Sets
        defaults + vocabulary across the app and is read by sibling apps. */}
    <div className="ui-stack ui-gap-3">
      <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
        <Icon icon="lucide:store" className={css.Icon} />
        {t('settings.businessType')}
      </label>
      <small className={`ui-text-muted ${css.businessTypeDesc}`}>{t('settings.businessTypeDesc')}</small>
      <select
        value={generalSettings.businessType || 'restaurant'}
        onChange={(e) => setGeneralSettings({ ...generalSettings, businessType: e.target.value })}
        className={`ui-border ui-r-md ui-text-main ui-fs-md ui-clickable ${css.input}`}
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
          <Icon icon="lucide:palette" className={css.Icon} />
          {t('settings.brandColor')}
        </label>
        <div className={`ui-r-md ui-row ui-gap-4 ${css.row} ${(brandColorInvalid) ? css.rowOn : css.rowOff}`}>
          <input
            type="color"
            value={generalSettings.brandColor}
            onChange={(e) => {
              setGeneralSettings({ ...generalSettings, brandColor: e.target.value });
              setBrandColorInput(e.target.value);
              setBrandColorInvalid(false);
            }}
            className={`ui-r-sm ui-shrink-0 ui-clickable ${css.input2}`}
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
            className={`ui-grow ui-text-main ui-fs-sm ui-fw-bold ${css.input3}`}
          />
        </div>
      </div>

      <div className="ui-stack ui-gap-3 ui-flex-1">
        <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
          <Icon icon="lucide:languages" className={css.Icon} />
          {t('settings.language')}
        </label>
        <select
          value={generalSettings.language || 'en'}
          onChange={(e) => setGeneralSettings({ ...generalSettings, language: e.target.value })}
          className={`ui-r-md ui-border ui-text-main ui-fs-md ui-clickable ${css.select}`}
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
        <Icon icon="lucide:clock" className={css.Icon} />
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
        <Icon icon="lucide:monitor" className={css.Icon} />
        {t('settings.colorTheme')}
      </label>
      <select defaultValue={getDeviceTheme()} onChange={(e) => setDeviceTheme(e.target.value)} className={`ui-border ui-r-md ui-text-main ui-fs-md ui-clickable ${css.input}`}>
        <option value="system">🖥️ {t('settings.systemMode')}</option>
        <option value="light">☀️ {t('settings.lightMode')}</option>
        <option value="dark">🌙 {t('settings.darkMode')}</option>
      </select>
      <span className="ui-text-muted ui-fs-sm">{t('settings.themeDeviceHint')}</span>
    </div>
    </>
  );
}

export function BrandingSection({ generalSettings, handleAppLogoUpload, setGeneralSettings }) {
  const { t } = useTranslation();
  return (
    <>
    <div className={`ui-sep-t ${css.boxAppBranding}`}>
      <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.appBranding}`}>
        <Icon icon="lucide:image" className={css.Icon} />
        {t('settings.appBranding')}
      </h3>

      <div className="ui-stack ui-gap-4">
        <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.appLogo')}</label>
        <div className="ui-row ui-wrap ui-gap-5">
          <label className={`ui-border ui-r-md ui-row ui-gap-3 ui-text-main ui-fs-sm ui-fw-bold ui-clickable ${css.upload}`}>
            <Icon icon="lucide:upload" />
            {t('common.upload')}
            <input type="file" accept="image/*" onChange={handleAppLogoUpload} className={css.input4} />
          </label>
          {generalSettings.appBootLogo && (
            <button
              onClick={() => setGeneralSettings({ ...generalSettings, appBootLogo: null })}
              className={`ui-r-md ui-row ui-gap-2 ui-fs-sm ui-fw-bold ui-clickable ${css.removeLogo}`}
            >
              <Icon icon="lucide:trash-2" />
              {t('settings.removeLogo')}
            </button>
          )}
        </div>

        {generalSettings.appBootLogo ? (
          <div className={`ui-r-lg ui-border ui-sep--dashed ${css.box}`}>
            <img
              src={generalSettings.appBootLogo}
              alt="App Boot Logo"
 className={css.image}
            />
          </div>
        ) : (
          <div className={`ui-r-lg ui-border ui-sep--dashed ui-text-muted ui-fs-sm ${css.box2}`}>
            <Icon icon="lucide:image-plus" className={css.Icon2} />
            <div>No logo uploaded</div>
          </div>
        )}
        <small className={`ui-text-muted ${css.appLogoDesc}`}>{t('settings.appLogoDesc')}</small>
      </div>
    </div>

    <div className={`ui-sep-t ${css.boxAppBranding}`}>
      <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.appBranding}`}>
        <Icon icon="lucide:shield" className={css.Icon} />
        {t('settings.security')}
      </h3>
      <div className="ui-stack ui-gap-3">
        <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.autoLock')}</label>
        <div className={css.box3}>
          <Icon icon="lucide:clock" className={css.Icon3} />
          <input type="number" min="0" value={generalSettings.autoLockMinutes} onChange={(e) => setGeneralSettings({ ...generalSettings, autoLockMinutes: parseInt(e.target.value) || 0 })} className={`ui-border ui-r-md ui-text-main ui-fs-md ${css.input5}`} />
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
    <div className={`ui-sep-t ${css.boxAppBranding}`}>
      <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.appBranding}`}>
        <Icon icon="lucide:lock-keyhole" className={css.Icon} />
        {t('settings.accessGroupTitle')}
      </h3>
      <small className={`ui-text-muted ${css.accessGroupDesc}`}>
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
