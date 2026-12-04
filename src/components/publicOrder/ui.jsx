import { Icon } from '@iconify/react';
import LegalLinks from '../LegalLinks';
import orderCss from './shared.module.css';
import css from './ui.module.css';

// Page wrapper: the content column fills at least the viewport so the legal links
// always sit at the very bottom (below short pages, after everything on long ones).
export function Page({ client, lang, colors, bottomPad = 16, children }) {
  return (
    <div className={`tp-order ${orderCss.pageStyle}`} style={colors ? { background: colors.background, color: colors.text, ...(colors.fontFamily && { fontFamily: colors.fontFamily }) } : undefined}>
      {colors?.fontUrl && <link rel="stylesheet" href={colors.fontUrl} />}
      {colors?.customCss && <style>{colors.customCss}</style>}
      <div className={`ui-stack ${css.stack}`}>
        {children}
        <footer className={`ui-fs-sm ${css.footer}`} style={{ padding: `24px 16px ${bottomPad}px` }}>
          <LegalLinks client={client} lang={lang} />
        </footer>
      </div>
    </div>
  );
}

export const Spinner = ({ size = '1.1em' }) => <Icon icon="lucide:loader-2" className={`tp-spin ${css.Icon}`} style={{ fontSize: size }} />;
export const Loading = ({ text }) => <div className={`${orderCss.centerStyle}`}><div className={`ui-gap-4 ${css.box}`}><Spinner size="2rem" />{text}</div></div>;

export function Sheet({ children, onClose }) {
  return (
    <div onClick={onClose} className={`tp-dim ui-flex ${css.row}`}>
      <div onClick={(e) => e.stopPropagation()} className={`tp-up ${css.box2}`}>
        {children}
      </div>
    </div>
  );
}

// Brand-colored top bar (logo + name + language toggle), shared by /order and the tracker.
export function ShopHeader({ shop, lang, setLang, cartCount, onCart, cartLabel }) {
  return (
    <header className={`tp-header ${css.header}`} style={{ background: shop?.brand_color || '#f28b05' }}>
      {shop?.logo && (() => {
        const img = <img src={shop.logo} alt={shop.home_url ? (shop.name || 'Inicio') : ''} className={css.image} />;
        return shop.home_url ? <a href={shop.home_url} className={css.a}>{img}</a> : img;
      })()}
      <h1 className={shop?.hide_title ? orderCss.srOnly : css.shopTitle}>
        {shop?.home_url ? <a href={shop.home_url} className={css.a2}>{shop?.name || 'Menu'}</a> : (shop?.name || 'Menu')}
      </h1>
      <button type="button" onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
        className={`ui-r-sm ui-fw-bold ui-clickable ${css.btn}`}>
        {lang === 'es' ? 'EN' : 'ES'}
      </button>
      {onCart && (
        <button type="button" onClick={onCart} aria-label={cartLabel}
          className={`ui-r-md ui-center ui-clickable ${css.center}`}>
          <Icon icon="lucide:shopping-basket" className={css.Icon2} />
          {cartCount > 0 && (
            <span className={`ui-r-pill ui-fs-xs ui-fw-heavy ${css.text}`} style={{ top: -4, right: -4, color: shop?.brand_color || '#f28b05' }}>{cartCount}</span>
          )}
        </button>
      )}
    </header>
  );
}
