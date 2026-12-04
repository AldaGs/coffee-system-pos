import { useTranslation } from '../../hooks/useTranslation';
import SignOutButton from '../SignOutButton';
import css from './SyncStatusModal.module.css';

function SyncStatusModal({ isSyncModalOpen, setIsSyncModalOpen, isCurrentlyOffline, syncQueue, expenseQueue, waQueue }) {
  const { t } = useTranslation();

  if (!isSyncModalOpen) return null;

  return (
    <div className="ui-overlay">
      <div className={`ui-modal fade-in ${css.modal}`}>
        <div className={`ui-row ui-spread ${css.rowTitle}`}>
          <h2 className={`ui-text-main ${css.title}`}>{t('sync.title')}</h2>
          <button onClick={() => setIsSyncModalOpen(false)} aria-label={t('common.close')} className="ui-icon-btn ui-text-main">✕</button>
        </div>

        {isCurrentlyOffline ? (
          <div className={`ui-note tone-danger ui-fw-regular ${css.noteOfflineTitle}`}>
            <div className={css.boxOfflineTitle}>
              <strong>{t('sync.offlineTitle')}</strong><br />
              {!navigator.onLine ? t('sync.offlineDesc') : t('sync.authErrorDesc') || "Tu sesión ha expirado o el dispositivo no está autorizado. Por favor, reinicia la app para re-autorizar."}
            </div>
            {navigator.onLine && <SignOutButton variant="outline" />}
          </div>
        ) : (
          <div className={`ui-note tone-success ui-fw-regular ${css.noteOfflineTitle}`}>
            <strong>🟢 {t('sync.onlineTitle')}</strong><br />
            {t('sync.onlineDesc')}
          </div>
        )}

        <h4 className={`ui-text-muted ${css.pending}`}>{t('sync.pending')}</h4>
        <div className={`ui-sep-b ui-sep--dashed ui-flex ui-spread ui-text-main ui-fs-lg ${css.rowTickets}`}>
          <span>🛒 {t('sync.tickets')}</span>
          <span className="ui-fw-bold">{syncQueue.length}</span>
        </div>
        <div className={`ui-sep-b ui-sep--dashed ui-flex ui-spread ui-text-main ui-fs-lg ${css.rowTickets}`}>
          <span>💸 {t('sync.expenses')}</span>
          <span className="ui-fw-bold">{expenseQueue.length}</span>
        </div>
        <div className={`ui-flex ui-spread ui-text-main ui-fs-lg ${css.rowTickets}`}>
          <span>📱 {t('sync.wa')}</span>
          <span className="ui-fw-bold">{waQueue.length}</span>
        </div>
        <button onClick={() => setIsSyncModalOpen(false)} className={`ui-btn ui-btn--lg ui-btn--block ${css.btnClose}`}>
          {t('sync.btnClose')}
        </button>
      </div>
    </div>
  );
}

export default SyncStatusModal;