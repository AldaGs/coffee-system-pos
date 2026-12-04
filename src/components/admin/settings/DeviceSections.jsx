import DisconnectButton from '../../DisconnectButton';
import { Icon } from '@iconify/react';
import { beginCloudUpgrade, isLocalMode } from '../../../utils/appMode';
import { useTranslation } from '../../../hooks/useTranslation';

export function DeviceCard({ handleLayoutModeChange, layoutMode }) {
  const { t } = useTranslation();
  return (
    <>
    {/* --- DEVICE SETTINGS (LOCAL-ONLY, NOT SYNCED) --- */}
    <div className="ui-card ui-stack ui-gap-6">
      <div>
        <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 6px 0' }}>
          <Icon icon="lucide:smartphone" style={{ color: 'var(--brand-color)' }} />
          {t('settings.deviceTitle')}
        </h3>
        <small className="ui-text-muted" style={{ display: 'block', lineHeight: 1.4 }}>
          {t('settings.deviceDesc')}
        </small>
      </div>

      <div className="ui-stack ui-gap-4">
        <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.layoutMode')}</label>
        <small className="ui-text-muted" style={{ marginTop: '-4px' }}>{t('settings.layoutModeDesc')}</small>

        <div role="radiogroup" aria-label={t('settings.layoutMode')} className="ui-stack ui-gap-4" style={{ marginTop: '4px' }}>
          {[
            { value: 'cafe', icon: 'lucide:zap', label: t('settings.layoutCafe'), desc: t('settings.layoutCafeDesc') },
            { value: 'orders', icon: 'lucide:layout-list', label: t('settings.layoutOrders'), desc: t('settings.layoutOrdersDesc') },
            { value: 'tables', icon: 'lucide:armchair', label: t('settings.layoutTables'), desc: t('settings.layoutTablesDesc') },
          ].map(opt => {
            const selected = layoutMode === opt.value;
            return (
              <label
                key={opt.value}
                className="ui-r-md ui-flex ui-gap-5 ui-clickable" style={{
                  alignItems: 'flex-start',
                  padding: '14px',
                  background: 'var(--bg-main)',
                  border: selected ? '1px solid var(--brand-color)' : '1px solid var(--border)',
                  boxShadow: selected ? '0 0 0 1px var(--brand-color)' : 'none',
                  transition: 'border 0.15s ease'
                }}
              >
                <input
                  type="radio"
                  name="layoutMode"
                  value={opt.value}
                  checked={selected}
                  onChange={() => handleLayoutModeChange(opt.value)}
                  className="ui-shrink-0" style={{ width: '20px', height: '20px', accentColor: 'var(--brand-color)', marginTop: '2px' }}
                />
                <div className="ui-grow">
                  <div className="ui-row ui-gap-3 ui-text-main ui-fs-md ui-fw-heavy">
                    <Icon icon={opt.icon} style={{ color: 'var(--brand-color)' }} />
                    {opt.label}
                  </div>
                  <div className="ui-text-muted ui-fs-sm" style={{ marginTop: '2px', lineHeight: 1.4 }}>{opt.desc}</div>
                </div>
              </label>
            );
          })}
        </div>

        <small className="ui-row ui-gap-2 ui-text-muted" style={{ marginTop: '2px' }}>
          <Icon icon="lucide:hard-drive" style={{ fontSize: '0.95rem' }} />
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
        <div className="ui-r-xl" style={{
          border: '1px solid rgba(52, 152, 219, 0.25)',
          padding: '24px',
          backgroundColor: 'rgba(52, 152, 219, 0.06)'
        }}>
          <h3 className="ui-row ui-gap-3 ui-text-main ui-fs-lg" style={{ marginTop: 0 }}>
            <Icon icon="lucide:cloud-upload" style={{ color: '#3498db' }} />
            {t('settings.cloudBackupTitle')}
          </h3>
          <p className="ui-text-muted ui-fs-sm" style={{ marginBottom: '20px', lineHeight: '1.4' }}>
            {t('settings.cloudBackupDesc')}
          </p>
          <button
            onClick={beginCloudUpgrade}
            className="ui-r-md ui-center ui-gap-3 ui-fw-heavy ui-clickable" style={{ width: '100%', padding: '14px', background: '#099b46', color: 'white', border: 'none' }}
          >
            <Icon icon="lucide:cloud-upload" />
            {t('settings.cloudBackupBtn')}
          </button>
          <button
            onClick={() => { window.location.href = '/upgrade-guide'; }}
            className="ui-text-muted ui-fs-sm ui-clickable" style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'transparent', border: 'none', textDecoration: 'underline', textUnderlineOffset: '3px' }}
          >
            {t('settings.cloudBackupHow')}
          </button>
        </div>
      ) : (
        <div className="ui-r-xl" style={{
          border: '1px solid rgba(231, 76, 60, 0.2)',
          padding: '24px',
          backgroundColor: 'rgba(231, 76, 60, 0.05)'
        }}>
          <h3 className="ui-row ui-gap-3 ui-fs-lg" style={{ marginTop: 0, color: '#d63031' }}>
            <Icon icon="lucide:alert-triangle" />
            {t('settings.dangerZone')}
          </h3>
          <p className="ui-fs-sm" style={{ color: '#d63031', marginBottom: '20px', lineHeight: '1.4' }}>
            {t('settings.disconnectDesc')}
          </p>

          <DisconnectButton />
        </div>
      )}
    </div>
    </>
  );
}
