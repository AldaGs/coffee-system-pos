import { Icon } from '@iconify/react';
import { REOPEN_FIELDS, ZIP_DAYS } from './cfdiShared';
import css from './CfdiModals.module.css';

export function ReopenModal({ requests, t }) {
  const { reopenModal, setReopenModal, handleReopen, isSubmitting } = requests;
  return (
    <div className="modal-overlay">
      <div className={`modal ui-r-lg ${css.boxReopenRequest}`}>
        <h2 className={`ui-text-main ui-fs-xl ${css.reopenRequest}`}>{t('cfdiTab.reopenRequest')}</h2>
        <p className={`ui-text-muted ui-fs-sm ${css.reopenDesc}`}>
          {t('cfdiTab.reopenDesc')}
        </p>
        <div className={`ui-flex ui-wrap ui-gap-3 ${css.reopenDesc}`}>
          {REOPEN_FIELDS.map(([key, label]) => {
            const on = reopenModal.fields.includes(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => setReopenModal(prev => ({ ...prev, fields: on ? prev.fields.filter(k => k !== key) : [...prev.fields, key] }))}
                className={`ui-r-xl ui-fs-sm ui-fw-bold ui-clickable ${css.btn} ${(on) ? css.btnOn : css.btnOff} ${(on) ? css.btnOn2 : css.btnOff2}`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <textarea
          value={reopenModal.note}
          onChange={(e) => setReopenModal(prev => ({ ...prev, note: e.target.value }))}
          placeholder={t('cfdiTab.notePlaceholder')}
          maxLength={500}
          rows={3}
          className={`ui-r-md ui-text-main ui-fs-md ${css.textareaNotePlaceholder}`}
        />
        <div className="modal-actions">
          <button onClick={() => setReopenModal(null)} className="btn-cancel ui-flex-1">{t('common.cancel')}</button>
          <button onClick={handleReopen} className="btn-confirm ui-flex-1" disabled={isSubmitting}>
            {isSubmitting ? t('cfdiTab.saving') : t('cfdiTab.reopen')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FolioModal({ requests, showAlert, t }) {
  const { folioModal, setFolioModal, closeFolio, handleMarkIssued, isSubmitting } = requests;
  const pickZip = (f) => {
    if (!f) return false;
    if (!/\.zip$/i.test(f.name)) { showAlert(t('common.error'), t('cfdiTab.selectZip')); return false; }
    if (f.size > 5 * 1024 * 1024) { showAlert(t('common.error'), t('cfdiTab.zipTooBig')); return false; }
    setFolioModal(prev => ({ ...prev, zip: f, folio: f.name.replace(/\.zip$/i, '').trim().toUpperCase() }));
    return true;
  };
  return (
    <div className="modal-overlay">
      <div className={`modal ui-r-lg ${css.boxReopenRequest}`}>
        <h2 className={`ui-text-main ui-fs-xl ${css.reopenRequest}`}>{t('cfdiTab.issueTitle')}</h2>
        <p className={`ui-text-muted ui-fs-sm ${css.text}`}>
          {t('cfdiTab.issueDesc').replace('{rfc}', folioModal.item?.fiscal_profiles?.rfc || t('cfdiTab.thisTicket'))}
        </p>

        {folioModal.item?.sourceTable === 'sales' && (
          <div className={css.text}>
            <label className={`ui-text-main ui-fw-bold ${css.label}`}>{t('cfdiTab.zipLabel')}</label>
            <label
              className={`ui-r-md ui-row ui-gap-4 ui-clickable ${css.row}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); pickZip(e.dataTransfer.files?.[0]); }}
            >
              <Icon icon="lucide:upload" className={css.Icon} />
              <span className={css.text2} style={{ color: folioModal.zip ? 'var(--text-main)' : 'var(--text-muted)' }}>
                {folioModal.zip ? folioModal.zip.name : t('cfdiTab.selectZip')}
              </span>
              <input
                type="file"
                accept=".zip,application/zip"
                onChange={(e) => { if (!pickZip(e.target.files?.[0])) e.target.value = ''; }}
 className={css.input}
              />
            </label>
            <p className={`ui-text-muted ui-fs-sm ${css.text3}`}>
              {t('cfdiTab.zipHint').replace('{days}', ZIP_DAYS)}
            </p>
          </div>
        )}

        <div className={css.text}>
          <label className={`ui-text-main ui-fw-bold ${css.label}`}>Folio Fiscal / UUID CFDI</label>
          <input
            type="text"
            autoFocus
            value={folioModal.folio}
            onChange={(e) => setFolioModal(prev => ({ ...prev, folio: e.target.value.toUpperCase() }))}
            placeholder={t('cfdiTab.folioPlaceholder')}
            className={`ui-r-md ui-text-main ui-fs-lg ${css.inputFolioPlaceholder}`}
          />
        </div>

        <div className="modal-actions">
          <button onClick={() => closeFolio()} className="btn-cancel ui-flex-1">{t('common.cancel')}</button>
          <button onClick={handleMarkIssued} className={`btn-confirm ui-flex-1 ${(folioModal.folio.trim()) ? css.rowOn : css.btnOff}`} disabled={!folioModal.folio.trim() || isSubmitting}>
            {isSubmitting ? t('cfdiTab.saving') : t('cfdiTab.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
