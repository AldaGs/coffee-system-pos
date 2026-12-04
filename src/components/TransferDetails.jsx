import { useState } from 'react';
import { Icon } from '@iconify/react';
import css from './TransferDetails.module.css';

const L = {
  es: { bank: 'Banco', clabe: 'CLABE / cuenta', holder: 'Titular', copy: 'Copiar', copied: 'Copiado' },
  en: { bank: 'Bank', clabe: 'CLABE / account', holder: 'Account holder', copy: 'Copy', copied: 'Copied' },
};

// Transfer details as three copyable boxes (bank, CLABE, holder). Falls back to the
// old free-text transferInfo for shops that haven't filled the new fields.
export default function TransferDetails({ payments, lang = 'es' }) {
  const [copied, setCopied] = useState(null);
  const s = L[lang] || L.es;
  const t = payments?.transfer || {};
  const fields = ['bank', 'clabe', 'holder'].filter((k) => t[k]?.trim());
  if (!fields.length) {
    return payments?.transferInfo
      ? <div className={`ui-r-md ui-fs-sm ${css.box}`}>{payments.transferInfo}</div>
      : null;
  }
  const copy = async (k) => {
    try { await navigator.clipboard.writeText(t[k].trim()); } catch { return; }
    setCopied(k);
    setTimeout(() => setCopied((c) => (c === k ? null : c)), 1500);
  };
  return (
    <div className={`ui-gap-2 ${css.box2}`}>
      {fields.map((k) => (
        <div key={k} className={`ui-r-md ui-row ui-gap-3 ${css.row}`}>
          <div className="ui-grow">
            <div className={`ui-fs-xs ${css.box3}`}>{s[k]}</div>
            <div className={`ui-fw-bold ${css.box4}`} style={{ fontVariantNumeric: k === 'clabe' ? 'tabular-nums' : undefined }}>{t[k].trim()}</div>
          </div>
          <button type="button" onClick={() => copy(k)} aria-label={`${s.copy} ${s[k]}`}
            className={`ui-r-sm ui-row ui-gap-1 ui-shrink-0 ui-fs-sm ui-fw-bold ui-clickable ${css.row2} ${(copied === k) ? css.rowOn : css.rowOff}`}>
            <Icon icon={copied === k ? 'lucide:check' : 'lucide:copy'} />{copied === k ? s.copied : s.copy}
          </button>
        </div>
      ))}
    </div>
  );
}
