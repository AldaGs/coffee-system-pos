import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { formatForDisplay } from '../../utils/moneyUtils';
import { useLegal } from '../../hooks/useLegal';
import { STR } from './strings';
import { DRAFT_KEY, HISTORY_KEY, menuColors, onceFor, readJson, releaseTracker, trackerFor, useWide, writeJson } from './shared';
import orderCss from './shared.module.css';
import { lineKey } from './orderMath';
import { useOrderMenu, useDeepLinkAdd } from './orderHooks';
import { useCart } from './useCart';
import { useCheckout } from './useCheckout';
import { Loading, Page, Sheet, ShopHeader } from './ui';
import GateBanner from './GateBanner';
import CheckoutPanel from './CheckoutPanel';
import css from './Order.module.css';

function ModifierSheet({ picking, groups, brand, fmt, s, onToggle, onConfirm, onClose }) {
  return (
    <Sheet onClose={onClose}>
      <h3 className={css.title}>{picking.item.name}</h3>
      {(picking.item.modifier_group_ids || []).map((gid) => groups.get(gid)).filter(Boolean).map((g) => (
        <div key={g.id} className={css.box}>
          <div className={`ui-fs-sm ui-fw-bold ${css.box2}`} style={{ color: brand }}>{g.name}</div>
          {g.options.map((o) => (
            <label key={o.id} className={`ui-row ui-gap-4 ${css.row}`}>
              <input type={g.allow_multiple ? 'checkbox' : 'radio'} name={g.id} checked={picking.mods.includes(o.id)} onChange={() => onToggle(g, o.id)} />
              <span className="ui-flex-1">{o.name}</span>
              {!!o.price_delta_cents && <span className={css.text}>+{fmt(o.price_delta_cents)}</span>}
            </label>
          ))}
        </div>
      ))}
      <button type="button" onClick={onConfirm}
        className={`ui-r-md ui-fw-heavy ui-clickable ${css.btn}`} style={{ background: brand }}>{s.addToCart}</button>
    </Sheet>
  );
}

function ItemList({ items, wide, gate, brand, fmt, s, onAdd }) {
  return (
    <ul style={wide
      ? { listStyle: 'none', margin: 0, padding: '16px 0 32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }
      : { listStyle: 'none', margin: 0, padding: '8px 16px 16px' }}>
      {items.map((it) => {
        const out = it.available === false || it.price_type !== 'fixed';
        return (
          <li key={it.id} className={css.li} style={{ opacity: out ? 0.5 : 1, ...(wide ? { background: 'white', color: '#222', borderRadius: 'var(--r-lg)', padding: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' } : { padding: '14px 0', borderBottom: '1px solid #eee' }) }}>
            {it.image_url ? <img src={it.image_url} alt="" className={`ui-r-md ${css.image}`} /> : <span className="ui-fs-xl">{it.emoji}</span>}
            <div className="ui-grow">
              <div className="ui-fw-bold">{it.name}</div>
              <div className={css.text}>{out && it.available === false ? s.soldOut : fmt(it.price_cents)}</div>
            </div>
            {!out && !gate && <button type="button" onClick={() => onAdd(it)} className={`ui-r-md ui-fw-heavy ui-clickable ${css.btn2}`} style={{ background: brand }}>{s.add}</button>}
          </li>
        );
      })}
    </ul>
  );
}

export default function Order({ client, lang, setLang }) {
  const s = STR[lang] || STR.es;
  const draft = useMemo(() => readJson(DRAFT_KEY, {}), []);
  const [checkingOut, setCheckingOut] = useState(false);
  const [history, setHistory] = useState(() => readJson(HISTORY_KEY, []));
  const legal = useLegal(client); // consent line only when the shop wrote both texts
  const wide = useWide();
  const asideRef = useRef(null);

  // Cookieless visit analytics (see utils/pageTracker.js). `once` keeps
  // per-visit milestones (checkout start, each step) from counting twice.
  useEffect(() => () => releaseTracker(client), [client]);
  const track = (event, extra) => trackerFor(client).track(event, extra);
  const trackOnce = (event, extra) => {
    const seen = onceFor(client);
    const k = `${event}:${extra?.detail ?? ''}`;
    if (seen.has(k)) return;
    seen.add(k);
    track(event, extra);
  };

  const { data, gate, loadErr, activeCat, setActiveCat, feeCents } = useOrderMenu(client, setLang);
  const cartApi = useCart({ data, draft, track });
  const co = useCheckout({ client, data, feeCents, cartApi, draft, history, setHistory, track, trackOnce, s });
  const { deepOpen, pickerClosed } = useDeepLinkAdd({ data, gate, cartApi, track });
  const { cart, setCart, picking, setPicking, count, total } = cartApi;

  useEffect(() => {
    writeJson(DRAFT_KEY, { cart, customer: co.customer, notes: co.notes, pickup: co.pickup, orderType: co.orderType, payment: co.payment, cash: co.cash });
  }, [cart, co.customer, co.notes, co.pickup, co.orderType, co.payment, co.cash]);

  // Each deep-link bump opens the basket. Mobile: the checkout sheet (cart step).
  // Desktop: scroll to the side cart once it has rendered (returns that timer).
  const openBasket = useEffectEvent(() => {
    if (!wide) { co.setStepId('cart'); setCheckingOut(true); return null; }
    return setTimeout(() => asideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  });
  useEffect(() => {
    if (!deepOpen) return undefined;
    const id = openBasket();
    return () => clearTimeout(id);
  }, [deepOpen]);

  if (loadErr) return <div className={`${orderCss.centerStyle}`}>{loadErr}</div>;
  if (!data) return <Loading text={s.loading} />;

  const colors = menuColors(data);
  const brand = colors.accent;
  const categories = (data.categories || []).filter((c) => c.items.length > 0);
  const active = categories.find((c) => c.id === activeCat) || categories[0];
  const fmt = (c) => formatForDisplay(c, lang);

  const openCart = () => (wide ? asideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) : setCheckingOut(true));
  const header = <ShopHeader shop={{ ...data.shop, brand_color: brand, home_url: colors.homeUrl, logo: colors.logoUrl || data.shop?.logo, hide_title: colors.hideTitle }} lang={lang} setLang={setLang} cartCount={count} onCart={gate ? null : openCart} cartLabel={s.cart} />;
  if (categories.length === 0) return <Page client={client} lang={lang} colors={colors}>{header}<div className={css.box3}>{s.noMenu}</div></Page>;

  const last = history[0];
  const repeatLast = () => {
    if (!last) return;
    const lines = last.items.filter((l) => cartApi.itemsById.get(l.id)?.available !== false && cartApi.itemsById.has(l.id));
    setCart(lines.map((l) => ({ key: lineKey(l.id, l.mods), id: l.id, qty: l.qty, mods: l.mods })));
    setCheckingOut(true);
  };

  const cartBody = <CheckoutPanel co={co} cartApi={cartApi} feeCents={feeCents} shop={data.shop} client={client} legal={legal} lang={lang} s={s} brand={brand} fmt={fmt} />;

  const menuCol = (
    <div className={css.box4}>
      {/* Not taking orders (closed / paused / disabled): same menu, read-only, with a banner on top. */}
      {gate && <GateBanner s={s} gate={gate} shop={data.shop} />}
      {last && !gate && !checkingOut && (
        <div className={`ui-flex ui-wrap ui-gap-3 ${css.row2}`}>
          <button type="button" onClick={repeatLast} className={`${orderCss.inputStyle}`} style={{ width: 'auto', cursor: 'pointer', fontWeight: 700, color: brand, border: `1px solid ${brand}` }}>{s.repeat}</button>
          <a href={`/order/track/${last.token}${window.location.search}`} className={`ui-fw-bold ${css.a}`} style={{ color: brand }}>{s.pastOrders}</a>
        </div>
      )}

      <nav className={`ui-flex ui-gap-4 ${css.row3} ${(wide) ? css.rowOn : css.row2}`} style={{ background: wide ? colors.background : 'white', color: wide ? colors.text : '#222' }}>
        {categories.map((c) => (
          <button key={c.id} type="button" onClick={() => { setActiveCat(c.id); track('category_view', { categoryId: c.id }); }}
            className={`ui-fw-bold ui-clickable ${css.btn3}`} style={{ borderBottom: `1px solid ${c.id === active.id ? brand : 'transparent'}`, color: c.id === active.id ? brand : '#555' }}>
            {c.name}
          </button>
        ))}
      </nav>

      <ItemList items={active.items} wide={wide} gate={gate} brand={brand} fmt={fmt} s={s} onAdd={cartApi.onAdd} />
    </div>
  );

  return (
    <Page client={client} lang={lang} colors={colors} bottomPad={!wide && !gate && count > 0 && !checkingOut ? 96 : 16}>
      {header}
      {wide && !gate ? (
        <div className={`ui-gap-7 ${css.box5}`}>
          {menuCol}
          <aside ref={asideRef} className={`ui-r-lg ${css.aside}`}>
            {cartBody}
          </aside>
        </div>
      ) : menuCol}

      {!wide && !gate && count > 0 && !checkingOut && (
        <button type="button" className={`tp-up ui-r-lg ui-fs-md ui-fw-heavy ui-clickable ${css.btn4}`} onClick={() => setCheckingOut(true)}
          style={{ background: brand }}>
          {s.cart} ({count}) · {fmt(total)}
        </button>
      )}

      {picking && !gate && (
        <ModifierSheet picking={picking} groups={cartApi.groups} brand={brand} fmt={fmt} s={s} onToggle={cartApi.toggleMod}
          onClose={() => { pickerClosed(false); setPicking(null); }}
          onConfirm={() => { cartApi.addLine(picking.item.id, picking.mods); setPicking(null); pickerClosed(true); }} />
      )}

      {!wide && !gate && checkingOut && <Sheet onClose={() => setCheckingOut(false)}>{cartBody}</Sheet>}
    </Page>
  );
}
