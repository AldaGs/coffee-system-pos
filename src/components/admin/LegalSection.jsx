import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { legalTemplate } from '../../utils/legalTemplates';

// Editable privacy notice + terms, stored at posSettings.legal and exposed
// publicly (only these fields) through the get_legal() RPC.
function LegalSection({ menuData, saveSettingsToCloud, showAlert }) {
  const { t } = useTranslation();
  const [f, setF] = useState({ businessName: '', address: '', contact: '', privacy: '', terms: '', ...(menuData?.posSettings?.legal || {}) });
  const input = { padding: '10px 12px', borderRadius: 'var(--r-md)', border: '1px solid var(--border)', background: 'var(--bg-main)', color: 'var(--text-main)', width: '100%', boxSizing: 'border-box' };
  const fillTemplate = (k) => {
    if (f[k].trim() && !window.confirm(t('legal.overwrite'))) return;
    setF({ ...f, [k]: legalTemplate(k, f) });
  };
  const save = async () => {
    await saveSettingsToCloud({ ...menuData, posSettings: { ...menuData.posSettings, legal: f } });
    showAlert(t('common.success'), t('oo.saved'));
  };
  return (
    <div className="ui-card ui-gap-4" style={{ marginTop: 32, display: 'grid' }}>
      <h3 className="ui-row ui-gap-3 ui-text-main" style={{ margin: 0 }}>
        <Icon icon="lucide:scale" style={{ color: 'var(--brand-color)' }} />{t('legal.title')}
      </h3>
      <small className="ui-text-muted">{t('legal.note')}</small>
      <input style={input} placeholder={t('legal.businessName')} value={f.businessName} onChange={e => setF({ ...f, businessName: e.target.value })} />
      <input style={input} placeholder={t('legal.address')} value={f.address} onChange={e => setF({ ...f, address: e.target.value })} />
      <input style={input} placeholder={t('legal.contact')} value={f.contact} onChange={e => setF({ ...f, contact: e.target.value })} />
      {['privacy', 'terms'].map((k) => (
        // Long texts: collapsed by default so the card stays scannable.
        <details key={k} className="ui-border ui-r-md" style={{ padding: '10px 14px' }}>
          <summary className="ui-row ui-gap-3 ui-fw-heavy ui-clickable">
            <Icon icon="lucide:chevron-right" />{t(`legal.${k}`)}
            <small className="ui-fw-bold" style={{ marginLeft: 'auto', color: f[k]?.trim() ? '#27ae60' : 'var(--text-muted)' }}>{f[k]?.trim() ? '✓' : '—'}</small>
          </summary>
          <div className="ui-flex" style={{ justifyContent: 'flex-end', margin: '10px 0 6px' }}>
            <button type="button" onClick={() => fillTemplate(k)} className="ui-r-sm ui-border ui-text-main ui-fw-bold ui-clickable" style={{ padding: '6px 12px', background: 'var(--bg-main)' }}>{t('legal.useTemplate')}</button>
          </div>
          <textarea rows={14} style={{ ...input, width: '100%', boxSizing: 'border-box' }} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />
        </details>
      ))}
      <button type="button" onClick={save}
        className="ui-r-md ui-fw-heavy ui-clickable" style={{ padding: '12px 22px', border: 'none', background: 'var(--brand-color)', color: 'white', justifySelf: 'start' }}>
        {t('common.save')}
      </button>
    </div>
  );
}

export default LegalSection;
