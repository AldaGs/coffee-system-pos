import { Icon } from '@iconify/react';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './StaleBanner.module.css';

// Shown while the cached dashboard is being checked against the server, or when
// that check failed: the numbers are last-known and edits are queued, not lost.
export default function StaleBanner({ cloudSync, lastSyncedAt, onRetry }) {
  const { t } = useTranslation();
  const checking = cloudSync === 'checking';
  return (
    <div
      role="status"
      className={`ui-r-md ui-row ui-gap-4 ui-text-main ${css.row}`}
    >
      <Icon
        icon={checking ? 'lucide:refresh-cw' : 'lucide:cloud-off'}
        className={`${(checking ? 'spin' : '') || ''} ${css.Icon}`}

      />
      <div className="ui-grow">
        <div className="ui-fw-heavy">{checking ? t('admin.staleChecking') : t('admin.staleTitle')}</div>
        {!checking && (
          <div className="ui-text-muted ui-fs-sm">
            {t('admin.staleDesc').replace('{time}', lastSyncedAt ? new Date(lastSyncedAt).toLocaleString() : t('admin.staleNever'))}
          </div>
        )}
      </div>
      <button
        onClick={onRetry}
        disabled={checking}
        className={`ui-r-pill ui-shrink-0 ui-fw-bold ${css.btn} ${(checking) ? css.btnOn : css.btnOff}`}
      >
        {checking ? t('admin.staleChecking') : t('admin.staleRetry')}
      </button>
    </div>
  );
}
