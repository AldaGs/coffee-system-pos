import DisconnectButton from '../../DisconnectButton';
import { Icon } from '@iconify/react';
import { beginCloudUpgrade, isLocalMode } from '../../../utils/appMode';
import { useTranslation } from '../../../hooks/useTranslation';
import s from './DeviceSections.module.css';

export function DeviceCard({ handleLayoutModeChange, layoutMode }) {
  const { t } = useTranslation();
  return (
    <>
    {/* --- DEVICE SETTINGS (LOCAL-ONLY, NOT SYNCED) --- */}
    <div className="ui-card ui-stack ui-gap-6">
      <div>
        <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${s.deviceTitle}`}>
          <Icon icon="lucide:smartphone" className={s.Icon} />
          {t('settings.deviceTitle')}
        </h3>
        <small className={`ui-text-muted ${s.deviceDesc}`}>
          {t('settings.deviceDesc')}
        </small>
      </div>

      <div className="ui-stack ui-gap-4">
        <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.layoutMode')}</label>
        <small className={`ui-text-muted ${s.layoutModeDesc}`}>{t('settings.layoutModeDesc')}</small>

        <div role="radiogroup" aria-label={t('settings.layoutMode')} className={`ui-stack ui-gap-4 ${s.stackLayoutMode}`}>
          {[
            { value: 'cafe', icon: 'lucide:zap', label: t('settings.layoutCafe'), desc: t('settings.layoutCafeDesc') },
            { value: 'orders', icon: 'lucide:layout-list', label: t('settings.layoutOrders'), desc: t('settings.layoutOrdersDesc') },
            { value: 'tables', icon: 'lucide:armchair', label: t('settings.layoutTables'), desc: t('settings.layoutTablesDesc') },
          ].map(opt => {
            const selected = layoutMode === opt.value;
            return (
              <label
                key={opt.value}
                className={`ui-r-md ui-flex ui-gap-5 ui-clickable ${s.row} ${(selected) ? s.rowOn : s.rowOff}`}
              >
                <input
                  type="radio"
                  name="layoutMode"
                  value={opt.value}
                  checked={selected}
                  onChange={() => handleLayoutModeChange(opt.value)}
                  className={`ui-shrink-0 ${s.input}`}
                />
                <div className="ui-grow">
                  <div className="ui-row ui-gap-3 ui-text-main ui-fs-md ui-fw-heavy">
                    <Icon icon={opt.icon} className={s.Icon} />
                    {opt.label}
                  </div>
                  <div className={`ui-text-muted ui-fs-sm ${s.box}`}>{opt.desc}</div>
                </div>
              </label>
            );
          })}
        </div>

        <small className={`ui-row ui-gap-2 ui-text-muted ${s.layoutLocalNote}`}>
          <Icon icon="lucide:hard-drive" className={s.Icon2} />
          {t('settings.layoutLocalNote')}
        </small>
      </div>
    </div>
    </>
  );
}

export function AccountCard() {
  const { t } = useTranslation();
  return (
    <>
    {/* --- BOTTOM ACTIONS --- (Save moved to the sticky header above) */}
    <div className="ui-stack ui-gap-6">
      {isLocalMode() ? (
        /* Local mode: no cloud connection to disconnect. Offer the upgrade
           to a free cloud backup instead. */
        <div className={`ui-r-xl ${s.boxCloudBackupTitle}`}>
          <h3 className={`ui-row ui-gap-3 ui-text-main ui-fs-lg ${s.cloudBackupTitle}`}>
            <Icon icon="lucide:cloud-upload" className={s.Icon3} />
            {t('settings.cloudBackupTitle')}
          </h3>
          <p className={`ui-text-muted ui-fs-sm ${s.cloudBackupDesc}`}>
            {t('settings.cloudBackupDesc')}
          </p>
          <button
            onClick={beginCloudUpgrade}
            className={`ui-r-md ui-center ui-gap-3 ui-fw-heavy ui-clickable ${s.cloudBackupBtn}`}
          >
            <Icon icon="lucide:cloud-upload" />
            {t('settings.cloudBackupBtn')}
          </button>
          <button
            onClick={() => { window.location.href = '/upgrade-guide'; }}
            className={`ui-text-muted ui-fs-sm ui-clickable ${s.cloudBackupHow}`}
          >
            {t('settings.cloudBackupHow')}
          </button>
        </div>
      ) : (
        <div className={`ui-r-xl ${s.boxDangerZone}`}>
          <h3 className={`ui-row ui-gap-3 ui-fs-lg ${s.dangerZone}`}>
            <Icon icon="lucide:alert-triangle" />
            {t('settings.dangerZone')}
          </h3>
          <p className={`ui-fs-sm ${s.disconnectDesc}`}>
            {t('settings.disconnectDesc')}
          </p>

          <DisconnectButton />
        </div>
      )}
    </div>
    </>
  );
}
