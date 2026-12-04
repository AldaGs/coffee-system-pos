// Menu version history with restore. Lists snapshots from menu_versions
// (latest first), shows each row's reason + trigger op + age, and lets the
// owner manually snapshot or restore. Restores are themselves reversible
// (the server snapshots current state before wiping).

import { useEffect, useEffectEvent, useState } from 'react';
import { Icon } from '@iconify/react';
import { listVersions, manualSnapshot, restoreVersion, getVersion } from '../../api/menuVersions';
import { useDialog } from '../../hooks/useDialog';
import { useTranslation } from '../../hooks/useTranslation';
import css from './MenuHistoryPanel.module.css';

function relTime(iso, t) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  const ago = (n) => t('menuHistory.ago').replace('{n}', n);
  if (diff < 60)        return ago(`${Math.floor(diff)}s`);
  if (diff < 3600)      return ago(`${Math.floor(diff / 60)} min`);
  if (diff < 86400)     return ago(`${Math.floor(diff / 3600)} h`);
  if (diff < 86400 * 7) return ago(`${Math.floor(diff / 86400)} d`);
  return new Date(iso).toLocaleString();
}

const REASON_COPY = {
  'auto':            { labelKey: 'menuHistory.reasonAuto',          color: '#888' },
  'manual':          { labelKey: 'menuHistory.reasonManual',        color: '#27ae60' },
  'pre-jsonb-strip': { labelKey: 'menuHistory.reasonPreMigration',  color: '#e67e22' },
  'restore-target':  { labelKey: 'menuHistory.reasonRestoreTarget', color: '#9b59b6' }
};

function MenuHistoryPanel({ onAfterRestore }) {
  const { showAlert, showConfirm } = useDialog();
  const { t } = useTranslation();
  const [versions, setVersions] = useState([]);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);

  const reload = async () => {
    try {
      setVersions(await listVersions(100));
    } catch (err) {
      showAlert?.('Error', t('menuHistory.loadError') + err.message);
    }
  };

  // Load once on mount; reload is also called imperatively after mutations.
  const loadOnMount = useEffectEvent(() => { reload(); });
  useEffect(() => { loadOnMount(); }, []);

  const handleManual = async () => {
    setBusy(true);
    try {
      await manualSnapshot('manual-from-admin');
      await reload();
    } catch (err) {
      showAlert?.('Error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = (row) => {
    const when = new Date(row.created_at).toLocaleString();
    showConfirm?.(
      t('menuHistory.restoreTitle'),
      t('menuHistory.restoreDesc').replace('{when}', when),
      async () => {
        setBusy(true);
        try {
          await restoreVersion(row.id);
          await reload();
          showAlert?.(t('menuHistory.done'), t('menuHistory.restoreDone'));
          // Refetch the menu so every tab shows the restored version.
          onAfterRestore?.();
        } catch (err) {
          showAlert?.('Error', err.message);
        } finally {
          setBusy(false);
        }
      }
    );
  };

  const handlePreview = async (row) => {
    try {
      const full = await getVersion(row.id);
      setPreview(full);
    } catch (err) {
      showAlert?.('Error', err.message);
    }
  };

  return (
    <div className={css.card}>
      <div className={css.header}>
        <h3 className={css.title}>
          <Icon icon="lucide:history" className={css.Icon} />
          {t('menuHistory.title')}
        </h3>
        <button
          onClick={handleManual}
          disabled={busy}
          className={`${css.btn} ${css.btnSnapshot}`}
          title={t('menuHistory.titleSnapshot')}
        >
          <Icon icon="lucide:bookmark-plus" />
          {t('menuHistory.btnSnapshot')}
        </button>
      </div>
      <p className={css.desc}>
        {t('menuHistory.desc')}
      </p>

      {versions.length === 0 ? (
        <p className={css.empty}>{t('menuHistory.empty')}</p>
      ) : (
        <ul className={css.list}>
          {versions.map(v => {
            const meta = REASON_COPY[v.reason] || { color: '#888' };
            const label = meta.labelKey ? t(meta.labelKey) : v.reason;
            return (
              <li key={v.id} className={css.row}>
                <div className="ui-grow">
                  <div className="ui-row ui-wrap ui-gap-3">
                    <span className={css.badge} style={{ background: meta.color }}>{label}</span>
                    <span className={css.time}>{relTime(v.created_at, t)}</span>
                  </div>
                  {v.trigger_op && (
                    <div className={css.trigger}>{v.trigger_op}</div>
                  )}
                </div>
                <div className="ui-flex ui-gap-3 ui-shrink-0">
                  <button
                    onClick={() => handlePreview(v)}
                    className={`ui-border ${css.btn} ${css.btnTitlePreview}`}
                    title={t('menuHistory.titlePreview')}
                  >
                    <Icon icon="lucide:eye" />
                  </button>
                  <button
                    onClick={() => handleRestore(v)}
                    disabled={busy}
                    className={`${css.btn} ${css.btnRestore}`}
                  >
                    <Icon icon="lucide:rotate-ccw" />
                    {t('menuHistory.btnRestore')}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {preview && (
        <div className={css.previewOverlay} onClick={() => setPreview(null)}>
          <div className={css.previewBox} onClick={e => e.stopPropagation()}>
            <div className={`ui-row ui-spread ${css.rowVersion}`}>
              <strong>{t('menuHistory.version')} #{preview.id} — {new Date(preview.created_at).toLocaleString()}</strong>
              <button onClick={() => setPreview(null)} className={css.closeBtn}><Icon icon="lucide:x" /></button>
            </div>
            <pre className={css.pre}>{JSON.stringify(preview.snapshot, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}


export default MenuHistoryPanel;
