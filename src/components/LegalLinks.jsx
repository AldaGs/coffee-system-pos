import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useLegal } from '../hooks/useLegal';
import css from './LegalLinks.module.css';

const L = {
  es: { privacy: 'Aviso de privacidad', terms: 'Términos y condiciones', close: 'Cerrar' },
  en: { privacy: 'Privacy notice', terms: 'Terms and conditions', close: 'Close' },
};

// Links to the shop's privacy notice / terms. `only` limits to one kind.
export default function LegalLinks({ client, lang = 'es', only, style }) {
  const legal = useLegal(client);
  const [open, setOpen] = useState(null);
  const s = L[lang] || L.es;
  const links = (only ? [only] : ['privacy', 'terms']).filter((k) => legal?.[k]);
  if (!links.length) return null;
  return (
    <span style={style}>
      {links.map((k, i) => (
        <span key={k}>{i > 0 && ' · '}
          <button type="button" onClick={() => setOpen(k)} className={`ui-clickable ${css.btn}`}>{s[k]}</button>
        </span>
      ))}
      {/* Portaled to <body>: opened from inside a sticky panel it would otherwise be trapped
          in that panel's stacking context and sit under the sticky category bar. */}
      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label={s[open]} onClick={() => setOpen(null)}
          className={`ui-center ${css.center}`}>
          <div onClick={(e) => e.stopPropagation()} className={`ui-r-lg ui-stack ${css.stack}`}>
            <div className={`ui-fs-sm ${css.box}`}>{legal[open]}</div>
            <button type="button" onClick={() => setOpen(null)} className={`ui-r-md ui-fw-heavy ui-clickable ${css.btn2}`}>{s.close}</button>
          </div>
        </div>,
        document.body
      )}
    </span>
  );
}
