import { Icon } from '@iconify/react';
import { REOPEN_FIELDS, ZIP_DAYS } from './cfdiShared';
import s from './CfdiModals.module.css';

export function ReopenModal({ requests, t }) {
  const { reopenModal, setReopenModal, handleReopen, isSubmitting } = requests;
  return (
    <div className="modal-overlay">
      <div className={`modal ui-r-lg ${s.boxReopenRequest}`}>
        <h2 className={`ui-text-main ui-fs-xl ${s.reopenRequest}`}>{t('cfdiTab.reopenRequest')}</h2>
        <p className={`ui-text-muted ui-fs-sm ${s.reopenDesc}`}>
          {t('cfdiTab.reopenDesc')}
        </p>
        <div className={`ui-flex ui-wrap ui-gap-3 ${s.reopenDesc}`}>
          {REOPEN_FIELDS.map(([key, label]) => {
            const on = reopenModal.fields.includes(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => setReopenModal(prev => ({ ...prev, fields: on ? prev.fields.filter(k => k !== key) : [...prev.fields, key] }))}
                className={`ui-r-xl ui-fs-sm ui-fw-bold ui-clickable ${s.btn} ${(on) ? s.btnOn : s.btnOff} ${(on) ? s.btnOn2 : s.btnOff2}`}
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
          className={`ui-r-md ui-text-main ui-fs-md ${s.textareaNotePlaceholder}`}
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
  return (
    <div className="modal-overlay">
      <div className={`modal ui-r-lg ${s.boxReopenRequest}`}>
        <h2 className={`ui-text-main ui-fs-xl ${s.reopenRequest}`}>{t('cfdiTab.issueTitle')}</h2>
        <p className={`ui-text-muted ui-fs-sm ${s.text}`}>
          {t('cfdiTab.issueDesc').replace('{rfc}', folioModal.item?.fiscal_profiles?.rfc || t('cfdiTab.thisTicket'))}
        </p>

        <div className={s.text}>
          <label className={`ui-text-main ui-fw-bold ${s.label}`}>Folio Fiscal / UUID CFDI</label>
          <input
            type="text"
            autoFocus
            value={folioModal.folio}
            onChange={(e) => setFolioModal(prev => ({ ...prev, folio: e.target.value }))}
            placeholder={t('cfdiTab.folioPlaceholder')}
            className={`ui-r-md ui-text-main ui-fs-lg ${s.inputFolioPlaceholder}`}
          />
        </div>

        {folioModal.item?.sourceTable === 'sales' && (
          <div className={s.text}>
            <label className={`ui-text-main ui-fw-bold ${s.label}`}>{t('cfdiTab.zipLabel')}</label>
            <label className={`ui-r-md ui-row ui-gap-4 ui-clickable ${s.row}`}>
              <Icon icon="lucide:upload" className={s.Icon} />
              <span className={s.text2} style={{ color: folioModal.zip ? 'var(--text-main)' : 'var(--text-muted)' }}>
                {folioModal.zip ? folioModal.zip.name : t('cfdiTab.selectZip')}
              </span>
              <input
                type="file"
                accept=".zip,application/zip"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  if (f && f.size > 5 * 1024 * 1024) { e.target.value = ''; showAlert(t('common.error'), t('cfdiTab.zipTooBig')); return; }
                  setFolioModal(prev => ({ ...prev, zip: f }));
                }}
 className={s.input}
              />
            </label>
            <p className={`ui-text-muted ui-fs-sm ${s.text3}`}>
              {t('cfdiTab.zipHint').replace('{days}', ZIP_DAYS)}
            </p>
          </div>
        )}

        <div className="modal-actions">
          <button onClick={() => closeFolio()} className="btn-cancel ui-flex-1">{t('common.cancel')}</button>
          <button onClick={handleMarkIssued} className={`btn-confirm ui-flex-1 ${(folioModal.folio.trim()) ? s.rowOn : s.btnOff}`} disabled={!folioModal.folio.trim() || isSubmitting}>
            {isSubmitting ? t('cfdiTab.saving') : t('cfdiTab.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
