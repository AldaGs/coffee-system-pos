import { useTranslation } from '../../hooks/useTranslation';
import { formatForDisplay } from '../../utils/moneyUtils';
import s from './CorteModal.module.css';

function CorteModal({ isCorteModalOpen, setIsCorteModalOpen, shiftCashSales, shiftCardSales, shiftTransferSales, shiftClipSales, shiftTotalExpenses, expectedCash, countedCash, setCountedCash, handleProcessCorte }) {
  const { t } = useTranslation();

  if (!isCorteModalOpen) return null;

  return (
    <div className={`ui-overlay ${s.overlay}`}>
      <div className={`ui-modal fade-in ${s.modal}`}>
        <div className={`ui-row ui-spread ${s.rowModalTitle}`}>
          <h2 className={`ui-text-main ${s.modalTitle}`}>{t('corte.modalTitle')}</h2>
          <button onClick={() => setIsCorteModalOpen(false)} aria-label={t('common.close')} className="ui-icon-btn ui-text-main">✕</button>
        </div>

        <div className={`ui-inset ui-inset--bordered ${s.insetBreakdown}`}>
          <h4 className={`ui-text-muted ${s.breakdown}`}>{t('corte.breakdown')}</h4>
          <div className={`ui-flex ui-spread ui-text-main ${s.rowCashSales}`}>
            <span>{t('corte.cashSales')}</span> <span>{formatForDisplay(shiftCashSales)}</span>
          </div>
          <div className={`ui-flex ui-spread ui-text-main ${s.rowCashSales}`}>
            <span>{t('corte.cardSales')}</span> <span>{formatForDisplay(shiftCardSales)}</span>
          </div>
          <div className={`ui-flex ui-spread ui-text-main ${s.rowCashSales}`}>
            <span>{t('corte.transferSales')}</span> <span>{formatForDisplay(shiftTransferSales)}</span>
          </div>
          {shiftClipSales > 0 && (
            <div className={`ui-flex ui-spread ui-text-main ${s.rowCashSales}`}>
              <span>Clip:</span> <span>{formatForDisplay(shiftClipSales)}</span>
            </div>
          )}
          <div className={`ui-flex ui-spread ${s.rowCashExpenses}`}>
            <span>{t('corte.cashExpenses')}</span> <span className={s.text}>-{formatForDisplay(shiftTotalExpenses)}</span>
          </div>
          <div className={`ui-sep-t ui-sep--dashed ui-flex ui-spread ui-text-main ui-fs-lg ui-fw-bold ${s.rowExpectedInDrawer}`}>
            <span>{t('corte.expectedInDrawer')}</span><span className={s.text2}>{formatForDisplay(expectedCash)}</span>
          </div>
        </div>

        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-lg ui-fw-bold">{t('corte.actualLabel')}</label>
          <input 
            type="number" 
            step="0.01" 
            placeholder={t('corte.actualPlaceholder')} 
            value={countedCash} 
            onChange={(e) => setCountedCash(e.target.value)} 
            className={`ui-input ui-input--lg ui-input--brand ${s.inputActualPlaceholder}`} 
          />
        </div>

        <button onClick={handleProcessCorte} className={`ui-btn ui-btn--lg ui-btn--block ui-btn--solid ${s.btnCloseShift}`}>
          {t('corte.btnCloseShift')}
        </button>
      </div>
    </div>
  );
}

export default CorteModal;