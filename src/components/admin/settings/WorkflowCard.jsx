import { Icon } from '@iconify/react';
import { useDialog } from '../../../hooks/useDialog';
import { useTranslation } from '../../../hooks/useTranslation';

export function WorkflowCard({ generalSettings, handleAdvancedModeToggle, isAdvancedOn, setGeneralSettings }) {
  const { t } = useTranslation();
  const { showAlert, showConfirm } = useDialog();
  return (
    <>
    <div className="ui-card ui-stack ui-gap-7">
      <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0' }}>
        <Icon icon="lucide:users" style={{ color: 'var(--brand-color)' }} />
        {t('settings.workflow')}
      </h3>

      <div className="ui-stack ui-gap-3">
        <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.visibility')}</label>
        <select
          value={generalSettings.ticketVisibility || 'open'}
          onChange={(e) => setGeneralSettings({ ...generalSettings, ticketVisibility: e.target.value })}
          className="ui-border ui-r-md ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
        >
          <option value="open">{t('settings.visibilityOpen')}</option>
          <option value="isolated">{t('settings.visibilityIsolated')}</option>
        </select>
        <small className="ui-text-muted">{t('settings.visibilityDesc')}</small>
      </div>

      <div className="ui-stack ui-gap-3">
        <label className="ui-row ui-gap-3 ui-text-main ui-fs-sm ui-fw-bold">
          <Icon icon="lucide:zap" style={{ color: 'var(--brand-color)' }} />
          {t('settings.advancedMode')}
        </label>
        <button
          type="button"
          onClick={handleAdvancedModeToggle}
          className="ui-border ui-r-md ui-row ui-spread ui-text-main ui-fs-md ui-fw-bold ui-clickable" style={{
            width: '100%',
            padding: '14px 16px',
            background: 'var(--bg-main)'
          }}
        >
          <span>{isAdvancedOn ? 'ON' : 'OFF'}</span>
          <span
            aria-hidden
            className="ui-r-md" style={{
              width: '44px',
              height: '24px',
              background: isAdvancedOn ? 'var(--brand-color)' : 'var(--border)',
              position: 'relative',
              transition: 'background 0.2s'
            }}
          >
            <span
              className="ui-r-round" style={{
                position: 'absolute',
                top: '2px',
                left: isAdvancedOn ? '22px' : '2px',
                width: '20px',
                height: '20px',
                background: 'white',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                transition: 'left 0.2s'
              }}
            />
          </span>
        </button>
        <small className="ui-text-muted">{t('settings.advancedModeDesc')}</small>
      </div>

      <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
        <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
          <Icon icon="lucide:monitor-play" style={{ color: 'var(--brand-color)' }} />
          {t('settings.kdsTitle')}
        </h3>
        
        <div className="ui-stack ui-gap-4">
          <label className="ui-row ui-gap-3 ui-text-main ui-fs-sm ui-fw-bold">
            {t('settings.kdsEnable')}
          </label>
          <select
            value={generalSettings.kdsEnabled === true}
            onChange={(e) => setGeneralSettings({ ...generalSettings, kdsEnabled: e.target.value === 'true' })}
            className="ui-border ui-r-md ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
          >
            <option value={false}>{t('settings.kdsOff')}</option>
            <option value={true}>{t('settings.kdsOn')}</option>
          </select>
          <small className="ui-text-muted">{t('settings.kdsEnableHint')}</small>

          {generalSettings.kdsEnabled && (
            <>
              <label className="ui-text-main ui-fs-sm ui-fw-bold" style={{ marginTop: '12px' }}>{t('settings.kdsMode')}</label>
              <select
                value={generalSettings.kdsMode || 'immediate'}
                onChange={(e) => setGeneralSettings({ ...generalSettings, kdsMode: e.target.value })}
                className="ui-border ui-r-md ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
              >
                <option value="immediate">{t('settings.kdsImmediate')}</option>
                <option value="manual">{t('settings.kdsManual')}</option>
              </select>
              <small className="ui-text-muted">{t('settings.kdsModeHint')}</small>
            </>
          )}
        </div>
      </div>

      <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
        <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
          <Icon icon="lucide:hash" style={{ color: 'var(--brand-color)' }} />
          {t('settings.orderNums')}
        </h3>
        <div className="ui-stack ui-gap-4">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.resetPolicy')}</label>
          <select
            value={generalSettings.orderResetPolicy || 'daily'}
            onChange={(e) => setGeneralSettings({ ...generalSettings, orderResetPolicy: e.target.value })}
            className="ui-border ui-r-md ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
          >
            <option value="never">{t('settings.resetNever')}</option>
            <option value="daily">{t('settings.resetDaily')}</option>
            <option value="weekly">{t('settings.resetWeekly')}</option>
            <option value="monthly">{t('settings.resetMonthly')}</option>
            <option value="yearly">{t('settings.resetYearly')}</option>
          </select>
          <small className="ui-text-muted">{t('settings.resetFreqDesc')}</small>

          <button
            onClick={() => {
              showConfirm(
                t('settings.resetTitle'),
                t('settings.resetConfirm'),
                async () => {
                  const { db } = await import('../../../db');
                  await db.shift_state.put({ key: 'nextOrderNum', value: 1 });
                  showAlert(t('settings.resetSuccess'), t('settings.resetSuccessDesc'));
                }
              );
            }}
            className="ui-r-md ui-row ui-gap-3 ui-fs-sm ui-fw-bold ui-clickable" style={{
              padding: '12px 20px',
              background: 'transparent',
              color: '#e74c3c',
              border: '1px solid rgba(231, 76, 60, 0.3)',
              width: 'fit-content',
              marginTop: '8px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(231, 76, 60, 0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <Icon icon="lucide:rotate-ccw" />
            {t('settings.btnReset')}
          </button>
        </div>
      </div>

      <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
        <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
          <Icon icon="lucide:clipboard-check" style={{ color: 'var(--brand-color)' }} />
          {t('settings.shiftMgmt')}
        </h3>
        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.enableCorte')}</label>
          <select
            value={generalSettings.enableCorte !== false}
            onChange={(e) => setGeneralSettings({ ...generalSettings, enableCorte: e.target.value === 'true' })}
            className="ui-border ui-r-md ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
          >
            <option value={true}>{t('settings.corteYes')}</option>
            <option value={false}>{t('settings.corteNo')}</option>
          </select>
          <small className="ui-text-muted">{t('settings.corteDesc')}</small>
        </div>
      </div>

      <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
        <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
          <Icon icon="lucide:alert-circle" style={{ color: 'var(--brand-color)' }} />
          {t('settings.lowStockThreshold')}
        </h3>
        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.lowStockThreshold')}</label>
          <input
            type="number"
            min="0"
            value={generalSettings.lowStockThreshold !== undefined ? generalSettings.lowStockThreshold : 0}
            onChange={(e) => setGeneralSettings({ ...generalSettings, lowStockThreshold: parseInt(e.target.value) || 0 })}
            className="ui-border ui-r-md ui-text-main ui-fs-md" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
          />
          <small className="ui-text-muted">{t('settings.lowStockThresholdDesc')}</small>
        </div>
      </div>

      <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
        <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
          <Icon icon="lucide:printer" style={{ color: 'var(--brand-color)' }} />
          {t('settings.hardware')}
        </h3>
        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.printerSize')}</label>
          <select
            value={generalSettings.printerSize || '80mm'}
            onChange={(e) => setGeneralSettings({ ...generalSettings, printerSize: e.target.value })}
            className="ui-border ui-r-md ui-text-main ui-fs-md ui-clickable" style={{ width: '100%', boxSizing: 'border-box', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
          >
            <option value="80mm">{t('settings.printer80')}</option>
            <option value="58mm">{t('settings.printer58')}</option>
          </select>
          <small className="ui-text-muted">{t('settings.printerDesc')}</small>
        </div>
      </div>
    </div>
    </>
  );
}
