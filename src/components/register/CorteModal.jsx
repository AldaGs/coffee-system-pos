import { useTranslation } from '../../hooks/useTranslation';
import { formatForDisplay } from '../../utils/moneyUtils';

function CorteModal({ isCorteModalOpen, setIsCorteModalOpen, shiftCashSales, shiftCardSales, shiftTransferSales, shiftClipSales, shiftTotalExpenses, expectedCash, countedCash, setCountedCash, handleProcessCorte }) {
  const { t } = useTranslation();

  if (!isCorteModalOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 100 }}>
      <div className="modal-content fade-in" style={{ maxWidth: '450px' }}>
        <div className="ui-row ui-spread" style={{ marginBottom: '20px' }}>
          <h2 className="ui-text-main" style={{ margin: 0 }}>{t('corte.modalTitle')}</h2>
          <button onClick={() => setIsCorteModalOpen(false)} aria-label={t('common.close')} className="ui-icon-btn ui-text-main">✕</button>
        </div>

        <div className="ui-inset ui-inset--bordered" style={{ '--pad': '16px', marginBottom: '20px' }}>
          <h4 className="ui-text-muted" style={{ margin: '0 0 10px 0', textTransform: 'uppercase' }}>{t('corte.breakdown')}</h4>
          <div className="ui-flex ui-spread ui-text-main" style={{ marginBottom: '6px' }}>
            <span>{t('corte.cashSales')}</span> <span>{formatForDisplay(shiftCashSales)}</span>
          </div>
          <div className="ui-flex ui-spread ui-text-main" style={{ marginBottom: '6px' }}>
            <span>{t('corte.cardSales')}</span> <span>{formatForDisplay(shiftCardSales)}</span>
          </div>
          <div className="ui-flex ui-spread ui-text-main" style={{ marginBottom: '6px' }}>
            <span>{t('corte.transferSales')}</span> <span>{formatForDisplay(shiftTransferSales)}</span>
          </div>
          {shiftClipSales > 0 && (
            <div className="ui-flex ui-spread ui-text-main" style={{ marginBottom: '6px' }}>
              <span>Clip:</span> <span>{formatForDisplay(shiftClipSales)}</span>
            </div>
          )}
          <div className="ui-flex ui-spread" style={{ marginBottom: '12px', color: '#e74c3c' }}>
            <span>{t('corte.cashExpenses')}</span> <span style={{color: '#e74c3c'}}>-{formatForDisplay(shiftTotalExpenses)}</span>
          </div>
          <div className="ui-sep-t ui-sep--dashed ui-flex ui-spread ui-text-main ui-fs-lg ui-fw-bold" style={{ borderTopWidth: 'var(--stroke-strong)', paddingTop: '10px' }}>
            <span>{t('corte.expectedInDrawer')}</span><span style={{ color: '#27ae60' }}>{formatForDisplay(expectedCash)}</span>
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
            className="ui-input ui-input--lg ui-input--brand" style={{ padding: '15px', textAlign: 'center', background: 'var(--bg-surface)' }} 
          />
        </div>

        <button onClick={handleProcessCorte} className="ui-btn ui-btn--lg ui-btn--block ui-btn--solid" style={{ marginTop: '20px' }}>
          {t('corte.btnCloseShift')}
        </button>
      </div>
    </div>
  );
}

export default CorteModal;