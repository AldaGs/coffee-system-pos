import { useState } from 'react';
import { Icon } from '@iconify/react';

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
      ? <div className="ui-r-md ui-fs-sm" style={{ marginTop: 8, padding: 10, background: '#f5f5f5', whiteSpace: 'pre-wrap' }}>{payments.transferInfo}</div>
      : null;
  }
  const copy = async (k) => {
    try { await navigator.clipboard.writeText(t[k].trim()); } catch { return; }
    setCopied(k);
    setTimeout(() => setCopied((c) => (c === k ? null : c)), 1500);
  };
  return (
    <div className="ui-gap-2" style={{ display: 'grid', marginTop: 8 }}>
      {fields.map((k) => (
        <div key={k} className="ui-r-md ui-row ui-gap-3" style={{ padding: '8px 10px', background: '#f5f5f5' }}>
          <div className="ui-grow">
            <div className="ui-fs-xs" style={{ color: '#777' }}>{s[k]}</div>
            <div className="ui-fw-bold" style={{ overflowWrap: 'anywhere', fontVariantNumeric: k === 'clabe' ? 'tabular-nums' : undefined }}>{t[k].trim()}</div>
          </div>
          <button type="button" onClick={() => copy(k)} aria-label={`${s.copy} ${s[k]}`}
            className="ui-r-sm ui-row ui-gap-1 ui-shrink-0 ui-fs-sm ui-fw-bold ui-clickable" style={{ padding: '6px 10px', border: '1px solid #ddd', background: 'white', color: copied === k ? '#27ae60' : '#333' }}>
            <Icon icon={copied === k ? 'lucide:check' : 'lucide:copy'} />{copied === k ? s.copied : s.copy}
          </button>
        </div>
      ))}
    </div>
  );
}
