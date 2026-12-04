import { useEffect, useRef, useState } from 'react';
import menuCss from './shared.module.css';
import css from './UploadedMenu.module.css';

export function UploadedMenu({ menu, brand }) {
  const pages = menu?.data?.pages || [];
  const originalUrl = menu?.data?.original_url;
  const [idx, setIdx] = useState(0);
  const touchX = useRef(null);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight') setIdx(i => Math.min(pages.length - 1, i + 1));
      if (e.key === 'ArrowLeft')  setIdx(i => Math.max(0, i - 1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pages.length]);

  if (pages.length === 0) {
    return <div className={`${menuCss.centerStyle}`}>Menú vacío.</div>;
  }

  const onTouchStart = e => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = e => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (dx > 50) setIdx(i => Math.max(0, i - 1));
    else if (dx < -50) setIdx(i => Math.min(pages.length - 1, i + 1));
    touchX.current = null;
  };

  return (
    <div className={css.box}>
      <div
        className={`ui-center ${css.center}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <img
          src={pages[idx]}
          alt={`Página ${idx + 1}`}
 className={css.image}
        />
        {pages.length > 1 && (
          <>
            <button onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0} className={`${css.carouselBtn} ${css.btn}`} aria-label="Anterior">
              ‹
            </button>
            <button onClick={() => setIdx(i => Math.min(pages.length - 1, i + 1))} disabled={idx === pages.length - 1} className={`${css.carouselBtn} ${css.btn2}`} aria-label="Siguiente">
              ›
            </button>
          </>
        )}
      </div>

      {pages.length > 1 && (
        <div className={`ui-flex ui-gap-2 ${css.row}`}>
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              aria-label={`Página ${i + 1}`}
              className={`ui-r-pill ui-clickable ${css.btn3}`} style={{ background: i === idx ? brand : '#ccc' }}
            />
          ))}
        </div>
      )}

      {originalUrl && (
        <div className={css.box2}>
          <a
            href={originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`ui-fs-sm ui-fw-bold ${css.a}`} style={{ color: brand }}
          >
            Descargar PDF original ↓
          </a>
        </div>
      )}
    </div>
  );
}


// Print mode wrapper. Fires window.print() once on mount so the user lands
// in the print dialog without an extra click. Browsers handle the rest —
// the @page CSS injected by CanvasRenderer's PrintStack tells them what
// paper size to use.
export function PrintWrapper({ enabled, children }) {
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(() => { try { window.print(); } catch { /* ignore */ } }, 400);
    return () => clearTimeout(t);
  }, [enabled]);
  return children;
}

// Phase 4a templates. All three templates take the same props and render the
// catalog payload returned by get_active_menu (kind='designed' gets the same
// shape as 'live'). Bindings stay live — prices, hidden state, and modifier
// groups flow through automatically because the customer fetches the same RPC.
