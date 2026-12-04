import { Icon } from '@iconify/react';
import { useDialog } from '../../../hooks/useDialog';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './WorkflowCard.module.css';

export function WorkflowCard({ generalSettings, handleAdvancedModeToggle, isAdvancedOn, setGeneralSettings }) {
  const { t } = useTranslation();
  const { showAlert, showConfirm } = useDialog();
  return (
    <>
    <div className="ui-card ui-stack ui-gap-7">
      <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.workflow}`}>
        <Icon icon="lucide:users" className={css.Icon} />
        {t('settings.workflow')}
      </h3>

      <div className="ui-stack ui-gap-3">
        <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.visibility')}</label>
        <select
          value={generalSettings.ticketVisibility || 'open'}
          onChange={(e) => setGeneralSettings({ ...generalSettings, ticketVisibility: e.target.value })}
          className={`ui-border ui-r-md ui-text-main ui-fs-md ui-clickable ${css.selectVisibilityOpen}`}
        >
          <option value="open">{t('settings.visibilityOpen')}</option>
          <option value="isolated">{t('settings.visibilityIsolated')}</option>
        </select>
        <small className="ui-text-muted">{t('settings.visibilityDesc')}</small>
      </div>

      <div className="ui-stack ui-gap-3">
        <label className="ui-row ui-gap-3 ui-text-main ui-fs-sm ui-fw-bold">
          <Icon icon="lucide:zap" className={css.Icon} />
          {t('settings.advancedMode')}
        </label>
        <button
          type="button"
          onClick={handleAdvancedModeToggle}
          className={`ui-border ui-r-md ui-row ui-spread ui-text-main ui-fs-md ui-fw-bold ui-clickable ${css.row}`}
        >
          <span>{isAdvancedOn ? 'ON' : 'OFF'}</span>
          <span
            aria-hidden
            className={`ui-r-md ${css.text} ${(isAdvancedOn) ? css.textOn : css.textOff}`}
          >
            <span
              className={`ui-r-round ${css.text2} ${(isAdvancedOn) ? css.textOn2 : css.textOff2}`}
            />
          </span>
        </button>
        <small className="ui-text-muted">{t('settings.advancedModeDesc')}</small>
      </div>

      <div className={`ui-sep-t ${css.boxKdsTitle}`}>
        <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.kdsTitle}`}>
          <Icon icon="lucide:monitor-play" className={css.Icon} />
          {t('settings.kdsTitle')}
        </h3>
        
        <div className="ui-stack ui-gap-4">
          <label className="ui-row ui-gap-3 ui-text-main ui-fs-sm ui-fw-bold">
            {t('settings.kdsEnable')}
          </label>
          <select
            value={generalSettings.kdsEnabled === true}
            onChange={(e) => setGeneralSettings({ ...generalSettings, kdsEnabled: e.target.value === 'true' })}
            className={`ui-border ui-r-md ui-text-main ui-fs-md ui-clickable ${css.selectVisibilityOpen}`}
          >
            <option value={false}>{t('settings.kdsOff')}</option>
            <option value={true}>{t('settings.kdsOn')}</option>
          </select>
          <small className="ui-text-muted">{t('settings.kdsEnableHint')}</small>

          {generalSettings.kdsEnabled && (
            <>
              <label className={`ui-text-main ui-fs-sm ui-fw-bold ${css.kdsMode}`}>{t('settings.kdsMode')}</label>
              <select
                value={generalSettings.kdsMode || 'immediate'}
                onChange={(e) => setGeneralSettings({ ...generalSettings, kdsMode: e.target.value })}
                className={`ui-border ui-r-md ui-text-main ui-fs-md ui-clickable ${css.selectVisibilityOpen}`}
              >
                <option value="immediate">{t('settings.kdsImmediate')}</option>
                <option value="manual">{t('settings.kdsManual')}</option>
              </select>
              <small className="ui-text-muted">{t('settings.kdsModeHint')}</small>
            </>
          )}
        </div>
      </div>

      <div className={`ui-sep-t ${css.boxKdsTitle}`}>
        <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.kdsTitle}`}>
          <Icon icon="lucide:hash" className={css.Icon} />
          {t('settings.orderNums')}
        </h3>
        <div className="ui-stack ui-gap-4">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.resetPolicy')}</label>
          <select
            value={generalSettings.orderResetPolicy || 'daily'}
            onChange={(e) => setGeneralSettings({ ...generalSettings, orderResetPolicy: e.target.value })}
            className={`ui-border ui-r-md ui-text-main ui-fs-md ui-clickable ${css.selectVisibilityOpen}`}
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
            className={`ui-r-md ui-row ui-gap-3 ui-fs-sm ui-fw-bold ui-clickable ${css.btnReset}`}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(231, 76, 60, 0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <Icon icon="lucide:rotate-ccw" />
            {t('settings.btnReset')}
          </button>
        </div>
      </div>

      <div className={`ui-sep-t ${css.boxKdsTitle}`}>
        <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.kdsTitle}`}>
          <Icon icon="lucide:clipboard-check" className={css.Icon} />
          {t('settings.shiftMgmt')}
        </h3>
        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.enableCorte')}</label>
          <select
            value={generalSettings.enableCorte !== false}
            onChange={(e) => setGeneralSettings({ ...generalSettings, enableCorte: e.target.value === 'true' })}
            className={`ui-border ui-r-md ui-text-main ui-fs-md ui-clickable ${css.selectVisibilityOpen}`}
          >
            <option value={true}>{t('settings.corteYes')}</option>
            <option value={false}>{t('settings.corteNo')}</option>
          </select>
          <small className="ui-text-muted">{t('settings.corteDesc')}</small>
        </div>
      </div>

      <div className={`ui-sep-t ${css.boxKdsTitle}`}>
        <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.kdsTitle}`}>
          <Icon icon="lucide:alert-circle" className={css.Icon} />
          {t('settings.lowStockThreshold')}
        </h3>
        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.lowStockThreshold')}</label>
          <input
            type="number"
            min="0"
            value={generalSettings.lowStockThreshold !== undefined ? generalSettings.lowStockThreshold : 0}
            onChange={(e) => setGeneralSettings({ ...generalSettings, lowStockThreshold: parseInt(e.target.value) || 0 })}
            className={`ui-border ui-r-md ui-text-main ui-fs-md ${css.selectVisibilityOpen}`}
          />
          <small className="ui-text-muted">{t('settings.lowStockThresholdDesc')}</small>
        </div>
      </div>

      <div className={`ui-sep-t ${css.boxKdsTitle}`}>
        <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.kdsTitle}`}>
          <Icon icon="lucide:printer" className={css.Icon} />
          {t('settings.hardware')}
        </h3>
        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('settings.printerSize')}</label>
          <select
            value={generalSettings.printerSize || '80mm'}
            onChange={(e) => setGeneralSettings({ ...generalSettings, printerSize: e.target.value })}
            className={`ui-border ui-r-md ui-text-main ui-fs-md ui-clickable ${css.selectVisibilityOpen}`}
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
