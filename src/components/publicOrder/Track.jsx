import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { formatForDisplay } from '../../utils/moneyUtils';
import OrderTicket from '../OrderTicket';
import TransferDetails from '../TransferDetails';
import { STR, PAY_ICON } from './strings';
import { DRAFT_KEY, TRACKING_BASE, menuColors, orderMenu, readJson, visibleCategories, writeJson } from './shared';
import orderCss from './shared.module.css';
import { Loading, Page, ShopHeader } from './ui';
import css from './Track.module.css';

const STEPS = ['requested', 'accepted', 'preparing', 'ready', 'completed'];
const DELIVERY_STEPS = ['requested', 'accepted', 'preparing', 'ready', 'on_delivery', 'completed'];
const STEP_ICON = {
  quote_pending: 'lucide:message-circle',
  requested: 'lucide:clipboard-list', accepted: 'lucide:check-circle', paid: 'lucide:credit-card', preparing: 'lucide:chef-hat',
  ready: 'lucide:shopping-bag', on_delivery: 'lucide:bike', completed: 'lucide:party-popper',
};
const STEP_ICON_DELIVERY = { ready: 'lucide:package-check', completed: 'lucide:house' };

export default function Track({ client, token, lang, setLang }) {
  const [order, setOrder] = useState(undefined); // undefined = loading, null = not found
  const [shop, setShop] = useState(null);
  const [menu, setMenu] = useState(null);
  const [polling, setPolling] = useState(false);
  const timer = useRef(null);
  const prevStatus = useRef(null);
  const [paying, setPaying] = useState(false);
  const [payErr, setPayErr] = useState('');
  // 1s clock for the Clip countdown; only ticks while a deadline is on screen.
  const [now, setNow] = useState(() => Date.now());
  const counting = order?.payment_method === 'clip' && order.payment_status !== 'paid' && !!order.pay_by;
  useEffect(() => {
    if (!counting) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [counting]);
  const s = STR[lang] || STR.es;

  // Shop info (logo/name/brand) changes rarely: fetch once, not on every poll.
  useEffect(() => {
    let cancelled = false;
    orderMenu(client).then(({ data }) => { if (!cancelled && data?.shop) { setShop(data.shop); setMenu(data); } });
    return () => { cancelled = true; };
  }, [client]);

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      setPolling(true);
      const { data } = await client.rpc('get_order_status', { p_token: token });
      if (cancelled) return;
      setPolling(false);
      // Clip: buzz when the pay button appears (accepted while the customer waits).
      if (data?.payment_method === 'clip' && data.status === 'accepted' && prevStatus.current === 'requested') navigator.vibrate?.([200, 100, 200]);
      prevStatus.current = data?.status;
      setOrder(data?.found ? data : null);
      const done = !data?.found || ['completed', 'rejected'].includes(data.status);
      if (!done) timer.current = setTimeout(poll, 8000);
    };
    poll();
    return () => { cancelled = true; clearTimeout(timer.current); };
  }, [client, token]);

  // Auto-scroll ~30px/s; pauses while touched/hovered and for 2s after, so a swipe isn't fought.
  const marqueeRef = useRef(null);
  useEffect(() => {
    const el = marqueeRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf, last = performance.now(), holdUntil = 0, pos = el.scrollLeft;
    const hold = () => { holdUntil = performance.now() + 2000; };
    const evs = ['pointerdown', 'touchstart', 'wheel', 'mouseenter', 'mousemove'];
    evs.forEach((e) => el.addEventListener(e, hold, { passive: true }));
    const tick = (now) => {
      const half = el.scrollWidth / 2;
      if (now < holdUntil) pos = el.scrollLeft;
      else pos += (now - last) * 0.03;
      if (half > 0 && pos >= half) pos -= half;
      if (half > 0 && pos <= 0 && now < holdUntil && el.scrollLeft <= 0) pos = half; // swiped back past the start
      if (now >= holdUntil || Math.abs(el.scrollLeft - pos) > 1) el.scrollLeft = pos;
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); evs.forEach((e) => el.removeEventListener(e, hold)); };
  }, [shop, menu, order]); // strip mounts once the order + menu are in
  const [allSteps, setAllSteps] = useState(false);
  if (order === undefined) return <Loading text={s.loading} />;
  const back = <a href={`/order${window.location.search}`} className={css.a}>{s.backToMenu}</a>;
  if (order === null) return <div className={`${orderCss.centerStyle}`}><div><p>{s.notFound}</p>{back}</div></div>;

  const colors = menu ? menuColors(menu) : null;
  const brand = colors?.accent || shop?.brand_color || '#f28b05';
  const rejected = order.status === 'rejected';
  const isDelivery = order.order_type === 'delivery';
  const isShipping = order.order_type === 'shipping';
  const baseSteps = isDelivery ? DELIVERY_STEPS : isShipping ? ['quote_pending', ...STEPS] : STEPS;
  // Clip orders get a "paid" step right after accepted.
  const isClip = order.payment_method === 'clip';
  const steps = isClip ? baseSteps.flatMap((st) => (st === 'accepted' ? [st, 'paid'] : [st])) : baseSteps;
  // Accepted is done the moment it happens; the spinner moves on to the next step
  // ("paid" while a Clip order waits on payment, else "preparing").
  const idx = steps.indexOf(order.status) + (order.status === 'accepted' ? (isClip && order.payment_status === 'paid' ? 2 : 1) : 0);
  const finished = order.status === 'completed';
  // "You might also like": trackShowcase rides on the menu's shop block (fetched once above),
  // not on get_order_status, so the 8s poll payload doesn't grow.
  const sc = shop?.showcase;
  const picks = !sc?.mode || sc.mode === 'off' ? [] : visibleCategories(menu)
    .filter((c) => sc.mode !== 'categories' || (sc.categories || []).includes(c.name))
    .flatMap((c) => c.items)
    .filter((i) => i.available !== false && i.price_type === 'fixed' && (sc.mode !== 'items' || (sc.items || []).includes(i.id)))
    .slice(0, 12);
  // One marquee copy holds at least 6 cards so a short list still fills the strip.
  const loop = picks.length ? Array.from({ length: Math.ceil(6 / picks.length) }, () => picks).flat() : [];
  const addFromShowcase = (id) => {
    const d = readJson(DRAFT_KEY, {});
    const cart = d.cart || [];
    const key = `${id}|`;
    const next = cart.some((l) => l.key === key) ? cart.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)) : [...cart, { key, id, qty: 1, mods: [] }];
    writeJson(DRAFT_KEY, { ...d, cart: next });
    window.location.assign(`/order${window.location.search}`);
  };
  // Clip link is created on tap, from the current server total (staff may have edited the order).
  const payClip = async () => {
    setPaying(true); setPayErr('');
    const { data, error } = await client.functions.invoke('clip-checkout', { body: { token, return_url: window.location.href } });
    if (!error && data?.url) return window.location.assign(data.url);
    setPaying(false);
    setPayErr(s.clipError);
  };
  // Links to the tinylogistics tracking page and the CFDI portal, keyed by this shop's project ref.
  const ref = new URL(client.supabaseUrl).hostname.split('.')[0];
  const linkBtn = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, borderRadius: 'var(--r-md)', border: `1px solid ${brand}`, color: brand, fontWeight: 700, textDecoration: 'none' };
  const label = (st) => isShipping && st === 'ready' ? s.shippingReady
    : isShipping && st === 'completed' ? s.shippingDone
      : (isDelivery && (st === 'ready' || st === 'completed') ? (st === 'ready' ? s.st_ready_delivery : s.st_delivered) : s[`st_${st}`]);
  return (
    <Page client={client} lang={lang} colors={colors}>
      <style>{'.tp-marquee{scrollbar-width:none}.tp-marquee::-webkit-scrollbar{display:none}'}</style>
      <ShopHeader shop={{ ...shop, brand_color: brand, home_url: colors?.homeUrl, logo: colors?.logoUrl || shop?.logo, hide_title: colors?.hideTitle }} lang={lang} setLang={setLang} />
      <div className={css.box}>
        <h2 className={`ui-row ui-gap-3 ${css.row}`}>
          {s.track}
          {polling && <Icon icon="lucide:refresh-cw" width="14" aria-label={s.updating} title={s.updating} className={css.Icon} />}
        </h2>
        {order.order_num != null && <div className={`ui-fs-xl ui-fw-heavy ${css.box2}`}>{s.orderNo} #{order.order_num}</div>}
        {rejected ? (
          <div className={`ui-r-md ui-row ui-gap-4 ui-fw-bold ${css.row2}`}>
            <Icon icon="lucide:circle-x" width="24" />
            <span>{s.st_rejected}{order.reject_reason ? ` — ${s.rejectedWhy}: ${order.reject_reason}` : ''}</span>
          </div>
        ) : (
          <ol className={css.ol}>
            {steps.map((st, i) => {
              if (!allSteps && i !== Math.min(Math.max(idx, 0), steps.length - 1)) return null;
              const current = i === idx && !finished;
              const done = i < idx || (finished && i <= idx);
              const icon = (isDelivery && STEP_ICON_DELIVERY[st]) || STEP_ICON[st];
              return (
                <li key={st} aria-current={current ? 'step' : undefined} className={`ui-row ui-gap-4 ${css.row3} ${(i <= idx) ? css.rowOn : css.rowOff} ${(current) ? css.rowOn2 : css.rowOff2}`}>
                  <span className={`ui-r-pill ui-center ${css.center}`} style={{ background: done ? '#27ae60' : current ? brand : '#ddd' }}>
                    <Icon icon={icon} width="20" />
                  </span>
                  <span className="ui-flex-1">{label(st)}</span>
                  {done && <Icon icon="lucide:check" width="20" className={css.Icon2} />}
                  {current && <Icon className={`tp-spin ${css.Icon3}`} icon="lucide:loader-2" width="20" style={{ color: brand }} />}
                </li>
              );
            })}
          </ol>
        )}
        {!rejected && <button type="button" onClick={() => setAllSteps((v) => !v)} className={`ui-fw-bold ui-clickable ${css.btn}`} style={{ color: brand }}>{allSteps ? s.hideSteps : s.showSteps}</button>}
        {order.tracking_token && (<>
          <p className={`ui-row ui-gap-3 ${css.row4}`}><Icon icon="lucide:arrow-down" width="18" style={{ color: brand }} />{s.shipTrackHint}</p>
          <a href={`${TRACKING_BASE}/tracking?p=${ref}&id=${encodeURIComponent(order.tracking_token)}`} target="_blank" rel="noopener noreferrer" style={linkBtn}><Icon icon="lucide:truck" width="20" />{s.shipTrack}</a>
        </>)}
        {order.status === 'requested' && <p className={css.text}>{s.waiting}</p>}
        {order.status === 'quote_pending' && <p className={css.text}>{s.shippingPending}</p>}
        {order.payment_method && (
          <div className={`ui-r-md ${css.box3}`}>
            <div className="ui-row ui-gap-3 ui-fw-bold"><Icon icon={PAY_ICON[order.payment_method]} width="20" />{s.payLabel}: {s[`pay_${order.payment_method}`]}</div>
            {order.payment_method === 'cash' && order.cash_amount_cents != null && <div className={`ui-fs-sm ${css.box4}`}>{s.cashPaysWith}: {formatForDisplay(order.cash_amount_cents, lang)} · {s.cashChange}: {formatForDisplay(order.cash_amount_cents - order.total_cents, lang)}</div>}
            {order.payment_method === 'transfer' && order.status !== 'completed' && order.payment_status !== 'paid' && !(isShipping && order.shipping_quote_cents == null) && <TransferDetails payments={shop?.payments} lang={lang} />}
            {order.payment_method === 'clip' && !rejected && order.payment_status !== 'paid' && (['requested', 'quote_pending'].includes(order.status)
                ? <div className={`ui-fs-sm ${css.box4}`}>{s.clipWait}</div>
                : order.pay_by && Date.parse(order.pay_by) <= now
                  ? <div className={css.box5}>{s.clipExpired}</div>
                  : (
                    <div className={css.box6}>
                      <button type="button" disabled={paying} onClick={payClip}
                        className={`ui-r-md ui-fs-lg ui-fw-heavy ui-clickable ${css.btn2}`} style={{ background: brand }}>
                        {paying ? '…' : `${s.payNow} · ${formatForDisplay(order.total_cents, lang)}`}
                      </button>
                      {order.pay_by && (() => {
                        const left = Math.max(0, Math.ceil((Date.parse(order.pay_by) - now) / 1000));
                        return (
                          <div role="timer" aria-live="off" className={css.box7}>
                            <div className={`ui-fs-lg ui-fw-heavy ${(left < 120) ? css.boxOn : css.boxOff}`}>
                              {s.payIn} {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
                            </div>
                            <div className={`ui-fs-sm ${css.text}`}>{s.payBy} {new Date(order.pay_by).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        );
                      })()}
                      <div className={`ui-fs-sm ${css.box8}`}>{s.clipHeld}</div>
                      {payErr && <div className={css.box5}>{payErr}</div>}
                    </div>
                  ))}
          </div>
        )}
        <OrderTicket style={{ marginTop: 16 }} items={order.items} deliveryFeeCents={order.delivery_fee_cents} pendingShipping={isShipping && order.shipping_quote_cents == null}
          totalCents={order.total_cents} showIva={!!order.show_iva} taxRate={order.tax_rate || 16} lang={lang} />
        {order.cfdi_ref && (
          <div className={`ui-gap-3 ${css.box9}`}>
            {order.cfdi_ref && <a href={`/cfdi/${encodeURIComponent(order.cfdi_ref)}?p=${ref}`} style={linkBtn}><Icon icon="lucide:file-text" width="20" />{s.cfdiRequest}</a>}
          </div>
        )}
        {picks.length > 0 && (
          <div className={css.box10}>
            <h3 className={css.title}>{s.mightLike}</h3>
            {/* Infinite marquee: a real scroll row (swipeable) rendered twice; JS nudges scrollLeft and wraps by one copy.
                Short lists repeat to fill the strip; reduced-motion users get a static, scrollable row. */}
            <div className={`tp-marquee ${css.box11}`} ref={marqueeRef}>
              <div className={`ui-flex ${css.row5}`}>
                {[...loop, ...loop].map((it, i) => (
                  <button key={i} type="button" onClick={() => addFromShowcase(it.id)} aria-hidden={i >= loop.length || undefined} tabIndex={i >= loop.length ? -1 : 0}
                    className={`ui-r-md ui-clickable ${css.btn3}`}>
                    {it.image_url ? <img src={it.image_url} alt="" className={`ui-r-md ${css.image}`} /> : <div className={`ui-fs-2xl ${css.box12}`}>{it.emoji}</div>}
                    <div className="ui-fs-sm ui-fw-bold">{it.name}</div>
                    <div className={`ui-fs-sm ${css.text}`}>{formatForDisplay(it.price_cents, lang)}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        <p className={css.text2}>{back}</p>
      </div>
    </Page>
  );
}
