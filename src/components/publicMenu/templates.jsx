import { useEffect } from 'react';
import { formatForDisplay } from '../../utils/moneyUtils';
import { applyTheme, syncGoogleFontLink } from '../../utils/menuTheme';
import { RoastLine, WhatsAppButton } from './items';
import { mapGroups } from './shared';
import css from './templates.module.css';

export function TemplatedMenu({ data, brand, lang }) {
  const menu = data.menu || {};
  const opts = menu.data || {};
  const wanted = opts.category_names && opts.category_names.length > 0
    ? new Set(opts.category_names)
    : null;
  const hideOos = opts.hide_out_of_stock !== false; // default ON for templates
  const showModifiers = opts.show_modifiers !== false; // default ON
  const listShowImages = opts.list_show_images === true; // list template only, default OFF (emoji)
  const categories = (data.categories || [])
    .filter(c => !wanted || wanted.has(c.name))
    .map(c => hideOos ? { ...c, items: c.items.filter(it => it.available !== false) } : c)
    // Hide a category entirely once it has no items left to show, so its
    // title doesn't render as a heading over an empty section.
    .filter(c => c.items.length > 0);
  const groupsById = mapGroups(data.modifier_groups);

  const template = opts.template || 'list';
  const defaults =
    template === 'chalkboard' ? { background: '#1d2e25', text: '#f5f0e1' } :
    template === 'cards'      ? { background: '#f3f1ee', text: '#1a1a1a' } :
                                { background: '#fafafa', text: '#222'    };
  // accent_color from Phase 4a still wins if user set it before themes existed.
  const themeIn = { ...(opts.theme || {}), accent: (opts.theme?.accent || opts.accent_color) };
  const theme = applyTheme(themeIn, brand, defaults);

  useEffect(() => { syncGoogleFontLink(theme.googleFontUrl); }, [theme.googleFontUrl]);

  const TemplateCmp =
    template === 'cards'      ? CardsTemplate :
    template === 'chalkboard' ? ChalkboardTemplate :
                                ListTemplate;

  // Own scroll container: the global `body { overflow: hidden }` (POS
  // anti-bounce in index.css) would otherwise clip a template taller than the
  // viewport. The template paints its own full-height background inside.
  return (
    <div className={`tinymenu-scroll ${css.templateScroll}`}>
      <TemplateCmp
        shopName={data.shop?.name || 'Menu'}
        menuName={menu.name || ''}
        categories={categories}
        groupsById={groupsById}
        theme={theme}
        lang={lang}
        showModifiers={showModifiers}
        showImages={listShowImages}
      />
    </div>
  );
}


// Theme values become CSS variables once on the template root; templates.module.css reads them.
function themeVars({ fontFamily, background, text, accent, density }, extra = {}) {
  return {
    '--t-bg': background, '--t-text': text, '--t-accent': accent, '--t-font': fontFamily,
    '--d-pad': `${density.pad}px`, '--d-gap': `${density.gap}px`, '--d-section': `${density.sectionGap}px`,
    ...extra,
  };
}

function ListTemplate({ shopName, menuName, categories, groupsById, theme, lang, showModifiers = true, showImages = false }) {
  const { density } = theme;
  // When images are on, size the thumbnail off the row density so denser
  // menus stay compact. Falls back to the emoji in a tinted box when an item
  // has no image, keeping every row aligned.
  const thumb = Math.max(44, density.gap * 5);
  return (
    <div className={`${css.box} ${css.themed}`} style={themeVars(theme, { '--thumb': `${thumb}px` })}>
      <header className={`${css.header} ${css.listHeader}`}>
        <h1 className={`ui-fs-2xl ui-fw-heavy ${css.h1}`}>{shopName}</h1>
        {menuName && <p className={`ui-fw-bold ${css.text}`}>{menuName}</p>}
      </header>
      <main className={`${css.main} ${css.listMain}`}>
        {categories.map(c => (
          <section key={c.id} className={css.section}>
            <h2 className={`ui-fs-xl ui-fw-heavy ${css.title} ${css.listCategory}`}>{c.name}</h2>
            <ul className={`ui-stack ui-gap-1 ${css.stack}`}>
              {c.items.map(it => (
                <li key={it.id} className={`ui-row ui-spread ui-gap-4 ${css.row} ${css.listRow}`}>
                  {showImages && (
                    it.image_url ? (
                      <img src={it.image_url} alt="" loading="lazy" className={`ui-r-md ui-shrink-0 ${css.image} ${css.thumb}`} />
                    ) : (
                      <div className={`ui-r-md ui-center ui-shrink-0 ${css.thumb} ${css.thumbEmoji}`}>{it.emoji || '•'}</div>
                    )
                  )}
                  <div className="ui-grow">
                    <div className="ui-fw-bold">{!showImages && it.emoji ? `${it.emoji} ` : ''}{it.name}</div>
                    {showModifiers && it.modifier_group_ids?.length > 0 && (
                      <div className={`ui-fs-sm ${css.box2}`}>
                        {it.modifier_group_ids.map(id => groupsById.get(id)?.name).filter(Boolean).join(' · ')}
                      </div>
                    )}
                    <RoastLine roastDate={it.roast_date} lang={lang} />
                    {it.whatsapp_url && <WhatsAppButton url={it.whatsapp_url} lang={lang} itemId={it.id} />}
                  </div>
                  <div className={`ui-fw-heavy ${css.box3}`}>
                    {it.price_type === 'open' ? '—' : formatForDisplay(it.price_cents, lang)}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}

function CardsTemplate({ shopName, menuName, categories, groupsById, theme, lang, showModifiers = true }) {
  return (
    <div className={`${css.box} ${css.themed}`} style={themeVars(theme)}>
      <header className={`${css.header2} ${css.cardsHeader}`}>
        <div className={`ui-r-pill ui-fs-xs ui-fw-heavy ${css.box4} ${css.accentBg}`}>
          {menuName || 'Menú'}
        </div>
        <h1 className={`ui-fs-2xl ui-fw-heavy ${css.h12}`}>{shopName}</h1>
      </header>
      <main className={css.main2}>
        {categories.map(c => (
          <section key={c.id} className={css.section}>
            <h2 className={`ui-fs-xl ui-fw-heavy ${css.title2} ${css.cardsCategory}`}>{c.name}</h2>
            <div className={`${css.box5} ${css.cardsGrid}`}>
              {c.items.map(it => (
                <article key={it.id} className={`ui-r-lg ui-stack ${css.stack2}`}>
                  {it.image_url ? (
                    <img src={it.image_url} alt="" loading="lazy" className={css.image2} />
                  ) : (
                    <div className={`ui-center ${css.center}`}>{it.emoji || '•'}</div>
                  )}
                  <div className={`ui-stack ui-gap-3 ui-flex-1 ${css.stack3}`}>
                    <div className={`ui-flex ui-spread ui-gap-4 ${css.row2}`}>
                      <h3 className={`ui-fs-md ui-fw-heavy ${css.title3}`}>{it.name}</h3>
                      <span className={`ui-fw-heavy ${css.box3} ${css.accentText}`}>
                        {it.price_type === 'open' ? '—' : formatForDisplay(it.price_cents, lang)}
                      </span>
                    </div>
                    {showModifiers && it.modifier_group_ids?.length > 0 && (
                      <div className={`ui-fs-xs ${css.box6}`}>
                        {it.modifier_group_ids.map(id => groupsById.get(id)?.name).filter(Boolean).join(' · ')}
                      </div>
                    )}
                    <RoastLine roastDate={it.roast_date} lang={lang} />
                    {it.whatsapp_url && <WhatsAppButton url={it.whatsapp_url} lang={lang} itemId={it.id} />}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

function ChalkboardTemplate({ shopName, menuName, categories, groupsById, theme, lang, showModifiers = true }) {
  // Defaults give the original chalkboard look without a theme; user
  // overrides flow in via applyTheme — pick a lighter background + serif
  // font and you've got a wedding-menu vibe instead.
  return (
    <div className={`${css.box} ${css.themed}`} style={themeVars(theme)}>
      <header className={`${css.header2} ${css.chalkHeader}`}>
        <h1 className={`ui-fs-3xl ui-fw-bold ${css.h13} ${css.accentText}`}>{shopName}</h1>
        {menuName && <p className={css.text2}>~ {menuName} ~</p>}
      </header>
      <main className={`${css.main3} ${css.chalkMain}`}>
        {categories.map(c => (
          <section key={c.id} className={css.section}>
            <h2 className={`ui-fs-2xl ${css.header2} ${css.chalkCategory}`}>· {c.name} ·</h2>
            <ul className={`ui-stack ${css.stack} ${css.chalkList}`}>
              {c.items.map(it => (
                <li key={it.id} className={`ui-flex ui-spread ui-gap-5 ${css.row3} ${css.chalkRow}`}>
                  <div className={`ui-fs-lg ${css.box7}`}>
                    {it.emoji ? `${it.emoji} ` : ''}{it.name}
                    {showModifiers && it.modifier_group_ids?.length > 0 && (
                      <div className={`ui-fs-sm ${css.box2}`}>
                        {it.modifier_group_ids.map(id => groupsById.get(id)?.name).filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                  <div className={`ui-fs-lg ${css.box3}`}>
                    {it.price_type === 'open' ? '—' : formatForDisplay(it.price_cents, lang)}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}

// Full-screen kiosk mode at /menu/tv. Requests Wake Lock so tablet screens
// stay on, auto-rotates slides every `rotation_ms` (configurable on the menu
// row's data, default 12s), and crossfades between slides. Re-fetch is
// handled by the parent's 5-min interval, so a scheduled menu swap shows up
// automatically without restart.
//
// Slide set depends on menu kind:
//   live           — one slide per category
//   pdf / image    — one slide per page
//   designed       — placeholder slide (renderer ships in Phase 4)
