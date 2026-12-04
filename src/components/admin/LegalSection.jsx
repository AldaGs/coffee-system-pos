import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { legalTemplate } from '../../utils/legalTemplates';
import css from './LegalSection.module.css';

// Editable privacy notice + terms, stored at posSettings.legal and exposed
// publicly (only these fields) through the get_legal() RPC.
function LegalSection({ menuData, saveSettingsToCloud, showAlert }) {
  const { t } = useTranslation();
  const [f, setF] = useState({ businessName: '', address: '', contact: '', privacy: '', terms: '', ...(menuData?.posSettings?.legal || {}) });
  const fillTemplate = (k) => {
    if (f[k].trim() && !window.confirm(t('legal.overwrite'))) return;
    setF({ ...f, [k]: legalTemplate(k, f) });
  };
  const save = async () => {
    await saveSettingsToCloud({ ...menuData, posSettings: { ...menuData.posSettings, legal: f } });
    showAlert(t('common.success'), t('oo.saved'));
  };
  return (
    <div className={`ui-card ui-gap-4 ${css.boxTitle}`}>
      <h3 className={`ui-row ui-gap-3 ui-text-main ${css.title}`}>
        <Icon icon="lucide:scale" className={css.Icon} />{t('legal.title')}
      </h3>
      <small className="ui-text-muted">{t('legal.note')}</small>
      <input className={css.input} placeholder={t('legal.businessName')} value={f.businessName} onChange={e => setF({ ...f, businessName: e.target.value })} />
      <input className={css.input} placeholder={t('legal.address')} value={f.address} onChange={e => setF({ ...f, address: e.target.value })} />
      <input className={css.input} placeholder={t('legal.contact')} value={f.contact} onChange={e => setF({ ...f, contact: e.target.value })} />
      {['privacy', 'terms'].map((k) => (
        // Long texts: collapsed by default so the card stays scannable.
        <details key={k} className={`ui-border ui-r-md ${css.detailsUseTemplate}`}>
          <summary className="ui-row ui-gap-3 ui-fw-heavy ui-clickable">
            <Icon icon="lucide:chevron-right" />{t(`legal.${k}`)}
            <small className={`ui-fw-bold ${css.small} ${(f[k]?.trim()) ? css.smallOn : css.smallOff}`}>{f[k]?.trim() ? '✓' : '—'}</small>
          </summary>
          <div className={`ui-flex ${css.rowUseTemplate}`}>
            <button type="button" onClick={() => fillTemplate(k)} className={`ui-r-sm ui-border ui-text-main ui-fw-bold ui-clickable ${css.useTemplate}`}>{t('legal.useTemplate')}</button>
          </div>
          <textarea rows={14} className={`${css.input} ${css.textarea}`} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />
        </details>
      ))}
      <button type="button" onClick={save}
        className={`ui-r-md ui-fw-heavy ui-clickable ${css.save}`}>
        {t('common.save')}
      </button>
    </div>
  );
}

export default LegalSection;
