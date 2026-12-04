import { useTranslation } from '../../hooks/useTranslation';
import SignOutButton from '../SignOutButton';

function SyncStatusModal({ isSyncModalOpen, setIsSyncModalOpen, isCurrentlyOffline, syncQueue, expenseQueue, waQueue }) {
  const { t } = useTranslation();

  if (!isSyncModalOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 'var(--z-overlay)' }}>
      <div className="modal-content fade-in" style={{ maxWidth: '400px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, color: 'var(--text-main)' }}>{t('sync.title')}</h2>
          <button onClick={() => setIsSyncModalOpen(false)} aria-label={t('common.close')} className="ui-icon-btn" style={{ color: 'var(--text-main)' }}>✕</button>
        </div>

        {isCurrentlyOffline ? (
          <div className="ui-note tone-danger" style={{ display: 'block', '--pad': '16px', marginBottom: '20px', fontWeight: 'normal', borderColor: 'var(--tone)' }}>
            <div style={{ marginBottom: '12px' }}>
              <strong>{t('sync.offlineTitle')}</strong><br />
              {!navigator.onLine ? t('sync.offlineDesc') : t('sync.authErrorDesc') || "Tu sesión ha expirado o el dispositivo no está autorizado. Por favor, reinicia la app para re-autorizar."}
            </div>
            {navigator.onLine && <SignOutButton variant="outline" />}
          </div>
        ) : (
          <div className="ui-note tone-success" style={{ display: 'block', '--pad': '16px', marginBottom: '20px', fontWeight: 'normal', borderColor: 'var(--tone)' }}>
            <strong>🟢 {t('sync.onlineTitle')}</strong><br />
            {t('sync.onlineDesc')}
          </div>
        )}

        <h4 style={{ color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>{t('sync.pending')}</h4>
        <div className="ui-sep-b ui-sep--dashed" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', fontSize: '1.1rem', color: 'var(--text-main)' }}>
          <span>🛒 {t('sync.tickets')}</span>
          <span style={{ fontWeight: 'bold' }}>{syncQueue.length}</span>
        </div>
        <div className="ui-sep-b ui-sep--dashed" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', fontSize: '1.1rem', color: 'var(--text-main)' }}>
          <span>💸 {t('sync.expenses')}</span>
          <span style={{ fontWeight: 'bold' }}>{expenseQueue.length}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', fontSize: '1.1rem', color: 'var(--text-main)' }}>
          <span>📱 {t('sync.wa')}</span>
          <span style={{ fontWeight: 'bold' }}>{waQueue.length}</span>
        </div>
        <button onClick={() => setIsSyncModalOpen(false)} className="ui-btn ui-btn--lg ui-btn--block" style={{ marginTop: '20px' }}>
          {t('sync.btnClose')}
        </button>
      </div>
    </div>
  );
}

export default SyncStatusModal;