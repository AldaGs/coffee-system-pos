import { lazy, Suspense } from 'react';
import { Icon } from '@iconify/react';
import LegalLinks from '../LegalLinks';
import TransferDetails from '../TransferDetails';
import CountryPicker from '../CountryPicker';
import SlotPicker from './SlotPicker';
import { Spinner } from './ui';
import { PAY_ICON } from './strings';
import orderCss from './shared.module.css';
import css from './CheckoutPanel.module.css';

// MapLibre + its CSS only download when a customer picks delivery.
// The pin is optional: if the map chunk fails to load (bad network, stale deploy) checkout still works.
const PinMap = lazy(() => import('../PinMap').catch(() => ({ default: () => null })));

const errText = { color: '#c0392b' };

function CartStep({ co, cartApi, feeCents, s, brand, fmt }) {
  const { cart, itemsById, optionName, setQty, unitCents } = cartApi;
  return (<>
    {cart.length === 0 && <p className={css.text}>{s.empty}</p>}
    {cart.map((l) => (
      <div key={l.key} className={`ui-row ui-gap-3 ${css.row}`}>
        <div className="ui-grow">
          <div className="ui-fw-bold">{itemsById.get(l.id)?.name}</div>
          <small className={css.text}>{l.mods.map(optionName).filter(Boolean).join(', ')}</small>
        </div>
        <button type="button" onClick={() => setQty(l.key, l.qty - 1)} className={`${orderCss.qtyBtn}`}>−</button>
        <strong>{l.qty}</strong>
        <button type="button" onClick={() => setQty(l.key, l.qty + 1)} className={`${orderCss.qtyBtn}`}>+</button>
        <span className={css.text2}>{fmt(unitCents(l) * l.qty)}</span>
      </div>
    ))}
    {feeCents != null && (
      <div className={`ui-flex ui-gap-3 ${css.row2}`}>
        {['pickup', 'delivery'].map((ty) => (
          <button key={ty} type="button" onClick={() => co.setOrderType(ty)}
            className={`ui-r-md ui-flex-1 ui-fw-bold ui-clickable ${css.row3}`} style={{ border: `1px solid ${brand}`, background: co.orderType === ty ? brand : 'white', color: co.orderType === ty ? 'white' : brand }}>
            {ty === 'pickup' ? s.typePickup : s.typeDelivery}
          </button>
        ))}
      </div>
    )}
    <div className={css.box}>
      <textarea className={`${orderCss.inputStyle}`} placeholder={s.notes} maxLength={300} rows={2} value={co.notes} onChange={(e) => co.setNotes(e.target.value)} />
    </div>
  </>);
}

function LocationStep({ co, shop, s, lang, fmt }) {
  const { customer, setCustomer, delivery, quote } = co;
  return (
    <div className={`ui-gap-4 ${css.box2}`}>
      <label className={`ui-gap-2 ${css.box2}`}>
        <strong>{s.addressRequired}</strong>
        <textarea className={`${orderCss.inputStyle}`} placeholder={s.address} autoComplete="street-address" required maxLength={250} rows={2} value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
      </label>
      {delivery && (
        <Suspense fallback={null}>
          <PinMap pin={customer.lat != null ? { lat: customer.lat, lng: customer.lng } : null} address={customer.address} s={s} lang={lang} areas={shop?.deliveryAreas}
            onPin={(lat, lng) => setCustomer((c) => ({ ...c, lat, lng }))} />
        </Suspense>
      )}
      {delivery && (customer.lat == null ? <small>{s.pinRequired}</small> : quote?.kind === 'unavailable' ? <small style={errText}>{s.areaUnavailable}</small> : quote?.kind === 'error' ? <small style={errText}>{s.quoteError}</small> : !quote ? <small>{s.quoteChecking}</small> : quote.kind === 'shipping' ? <small>{s.shippingPending}</small> : <small>{quote.area?.name}: {fmt(quote.fee_cents)}</small>)}
      {co.formErr && <small style={errText}>{co.formErr}</small>}
    </div>
  );
}

function PayStep({ co, shop, s, lang, brand, fmt }) {
  const { customer, setCustomer, phoneLen, pay, offered, shipping, delivery, cashCents, cashBad, grand } = co;
  return (<>
    <div className={`ui-gap-4 ${css.box2}`}>
      <input className={`${orderCss.inputStyle}`} placeholder={s.name} autoComplete="name" maxLength={80} value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
      <div className="ui-flex ui-gap-3">
        <CountryPicker value={customer.iso || 'MX'} lang={lang} label={s.country} onChange={(iso) => setCustomer({ ...customer, iso })} />
        <input className={`${orderCss.inputStyle}`} style={{ flex: 1, minWidth: 0 }} placeholder={phoneLen ? s.phone10 : s.phone} autoComplete="tel-national" inputMode="numeric"
          maxLength={phoneLen || 12} value={customer.phone}
          onChange={(e) => setCustomer({ ...customer, phone: e.target.value.replace(/\D/g, '').slice(0, phoneLen || 12) })} />
      </div>
      {co.phoneBad && <small style={errText}>{s.phoneDigits.replace('{n}', phoneLen || '6–12')}</small>}
    </div>
    <div role="radiogroup" aria-label={s.payLabel} className={css.row2}>
      <div className={`ui-fw-bold ${css.box3}`}>{s.payLabel}</div>
      <div className="ui-flex ui-gap-3">
        {offered.map((m) => (
          <button key={m} type="button" role="radio" aria-checked={pay === m} onClick={() => co.setPayment(m)}
            className={`ui-r-md ui-stack ui-gap-1 ui-flex-1 ui-fw-bold ui-clickable ${css.stack}`} style={{ border: `1px solid ${brand}`, background: pay === m ? brand : 'white', color: pay === m ? 'white' : brand }}>
            <Icon icon={PAY_ICON[m]} width="20" />{s[`pay_${m}`]}
          </button>
        ))}
      </div>
    </div>
    {pay === 'transfer' && !shipping && <TransferDetails payments={shop?.payments} lang={lang} />}
    {pay === 'cash' && !shipping && (
      <div className={css.box4}>
        <label className={`ui-fw-bold ${css.label}`}>{s.cashPay}</label>
        <input className={`${orderCss.inputStyle}`} inputMode="decimal" placeholder="$" value={co.cash} aria-invalid={cashBad}
          onChange={(e) => co.setCash(e.target.value.replace(/[^0-9.]/g, ''))} />
        <div className={`ui-flex ui-wrap ui-gap-2 ${css.row4}`}>
          {co.cashChips.map((c, i) => (
            <button key={c} type="button" onClick={() => co.setCash(String(c / 100))}
              className={`ui-r-pill ui-fw-bold ui-clickable ${css.btn}`} style={{ border: `1px solid ${brand}`, background: cashCents === c ? brand : 'white', color: cashCents === c ? 'white' : brand }}>
              {i === 0 ? s.cashExact : fmt(c)}
            </button>
          ))}
        </div>
        {cashBad && <small style={{ ...errText, display: 'block', marginTop: 4 }}>{s.invalid_cash}</small>}
        {cashCents != null && !cashBad && <div className={`ui-fw-bold ${css.row4}`}>{s.cashChange}: {fmt(cashCents - grand)}</div>}
      </div>
    )}
    <p className={`ui-fs-sm ${css.text}`}>{shipping ? s.shippingPending : pay ? s.payNote[pay][delivery ? 1 : 0] : delivery ? s.payOnDelivery : s.payAtPickup}</p>
  </>);
}

// Why "Next" is disabled on the location step.
function LocationBlockedHint({ co, s }) {
  const { customer, quote } = co;
  const missing = [(customer.address || '').trim().length < 5 && s.invalid_address, customer.lat == null && s.pinRequired].filter(Boolean);
  const msg = missing.length ? missing.join(' ') : quote?.kind === 'unavailable' ? s.areaUnavailable : quote?.kind === 'error' ? s.quoteError : s.quoteChecking;
  const bad = missing.length || ['unavailable', 'error'].includes(quote?.kind);
  return <small role="status" className={css.small} style={{ color: bad ? '#c0392b' : '#888', fontWeight: bad ? 700 : 400 }}>{msg}</small>;
}

// The checkout wizard body: the mobile sheet and the desktop side cart render the same thing.
export default function CheckoutPanel({ co, cartApi, feeCents, shop, client, legal, lang, s, brand, fmt }) {
  const { steps, stepIdx, step, stepBlock, go, sending, formErr, slotStatus, slotHint, slotNow, delivery, shipping } = co;
  const empty = cartApi.cart.length === 0;
  const nextBtn = { flex: 1, background: brand, color: 'white', border: 'none', borderRadius: 'var(--r-md)', padding: 14, fontWeight: 800, cursor: 'pointer' };
  const backBtn = { flex: '0 0 auto', background: 'white', color: brand, border: `1px solid ${brand}`, borderRadius: 'var(--r-md)', padding: '14px 18px', fontWeight: 800, cursor: 'pointer' };
  const hint = { ...errText, display: 'block', marginBottom: 8 };
  return (
    <>
      <div className={`ui-row ui-gap-2 ${css.row5}`}>
        {steps.map((st, i) => (
          <button key={st} type="button" aria-label={s[`step_${st}`]} disabled={i > stepIdx} onClick={() => go(i)}
            className={`ui-r-pill ui-flex-1 ${css.row6} ${(i < stepIdx) ? css.rowOn : css.rowOff}`} style={{ background: i <= stepIdx ? brand : '#e5e5e5' }} />
        ))}
      </div>
      <small className={css.small2}>{s.stepOf.replace('{n}', stepIdx + 1).replace('{m}', steps.length)}</small>
      <h3 className={css.title}>{s[`step_${step}`]}</h3>
      <div key={step} className="tp-fade">
        {step === 'cart' && <CartStep co={co} cartApi={cartApi} feeCents={feeCents} s={s} brand={brand} fmt={fmt} />}
        {step === 'location' && <LocationStep co={co} shop={shop} s={s} lang={lang} fmt={fmt} />}
        {step === 'time' && (
          <div className={`ui-gap-4 ${css.box2}`}>
            <SlotPicker delivery={delivery} label={delivery ? s.deliveryAt : s.pickupAt} value={co.pickup} onChange={co.setPickup} date={co.slotDateIntent} onDateChange={co.setSlotDate} shop={shop} cap={co.slotCap} lang={lang} s={s} />
          </div>
        )}
        {step === 'pay' && <PayStep co={co} shop={shop} s={s} lang={lang} brand={brand} fmt={fmt} />}
      </div>

      {delivery && (
        <div className={`ui-flex ui-spread ${css.row2}`}><span>{s.deliveryFee}</span><span>{shipping ? s.pendingPrice : co.quote?.kind === 'delivery' ? fmt(co.quotedFee) : '—'}</span></div>
      )}
      <div className={`ui-flex ui-spread ui-fs-lg ui-fw-heavy ${css.row7}`}><span>{shipping ? s.subtotal : s.total}</span><span>{fmt(co.grand)}</span></div>
      {step === 'location' && stepBlock && <LocationBlockedHint co={co} s={s} />}
      {step === 'time' && slotStatus !== 'valid' && <small style={hint}>{slotHint(slotStatus, slotNow)}</small>}
      {step === 'time' && formErr && <small style={hint}>{formErr}</small>}
      {step === 'pay' && slotStatus !== 'valid' && <small style={hint}>{slotHint(slotStatus, slotNow)}</small>}
      {step === 'pay' && formErr && <p style={{ ...errText, fontWeight: 600 }}>{formErr}</p>}
      <div className="ui-flex ui-gap-3">
        {stepIdx > 0 && <button type="button" disabled={sending} onClick={() => go(stepIdx - 1)} style={backBtn}>{s.back}</button>}
        {step !== 'pay' ? (
          <button type="button" disabled={stepBlock} onClick={() => go(stepIdx + 1)} style={{ ...nextBtn, opacity: stepBlock ? 0.6 : 1 }}>{s.next}</button>
        ) : (
          <button type="button" disabled={sending || empty || stepBlock} onClick={() => co.submit(Date.now())} style={{ ...nextBtn, opacity: sending || empty || stepBlock ? 0.6 : 1 }}>
            {sending ? <><Spinner /> {s.sending}</> : s.send}
          </button>
        )}
      </div>
      {step === 'pay' && legal?.privacy && legal?.terms && (
        <p className={`ui-fs-sm ${css.text3}`}>
          {s.legalA}<LegalLinks client={client} lang={lang} only="privacy" />{s.legalB}<LegalLinks client={client} lang={lang} only="terms" />.
        </p>
      )}
      {step === 'cart' && <button type="button" onClick={co.forget} className={`ui-clickable ${css.btn2}`}>{s.forget}</button>}
    </>
  );
}
