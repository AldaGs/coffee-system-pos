import { useEffect, useState } from 'react';
import { MoneyCounter } from '../ui/arc';
import { usePos } from '../../utils/PosContext';
import { useTranslation } from '../../hooks/useTranslation';
import { toCents, formatForDisplay, normalizeMenuPrice } from '../../utils/moneyUtils';
import css from './CheckoutModal.module.css';

function CheckoutModal({ 
  isCheckoutModalOpen, splitPayments, splitMode, setSplitMode, 
  nWays, setNWays, customVal, setCustomVal, paidProductIds, 
  handlePartialPayment, handleSavePartialPayments, 
  handleVoidPartialPayments, handleCancelCheckout,
  tipAmount, setTipAmount, tipPercentage, setTipPercentage
}) {
  const { t } = useTranslation();
  const { cartTotal, cartSubtotal, autoDiscountAmount, autoDiscountCart, autoDiscountByItemUid, manualDiscountAmount, activeTicket, showAlert } = usePos();


  // Cash tender step: ask how much the customer handed over, show change / shortfall.
  const [pendingCash, setPendingCash] = useState(null); // { amount, productIds, after }
  const [tendered, setTendered] = useState('');
  useEffect(() => { if (!isCheckoutModalOpen) { setPendingCash(null); setTendered(''); } }, [isCheckoutModalOpen]);

  useEffect(() => {
    if (isCheckoutModalOpen) {
      if (tipAmount === 0 && cartTotal > 0 && tipPercentage > 0) {
        setTipAmount(Math.round(cartTotal * (tipPercentage / 100)));
      }
    }
  }, [isCheckoutModalOpen, cartTotal, tipPercentage, tipAmount, setTipAmount]);

  if (!isCheckoutModalOpen) return null;

  const totalDue = cartTotal + (tipAmount || 0);
  const totalPaid = splitPayments.reduce((s, p) => s + p.amount, 0);
  const remaining = Math.max(0, totalDue - totalPaid);

  const payCash = (amount, productIds, after) => {
    if (!(amount > 0)) return;
    setTendered('');
    setPendingCash({ amount, productIds, after });
  };
  const confirmCash = () => {
    const { amount, productIds, after } = pendingCash;
    if (productIds === undefined) handlePartialPayment(amount, 'Cash');
    else handlePartialPayment(amount, 'Cash', productIds);
    if (after) after();
    setPendingCash(null);
    setTendered('');
  };

  if (pendingCash) {
    const due = pendingCash.amount;
    const received = toCents(tendered) || 0;
    const diff = received - due;
    const hasInput = tendered.trim() !== '';
    // Quick-pick: exact amount plus the next common bills that cover it (MXN).
    const bills = [2000, 5000, 10000, 20000, 50000, 100000];
    const quick = [due, ...bills.filter(b => b > due).slice(0, 3)];
    return (
      <div className="ui-overlay">
        <div className={`ui-modal ${css.modalCashTitle}`}>
          <h2 className={`ui-text-main ${css.cashTitle}`}>{t('check.cashTitle')}</h2>
          <div className={`ui-inset ${css.insetCashToCharge}`}>
            <span className="ui-eyebrow">{t('check.cashToCharge')}</span>
            <p className={`ui-text-brand ui-fs-2xl ui-fw-bold ${css.text}`}>{formatForDisplay(due)}</p>
          </div>
          <label className={`ui-text-muted ${css.cashReceived}`}>{t('check.cashReceived')}</label>
          <input autoFocus type="text" inputMode="decimal" placeholder="0.00" value={tendered}
            onChange={(e) => setTendered(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && hasInput && diff >= 0) confirmCash(); }}
            className={`ui-input ui-input--lg ui-fs-xl ${css.cashTitle}`} />
          <div className={`ui-gap-3 ${css.box}`}>
            {quick.map((c, i) => (
              <button key={c} onClick={() => setTendered((c / 100).toFixed(2))} className={`ui-btn ui-fs-md ${css.btn}`}>
                {i === 0 ? t('check.cashExact') : formatForDisplay(c)}
              </button>
            ))}
          </div>
          {hasInput && (
            <div className={`ui-note ${diff < 0 ? 'tone-danger' : 'tone-success'} ${css.note}`}>
              <span className="ui-eyebrow">
                {diff < 0 ? t('check.cashMissing') : t('check.cashChange')}
              </span>
              <p className={`ui-fs-3xl ui-fw-bold ${css.text}`}>{formatForDisplay(Math.abs(diff))}</p>
            </div>
          )}
          <div className="ui-flex ui-gap-4">
            <button onClick={confirmCash} disabled={hasInput && diff < 0} className={`ui-btn ui-btn--lg ui-btn--solid tone-success ${css.cashConfirm}`}>{t('check.cashConfirm')}</button>
            <button onClick={() => { setPendingCash(null); setTendered(''); }} className="ui-btn ui-btn--lg ui-btn--outline tone-danger ui-flex-1">{t('check.cashBack')}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ui-overlay">
      <div className={`ui-modal ${css.modalTitle}`}>
        <h2 className={`ui-text-main ${css.cashTitle}`}>{t('check.title')}</h2>
        
        <div className={`ui-inset ui-flex ui-gap-6 ${css.insetTotalDue}`}>
          <div>
            <span className="ui-eyebrow">{t('check.totalDue')}</span>
            <p className={`ui-text-brand ui-fs-lg ui-fw-bold ${css.text2}`}><MoneyCounter cents={totalDue} /></p>
          </div>
          <div className={`ui-sep-l ${css.boxPaid}`}>
            <span className="ui-eyebrow">{t('check.paid')}</span>
            <p className={`ui-fs-lg ui-fw-bold ${css.text3}`}>{formatForDisplay(totalPaid)}</p>
          </div>
          <div className={`ui-sep-l ${css.boxPaid}`}>
            <span className="ui-eyebrow">{t('check.remaining')}</span>
            <p className={`ui-fs-lg ui-fw-bold ${css.text4}`}><MoneyCounter cents={remaining} /></p>
          </div>
        </div>

        {/* Tip Input Section */}
        <div className={`ui-center ui-gap-4 ${css.centerTipLabel}`}>
          <label className="ui-text-main ui-fs-md ui-fw-bold">{t('check.tipLabel')}</label>
          <div className={`ui-inset ui-inset--bordered ui-row ${css.inset}`}>
            <input 
              type="number" 
              min="0" 
              step="1" 
              value={tipPercentage === '' ? '' : tipPercentage} 
              onChange={(e) => {
                const val = e.target.value;
                if (val === '') {
                  setTipPercentage('');
                  setTipAmount(0);
                } else {
                  const num = parseFloat(val);
                  setTipPercentage(num);
                  setTipAmount(Math.round(cartTotal * (num / 100)));
                }
              }} 
              className={`ui-text-main ui-fs-lg ui-fw-bold ${css.input}`} 
            />
            <span className={`ui-text-muted ui-fs-lg ${css.text5}`}>%</span>
            <span className={`ui-sep-l ui-text-muted ui-fs-md ${css.text6}`}>
              ( {formatForDisplay(tipAmount || 0)} )
            </span>
          </div>
        </div>

        <div className={`ui-flex ui-wrap ui-gap-3 ${css.row}`}>
          {['full', 'even', 'product', 'custom'].map(mode => (
            <button 
              key={mode} 
              onClick={() => setSplitMode(mode)} 
              className={`ui-btn${splitMode === mode ? ' ui-btn--solid' : ''} ui-fs-md ${css.btn2}`}

            >
              {mode === 'full' ? t('check.modeRemaining') : mode === 'even' ? t('check.modeEven') : mode === 'product' ? t('check.modeProduct') : t('check.modeCustom')}
            </button>
          ))}
        </div>

        <div className={css.boxCash}>
          {splitMode === 'full' && (
            <div className="ui-stack ui-gap-4">
              <button onClick={() => payCash(remaining)} className="ui-btn ui-btn--xl ui-btn--solid tone-success">{t('check.cash')}</button>
              <button onClick={() => handlePartialPayment(remaining, 'Card')} className="ui-btn ui-btn--xl ui-btn--solid tone-info">{t('check.card')}</button>
              <button onClick={() => handlePartialPayment(remaining, 'Transfer')} className="ui-btn ui-btn--xl ui-btn--solid tone-purple">{t('check.transfer')}</button>
            </div>
          )}

          {splitMode === 'even' && (
            <div className={`ui-inset ui-inset--bordered ${css.insetEvenSubtitle}`}>
              <p className={`ui-text-muted ${css.evenSubtitle}`}>{t('check.evenSubtitle')}</p>
              <div className={`ui-center ui-gap-5 ${css.centerTipLabel}`}>
                <span className="ui-text-main ui-fs-lg ui-fw-bold">{t('check.people')}</span>
                <button onClick={() => setNWays(Math.max(1, nWays - 1))} className={`ui-btn ui-btn--outline ui-fs-lg ${css.btn3}`}>-</button>
                <span className="ui-text-main ui-fs-2xl ui-fw-bold">{nWays}</span>
                <button onClick={() => setNWays(Math.min(20, nWays + 1))} className={`ui-btn ui-btn--outline ui-fs-lg ${css.btn3}`}>+</button>
              </div>
              <div className={css.boxPerPerson}>
                <span className="ui-text-brand ui-fs-3xl ui-fw-bold"><MoneyCounter cents={Math.floor(remaining / nWays)} /></span>
                <span className={`ui-text-muted ${css.perPerson}`}>{t('check.perPerson')}</span>
              </div>
              <div className="ui-flex ui-wrap ui-gap-4">
                <button onClick={() => payCash(Math.floor(remaining / nWays), null, () => setNWays(Math.max(1, nWays - 1)))} className={`ui-btn ui-btn--solid tone-success ui-fs-md ${css.cash}`}>{t('check.cash')}</button>
                <button onClick={() => { handlePartialPayment(Math.floor(remaining / nWays), 'Card', null); setNWays(Math.max(1, nWays - 1)); }} className={`ui-btn ui-btn--solid tone-info ui-fs-md ${css.cash}`}>{t('check.card')}</button>
                <button onClick={() => { handlePartialPayment(Math.floor(remaining / nWays), 'Transfer', null); setNWays(Math.max(1, nWays - 1)); }} className={`ui-btn ui-btn--solid tone-purple ui-fs-md ${css.cash}`}>{t('check.transfer')}</button>
              </div>
            </div>
          )}

          {splitMode === 'product' && (() => {
            const autoCart = autoDiscountCart || 0;
            const autoByUid = autoDiscountByItemUid || {};
            const manualAmt = manualDiscountAmount || 0;
            const totalDiscounts = (autoDiscountAmount || 0) + manualAmt;
            const hasDiscount = totalDiscounts > 0 && cartSubtotal > 0;
            const tipPct = Number(tipPercentage) || 0;

            // Step 1: gross + auto allocation (item-rule = specific, cart-rule = proportional by gross).
            const stage1 = activeTicket.items.map(item => {
              let unitCost = normalizeMenuPrice(item.basePrice);
              if (item.selectedModifiers) {
                unitCost += Object.values(item.selectedModifiers)
                  .reduce((s, m) => s + normalizeMenuPrice(m.price || 0), 0);
              }
              const itemGross = unitCost * (item.qty || 1);
              const itemAutoItem = autoByUid[item.uniqueId] || 0;
              const itemAutoCart = (autoCart > 0 && cartSubtotal > 0)
                ? Math.round(itemGross * autoCart / cartSubtotal)
                : 0;
              const itemAuto = Math.min(itemGross, itemAutoItem + itemAutoCart);
              const itemAfterAuto = itemGross - itemAuto;
              return { item, itemGross, itemAuto, itemAfterAuto };
            });

            // Step 2: manual discount distributed proportionally over (gross − auto),
            // mirroring Register.jsx's subtotalAfterAuto base.
            const sumAfterAuto = stage1.reduce((s, r) => s + r.itemAfterAuto, 0);
            const rows = stage1.map(r => {
              const itemManual = (manualAmt > 0 && sumAfterAuto > 0)
                ? Math.round(r.itemAfterAuto * manualAmt / sumAfterAuto)
                : 0;
              const itemDiscount = r.itemAuto + itemManual;
              const itemNet = Math.max(0, r.itemGross - itemDiscount);
              return { item: r.item, itemGross: r.itemGross, itemDiscount, itemNet };
            });

            // Reconcile penny-rounding residual onto the last unpaid line so
            // Σ unpaid itemNet + Σ paid itemNet === cartTotal exactly.
            if (hasDiscount) {
              const sumNet = rows.reduce((s, r) => s + r.itemNet, 0);
              const residual = cartTotal - sumNet;
              if (residual !== 0) {
                for (let i = rows.length - 1; i >= 0; i--) {
                  if (!paidProductIds.includes(rows[i].item.uniqueId)) {
                    rows[i].itemNet = Math.max(0, rows[i].itemNet + residual);
                    break;
                  }
                }
              }
            }

            return (
              <div>
                <p className={`ui-text-muted ${css.insetCashToCharge}`}>{t('check.prodSubtitle')}</p>
                <div className={`ui-stack ui-gap-4 ${css.stackTipSuffix}`}>
                  {rows.map(({ item, itemGross, itemDiscount, itemNet }) => {
                    const isPaid = paidProductIds.includes(item.uniqueId);
                    const itemTip = Math.round(itemNet * tipPct / 100);
                    const finalItemTotal = itemNet + itemTip;

                    return (
                      <div key={item.uniqueId} className={`ui-inset ui-inset--bordered ui-row ui-spread ui-wrap ui-gap-4 ${css.productRow}`} data-paid={isPaid || undefined}>
                        <div className={css.boxTipSuffix}>
                          <div className="ui-text-main ui-fs-lg ui-fw-bold">{item.name}</div>
                          {itemDiscount > 0 && (
                            <div className="ui-text-muted ui-fs-sm">
                              <span className={css.text7}>{formatForDisplay(itemGross)}</span>
                              <span className={css.text8}>−{formatForDisplay(itemDiscount)}</span>
                            </div>
                          )}
                          <div className="ui-text-brand">{formatForDisplay(finalItemTotal)} {itemTip > 0 && <span className="ui-text-muted ui-fs-sm">(+{formatForDisplay(itemTip)} {t('check.tipSuffix')})</span>}</div>
                        </div>
                        {isPaid ? (
                          <span>{t('check.prodPaid')}</span>
                        ) : (
                          <div className={`ui-flex ui-wrap ui-gap-2 ${css.rowCash}`}>
                            <button onClick={() => payCash(finalItemTotal, [item.uniqueId])} className={`ui-btn ui-btn--solid tone-success ${css.cash2}`}>{t('check.cash')}</button>
                            <button onClick={() => handlePartialPayment(finalItemTotal, 'Card', [item.uniqueId])} className={`ui-btn ui-btn--solid tone-info ${css.cash2}`}>{t('check.card')}</button>
                            <button onClick={() => handlePartialPayment(finalItemTotal, 'Transfer', [item.uniqueId])} className={`ui-btn ui-btn--solid tone-purple ${css.cash2}`}>{t('check.transfer')}</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {splitMode === 'custom' && (
            <div>
              <div className={`ui-flex ui-gap-4 ${css.centerTipLabel}`}>
                <div className={css.cashConfirm}>
                  <label className={`ui-text-muted ${css.customSubtitle}`}>{t('check.customSubtitle')}</label>
                  <input type="text" placeholder="0.00" value={customVal} onChange={(e) => setCustomVal(e.target.value)} className="ui-input ui-input--lg" />
                </div>
                <div className={`ui-stack ui-gap-3 ui-flex-1 ${css.stackCash}`}>
                  <button onClick={() => { const amt = toCents(customVal); if (amt > 0 && amt <= remaining) payCash(amt, undefined, () => setCustomVal('')); else showAlert(t('common.error'), t('check.alertInvalid')); }} className={`ui-btn ui-btn--solid tone-success ${css.cash3}`}>{t('check.cash')}</button>
                  <button onClick={() => { const amt = toCents(customVal); if (amt > 0 && amt <= remaining) { handlePartialPayment(amt, 'Card'); setCustomVal(''); } else showAlert(t('common.error'), t('check.alertInvalid')); }} className={`ui-btn ui-btn--solid tone-info ${css.cash3}`}>{t('check.card')}</button>
                  <button onClick={() => { const amt = toCents(customVal); if (amt > 0 && amt <= remaining) { handlePartialPayment(amt, 'Transfer'); setCustomVal(''); } else showAlert(t('common.error'), t('check.alertInvalid')); }} className={`ui-btn ui-btn--solid tone-purple ${css.cash3}`}>{t('check.transfer')}</button>
                </div>
              </div>
              {splitPayments.length > 0 && (
                <div className={`ui-sep-t ${css.boxPaymentLog}`}>
                  <h4 className={`ui-text-main ${css.paymentLog}`}>{t('check.paymentLog')}</h4>
                  {splitPayments.map((p, i) => (
                    <div key={i} className={`ui-sep-b ui-sep--dashed ui-flex ui-spread ui-text-muted ${css.row2}`}>
                      <span>✅ {p.method}</span>
                      <span>{formatForDisplay(p.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {splitPayments.length > 0 ? (
          <div className={`ui-flex ui-gap-4 ${css.rowBtnSave}`}>
            <button onClick={handleSavePartialPayments} className={`ui-btn ui-btn--lg ui-btn--solid tone-success ${css.cashConfirm}`}>{t('check.btnSave')}</button>
            <button onClick={handleVoidPartialPayments} className="ui-btn ui-btn--lg ui-btn--outline tone-danger ui-flex-1">{t('check.btnVoid')}</button>
          </div>
        ) : (
          <button onClick={handleCancelCheckout} className={`ui-btn ui-btn--lg ui-btn--block ui-btn--outline tone-danger ${css.rowBtnSave}`}>{t('check.btnClose')}</button>
        )}
      </div>
    </div>
  );
}

export default CheckoutModal;