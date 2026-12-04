import { useTranslation } from '../../hooks/useTranslation';
import SignOutButton from '../SignOutButton';

function SyncStatusModal({ isSyncModalOpen, setIsSyncModalOpen, isCurrentlyOffline, syncQueue, expenseQueue, waQueue }) {
  const { t } = useTranslation();

  if (!isSyncModalOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 'var(--z-overlay)' }}>
      <div className="modal-content fade-in" style={{ maxWidth: '400px' }}>
        <div className="ui-row ui-spread" style={{ marginBottom: '20px' }}>
          <h2 className="ui-text-main" style={{ margin: 0 }}>{t('sync.title')}</h2>
          <button onClick={() => setIsSyncModalOpen(false)} aria-label={t('common.close')} className="ui-icon-btn ui-text-main">✕</button>
        </div>

        {isCurrentlyOffline ? (
          <div className="ui-note tone-danger ui-fw-regular" style={{ display: 'block', '--pad': '16px', marginBottom: '20px', borderColor: 'var(--tone)' }}>
            <div style={{ marginBottom: '12px' }}>
              <strong>{t('sync.offlineTitle')}</strong><br />
              {!navigator.onLine ? t('sync.offlineDesc') : t('sync.authErrorDesc') || "Tu sesión ha expirado o el dispositivo no está autorizado. Por favor, reinicia la app para re-autorizar."}
            </div>
            {navigator.onLine && <SignOutButton variant="outline" />}
          </div>
        ) : (
          <div className="ui-note tone-success ui-fw-regular" style={{ display: 'block', '--pad': '16px', marginBottom: '20px', borderColor: 'var(--tone)' }}>
            <strong>🟢 {t('sync.onlineTitle')}</strong><br />
            {t('sync.onlineDesc')}
          </div>
        )}

        <h4 className="ui-text-muted" style={{ textTransform: 'uppercase', marginBottom: '10px' }}>{t('sync.pending')}</h4>
        <div className="ui-sep-b ui-sep--dashed ui-flex ui-spread ui-text-main ui-fs-lg" style={{ padding: '12px' }}>
          <span>🛒 {t('sync.tickets')}</span>
          <span className="ui-fw-bold">{syncQueue.length}</span>
        </div>
        <div className="ui-sep-b ui-sep--dashed ui-flex ui-spread ui-text-main ui-fs-lg" style={{ padding: '12px' }}>
          <span>💸 {t('sync.expenses')}</span>
          <span className="ui-fw-bold">{expenseQueue.length}</span>
        </div>
        <div className="ui-flex ui-spread ui-text-main ui-fs-lg" style={{ padding: '12px' }}>
          <span>📱 {t('sync.wa')}</span>
          <span className="ui-fw-bold">{waQueue.length}</span>
        </div>
        <button onClick={() => setIsSyncModalOpen(false)} className="ui-btn ui-btn--lg ui-btn--block" style={{ marginTop: '20px' }}>
          {t('sync.btnClose')}
        </button>
      </div>
    </div>
  );
}

export default SyncStatusModal;