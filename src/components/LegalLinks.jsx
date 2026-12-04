import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useLegal } from '../hooks/useLegal';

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
          <button type="button" onClick={() => setOpen(k)} className="ui-clickable" style={{ background: 'none', border: 'none', padding: 0, color: 'inherit', textDecoration: 'underline', font: 'inherit' }}>{s[k]}</button>
        </span>
      ))}
      {/* Portaled to <body>: opened from inside a sticky panel it would otherwise be trapped
          in that panel's stacking context and sit under the sticky category bar. */}
      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label={s[open]} onClick={() => setOpen(null)}
          className="ui-center" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 'var(--z-overlay)', padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} className="ui-r-lg ui-stack" style={{ background: 'white', color: '#222', maxWidth: 640, width: '100%', maxHeight: '85dvh', textAlign: 'left' }}>
            <div className="ui-fs-sm" style={{ overflowY: 'auto', padding: 20, whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{legal[open]}</div>
            <button type="button" onClick={() => setOpen(null)} className="ui-r-md ui-fw-heavy ui-clickable" style={{ margin: 12, padding: 12, border: 'none', background: '#222', color: 'white' }}>{s.close}</button>
          </div>
        </div>,
        document.body
      )}
    </span>
  );
}
