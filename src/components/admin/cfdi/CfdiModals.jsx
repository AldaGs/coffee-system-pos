import { Icon } from '@iconify/react';
import { REOPEN_FIELDS, ZIP_DAYS } from './cfdiShared';

export function ReopenModal({ requests, t }) {
  const { reopenModal, setReopenModal, handleReopen, isSubmitting } = requests;
  return (
    <div className="modal-overlay">
      <div className="modal ui-r-lg" style={{ maxWidth: '400px', background: 'var(--bg-surface)', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
        <h2 className="ui-text-main ui-fs-xl" style={{ margin: '0 0 10px 0' }}>{t('cfdiTab.reopenRequest')}</h2>
        <p className="ui-text-muted ui-fs-sm" style={{ marginBottom: '16px' }}>
          {t('cfdiTab.reopenDesc')}
        </p>
        <div className="ui-flex ui-wrap ui-gap-3" style={{ marginBottom: '16px' }}>
          {REOPEN_FIELDS.map(([key, label]) => {
            const on = reopenModal.fields.includes(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => setReopenModal(prev => ({ ...prev, fields: on ? prev.fields.filter(k => k !== key) : [...prev.fields, key] }))}
                className="ui-r-xl ui-fs-sm ui-fw-bold ui-clickable" style={{ padding: '6px 12px', background: on ? 'rgba(231, 76, 60, 0.1)' : 'var(--bg-main)', color: on ? '#c0392b' : 'var(--text-muted)', border: `1px solid ${on ? '#e74c3c' : 'var(--border)'}` }}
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
          className="ui-r-md ui-text-main ui-fs-md" style={{ width: '100%', padding: '12px', border: '1px solid var(--border)', background: 'var(--bg-main)', outline: 'none', resize: 'vertical', marginBottom: '20px', fontFamily: 'inherit' }}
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
      <div className="modal ui-r-lg" style={{ maxWidth: '400px', background: 'var(--bg-surface)', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
        <h2 className="ui-text-main ui-fs-xl" style={{ margin: '0 0 10px 0' }}>{t('cfdiTab.issueTitle')}</h2>
        <p className="ui-text-muted ui-fs-sm" style={{ marginBottom: '20px' }}>
          {t('cfdiTab.issueDesc').replace('{rfc}', folioModal.item?.fiscal_profiles?.rfc || t('cfdiTab.thisTicket'))}
        </p>

        <div style={{ marginBottom: '20px' }}>
          <label className="ui-text-main ui-fw-bold" style={{ display: 'block', marginBottom: '8px' }}>Folio Fiscal / UUID CFDI</label>
          <input
            type="text"
            autoFocus
            value={folioModal.folio}
            onChange={(e) => setFolioModal(prev => ({ ...prev, folio: e.target.value }))}
            placeholder={t('cfdiTab.folioPlaceholder')}
            className="ui-r-md ui-text-main ui-fs-lg" style={{
              width: '100%',
              padding: '12px',
              border: '1px solid var(--border)',
              background: 'var(--bg-main)',
              outline: 'none'
            }}
          />
        </div>

        {folioModal.item?.sourceTable === 'sales' && (
          <div style={{ marginBottom: '20px' }}>
            <label className="ui-text-main ui-fw-bold" style={{ display: 'block', marginBottom: '8px' }}>{t('cfdiTab.zipLabel')}</label>
            <label className="ui-r-md ui-row ui-gap-4 ui-clickable" style={{ padding: '10px 14px', border: '1px dashed var(--border)', background: 'var(--bg-main)', minWidth: 0 }}>
              <Icon icon="lucide:upload" style={{ color: 'var(--brand-color)', flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: folioModal.zip ? 'var(--text-main)' : 'var(--text-muted)' }}>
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
                style={{ display: 'none' }}
              />
            </label>
            <p className="ui-text-muted ui-fs-sm" style={{ margin: '6px 0 0' }}>
              {t('cfdiTab.zipHint').replace('{days}', ZIP_DAYS)}
            </p>
          </div>
        )}

        <div className="modal-actions">
          <button onClick={() => closeFolio()} className="btn-cancel ui-flex-1">{t('common.cancel')}</button>
          <button onClick={handleMarkIssued} className="btn-confirm ui-flex-1" disabled={!folioModal.folio.trim() || isSubmitting} style={{ background: folioModal.folio.trim() ? '#2980b9' : 'var(--bg-main)', color: folioModal.folio.trim() ? 'white' : 'var(--text-muted)' }}>
            {isSubmitting ? t('cfdiTab.saving') : t('cfdiTab.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
