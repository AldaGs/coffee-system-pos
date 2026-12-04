import { useTranslation } from '../../hooks/useTranslation';
import { formatForDisplay } from '../../utils/moneyUtils';

function CorteModal({ isCorteModalOpen, setIsCorteModalOpen, shiftCashSales, shiftCardSales, shiftTransferSales, shiftClipSales, shiftTotalExpenses, expectedCash, countedCash, setCountedCash, handleProcessCorte }) {
  const { t } = useTranslation();

  if (!isCorteModalOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 100 }}>
      <div className="modal-content fade-in" style={{ maxWidth: '450px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, color: 'var(--text-main)' }}>{t('corte.modalTitle')}</h2>
          <button onClick={() => setIsCorteModalOpen(false)} aria-label={t('common.close')} className="ui-icon-btn" style={{ color: 'var(--text-main)' }}>✕</button>
        </div>

        <div className="ui-inset ui-inset--bordered" style={{ padding: '16px', marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('corte.breakdown')}</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--text-main)' }}>
            <span>{t('corte.cashSales')}</span> <span>{formatForDisplay(shiftCashSales)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--text-main)' }}>
            <span>{t('corte.cardSales')}</span> <span>{formatForDisplay(shiftCardSales)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--text-main)' }}>
            <span>{t('corte.transferSales')}</span> <span>{formatForDisplay(shiftTransferSales)}</span>
          </div>
          {shiftClipSales > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--text-main)' }}>
              <span>Clip:</span> <span>{formatForDisplay(shiftClipSales)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: '#e74c3c' }}>
            <span>{t('corte.cashExpenses')}</span> <span style={{color: '#e74c3c'}}>-{formatForDisplay(shiftTotalExpenses)}</span>
          </div>
          <div className="ui-sep-t ui-sep--dashed" style={{ borderTopWidth: 'var(--stroke-strong)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--text-main)' }}>
            <span>{t('corte.expectedInDrawer')}</span><span style={{ color: '#27ae60' }}>{formatForDisplay(expectedCash)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontWeight: 'bold', color: 'var(--text-main)', fontSize: '1.1rem' }}>{t('corte.actualLabel')}</label>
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