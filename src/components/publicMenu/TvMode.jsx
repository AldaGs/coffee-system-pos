import { useEffect, useMemo, useState } from 'react';
import { formatForDisplay } from '../../utils/moneyUtils';
import CanvasRenderer from '../menuCanvas/CanvasRenderer';
import { mapGroups } from './shared';
import css from './TvMode.module.css';

export function TvMode({ data, brand, lang }) {
  const menu = data.menu || {};
  const kind = menu.kind || 'live';
  const rotationMs = Math.max(3000, menu.data?.rotation_ms || 12000);
  const showModifiers = menu.data?.show_modifiers !== false;

  const slides = useMemo(() => {
    // Canvas-mode designed menus → one slide per document page. Beats the
    // category-list fallback because the owner picked exactly the layout
    // they want on the screen.
    if (kind === 'designed' && menu.data?.document?.pages?.length) {
      return menu.data.document.pages.map((_, i) => ({
        key: `canvaspg-${i}`, kind: 'canvas-page', payload: { index: i }
      }));
    }
    if (kind === 'live' || kind === 'designed') {
      const wanted = menu.data?.category_names && menu.data.category_names.length > 0
        ? new Set(menu.data.category_names)
        : null;
      // TV always hides out-of-stock items — a kiosk advertising sold-out
      // items is the worst case for this feature.
      const cats = (data.categories || [])
        .filter(c => !wanted || wanted.has(c.name))
        .map(c => ({ ...c, items: c.items.filter(it => it.available !== false) }))
        // Skip categories with no available items so the kiosk never rotates
        // to a slide showing just a title and an empty list.
        .filter(c => c.items.length > 0);
      return cats.map(c => ({ key: `cat-${c.id}`, kind: 'category', payload: c }));
    }
    if (kind === 'pdf' || kind === 'image') {
      return (menu.data?.pages || []).map((url, i) => ({ key: `pg-${i}`, kind: 'page', payload: { url, index: i } }));
    }
    return [{ key: 'placeholder', kind: 'placeholder', payload: null }];
  }, [data, kind, menu.data]);

  const [rawIdx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  // Back to the first slide if the set shrank under us (e.g. a category was hidden).
  const idx = rawIdx < slides.length ? rawIdx : 0;

  // Rotation: hide → swap → show, for a clean crossfade.
  useEffect(() => {
    if (slides.length <= 1) return;
    const tick = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx(i => ((i < slides.length ? i : 0) + 1) % slides.length);
        setVisible(true);
      }, 350);
    }, rotationMs);
    return () => clearInterval(tick);
  }, [slides.length, rotationMs]);

  // Wake Lock — quiet best-effort. Some browsers require a gesture; if the
  // request rejects we just let the screen sleep rather than nag the viewer.
  useEffect(() => {
    let sentinel = null;
    let released = false;
    async function acquire() {
      try {
        if ('wakeLock' in navigator) {
          sentinel = await navigator.wakeLock.request('screen');
        }
      } catch { /* ignore */ }
    }
    function onVisibility() {
      // Browsers auto-release on tab hide; reacquire when shown again.
      if (document.visibilityState === 'visible' && !released) acquire();
    }
    acquire();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      released = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (sentinel) sentinel.release().catch(() => {});
    };
  }, []);

  const slide = slides[idx];

  // Canvas-designed menus own the whole screen — the document IS the design,
  // so skip the brand header/dots chrome and render edge-to-edge from the
  // top-left on a black backdrop. (The header was the orange bar bleeding in.)
  if (slide?.kind === 'canvas-page') {
    return (
      <div className={css.box}>
        <div className={css.box2} style={{ opacity: visible ? 1 : 0 }}>
          <CanvasRenderer
            document={menu.data.document}
            data={data}
            lang={lang}
            isTv={true}
            tvPageIndex={slide.payload.index}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={css.tvPage}>
      <div className={css.tvHeader} style={{ background: brand }}>
        <h1 className={css.tvHeaderTitle}>{data.shop?.name || 'Menu'}</h1>
        {slides.length > 1 && (
          <div className={css.tvDots}>
            {slides.map((_, i) => (
              <span key={i} className={`${css.tvDot} ${(i === idx) ? css.textOn : css.textOff}`} />
            ))}
          </div>
        )}
      </div>
      <div className={`${css.tvSlide} ${(visible) ? css.boxOn : css.boxOff}`}>
        {slide?.kind === 'category' && <TvCategorySlide category={slide.payload} groupsById={mapGroups(data.modifier_groups)} lang={lang} brand={brand} showModifiers={showModifiers} />}
        {slide?.kind === 'page' && <TvPageSlide url={slide.payload.url} />}
        {slide?.kind === 'canvas-page' && (
          <CanvasRenderer
            document={menu.data.document}
            data={data}
            lang={lang}
            isTv={true}
            tvPageIndex={slide.payload.index}
          />
        )}
        {slide?.kind === 'placeholder' && (
          <div className={`ui-fs-xl ${css.box3}`}>
            {menu.name || 'Menú'} — formato no disponible aún
          </div>
        )}
      </div>
    </div>
  );
}


function TvCategorySlide({ category, groupsById, lang, brand, showModifiers = true }) {
  const items = category?.items || [];
  return (
    <div className={`ui-stack ${css.stack}`}>
      <h2 className={`ui-fw-heavy ${css.title}`} style={{ color: brand }}>
        {category?.name || ''}
      </h2>
      <div className={`ui-flex-1 ${css.row} ${(items.length > 6) ? css.rowOn : css.rowOff}`}>
        {items.map(item => (
          <div key={item.id} className={`ui-flex ui-spread ui-gap-7 ${css.row2}`}>
            <div className="ui-grow">
              <div className={`ui-fw-heavy ${css.box4}`}>
                {item.emoji ? `${item.emoji} ` : ''}{item.name}
              </div>
              {showModifiers && item.modifier_group_ids?.length > 0 && (
                <div className={css.box5}>
                  {item.modifier_group_ids.map(id => groupsById.get(id)?.name).filter(Boolean).join(' · ')}
                </div>
              )}
            </div>
            <div className={`ui-fw-heavy ${css.box6}`}>
              {item.price_type === 'open' ? '—' : formatForDisplay(item.price_cents, lang)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TvPageSlide({ url }) {
  return (
    <img src={url} alt="" className={css.image} />
  );
}





