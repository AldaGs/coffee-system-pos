import { Icon } from '@iconify/react';
import { formatForDisplay } from '../../../utils/moneyUtils';
import { itemsRefundCents, lineRefundableQty, lineUnitCents, restockCandidates } from './refundMath';
import s from './OrderModals.module.css';

export function RefundModal({ refund, t }) {
  const { refundModal, closeRefund, refundMode, setRefundMode, refundAmount, setRefundAmount, refundItems, setRefundItems, tipRefundMode, setTipRefundMode, restockItems, setRestockItems, handleProcessRefund } = refund;
  return (
    <div className={`modal-overlay ${s.boxRefundTitle}`}>
      <div className={`modal-content fade-in ${s.boxRefundTitle2}`}>
        <h2 className={`ui-row ui-gap-4 ui-text-main ${s.refundTitle}`}>
          <Icon icon="lucide:rotate-ccw" className={s.Icon} />
          {t('orders.refundTitle')}
        </h2>

        <div className={s.boxRefundType}>
          <label className={`ui-text-muted ui-fw-bold ${s.refundType}`}>{t('orders.refundType')}</label>
          <div className="ui-flex ui-gap-4">
            <button
              onClick={() => setRefundMode('all')}
              className={`ui-r-md ui-flex-1 ui-fw-bold ui-clickable ${s.refundAll} ${(refundMode === 'all') ? s.refundAllOn : s.refundAllOff} ${(refundMode === 'all') ? s.refundAllOn2 : s.refundAllOff2}`}
            >
              {t('orders.refundAll')}
            </button>
            <button
              onClick={() => setRefundMode('custom')}
              className={`ui-r-md ui-flex-1 ui-fw-bold ui-clickable ${s.refundAll} ${(refundMode === 'custom') ? s.refundAllOn : s.refundAllOff} ${(refundMode === 'custom') ? s.refundAllOn2 : s.refundAllOff2}`}
            >
              {t('orders.refundCustom')}
            </button>
            {Array.isArray(refundModal.order.items) && refundModal.order.items.length > 0 && (
              <button
                onClick={() => setRefundMode('items')}
                className={`ui-r-md ui-flex-1 ui-fw-bold ui-clickable ${s.refundAll} ${(refundMode === 'items') ? s.refundAllOn : s.refundAllOff} ${(refundMode === 'items') ? s.refundAllOn2 : s.refundAllOff2}`}
              >
                {t('orders.refundByItem')}
              </button>
            )}
          </div>
        </div>

        <div className={s.boxRefundTotal}>
          <label className={`ui-text-muted ui-fw-bold ${s.refundType}`}>{t('orders.refundTotal')}</label>
          {refundMode === 'all' ? (
            <div className={`ui-text-main ui-fs-3xl ui-fw-heavy ${s.box}`}>
              {formatForDisplay(Number(refundModal.order.total_amount) - Number(refundModal.order.refund_amount || 0))}
            </div>
          ) : refundMode === 'items' ? (
            <div>
              <div className={`ui-stack ui-gap-3 ${s.stack}`}>
                {(refundModal.order.items || []).map((line, idx) => {
                  const maxQty = lineRefundableQty(refundModal.order, idx, line);
                  const sel = Number(refundItems[idx]) || 0;
                  const disabled = maxQty <= 0;
                  const setQty = (q) => setRefundItems({ ...refundItems, [idx]: Math.max(0, Math.min(maxQty, q)) });
                  return (
                    <div key={idx} className={`ui-r-md ui-border ui-row ui-gap-4 ${s.row} ${(disabled) ? s.rowOn : s.rowOff}`}>
                      <div className="ui-grow">
                        <div className={`ui-text-main ui-fw-bold ${s.box2}`}>{line.emoji ? `${line.emoji} ` : ''}{line.name}</div>
                        <div className="ui-text-muted ui-fs-xs">
                          {formatForDisplay(lineUnitCents(line))} · {disabled ? t('orders.refundedAll') : `${maxQty} ${t('orders.refundAvailable')}`}
                        </div>
                      </div>
                      <div className="ui-row ui-gap-3">
                        <button disabled={disabled || sel <= 0} onClick={() => setQty(sel - 1)} className={`ui-r-sm ui-border ui-text-main ui-fw-bold ui-clickable ${s.btn}`}>−</button>
                        <span className={`ui-text-main ui-fw-bold ${s.text}`}>{sel}</span>
                        <button disabled={disabled || sel >= maxQty} onClick={() => setQty(sel + 1)} className={`ui-r-sm ui-border ui-text-main ui-fw-bold ui-clickable ${s.btn}`}>+</button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className={`ui-text-main ui-fs-lg ui-fw-heavy ${s.box3}`}>
                {formatForDisplay(itemsRefundCents(refundModal.order, refundItems))}
              </div>
            </div>
          ) : (
            <div className={s.box4}>
              <span className={`ui-text-muted ui-fs-lg ui-fw-bold ${s.text2}`}>$</span>
              <input
                type="number"
                step="0.01"
                autoFocus
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder="0.00"
                className={`ui-r-md ui-text-main ui-fs-xl ui-fw-bold ${s.input}`}
              />
            </div>
          )}
        </div>

        {/* --- BACK INTO STOCK? --- */}
        {/* A refunded latte's milk and shot are gone; a refunded bottle of
            water goes back on the shelf. Only the operator knows which, so
            every inventory-backed line is listed with a suggested default
            and nothing moves unless it is ticked. Custom-amount refunds
            carry no line information and so never appear here. */}
        {restockCandidates(refundModal.order, refundMode, refundItems).length > 0 && (
          <div className={s.boxRefundType}>
            <label className={`ui-text-muted ui-fw-bold ${s.restockLabel}`}>
              {t('orders.restockLabel')}
            </label>
            <div className={`ui-stack ui-gap-3 ${s.stack2}`}>
              {restockCandidates(refundModal.order, refundMode, refundItems).map(({ line, idx, qty }) => {
                const checked = !!restockItems[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => setRestockItems({ ...restockItems, [idx]: !checked })}
                    className={`ui-r-md ui-row ui-gap-4 ui-clickable ${s.row2} ${(checked) ? s.rowOn2 : s.rowOff2} ${(checked) ? s.refundAllOn2 : s.refundAllOff2}`}
                  >
                    <Icon
                      icon={checked ? 'lucide:check-square' : 'lucide:square'}
                      className={s.Icon2} style={{ color: checked ? 'var(--brand-color)' : 'var(--text-muted)' }}
                    />
                    <div className="ui-grow">
                      <div className={`ui-text-main ui-fw-bold ${s.box2}`}>
                        {line.emoji ? `${line.emoji} ` : ''}{line.name} × {qty}
                      </div>
                      <div className="ui-text-muted ui-fs-xs">
                        {line.inventoryMode === 'recipe' ? t('orders.restockHintRecipe') : t('orders.restockHintStandard')}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className={`ui-text-muted ui-fs-xs ${s.restockHelp}`}>{t('orders.restockHelp')}</p>
          </div>
        )}

        {((Number(refundModal.order.tip_amount) || 0) - (Number(refundModal.order.tip_refunded) || 0)) > 0 && (
          <div className={s.boxRefundType}>
            <label className={`ui-text-muted ui-fw-bold ${s.restockLabel}`}>
              {t('orders.tipRefundLabel')}
              <span className={`ui-text-main ui-fw-bold ${s.text3}`}>
                {formatForDisplay((Number(refundModal.order.tip_amount) || 0) - (Number(refundModal.order.tip_refunded) || 0))}
              </span>
            </label>
            <div className="ui-flex ui-wrap ui-gap-3">
              {[
                { key: 'none', label: t('orders.tipKeep') },
                { key: 'proportional', label: t('orders.tipProportional') },
                { key: 'full', label: t('orders.tipFull') }
              ].map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setTipRefundMode(opt.key)}
                  className={`ui-r-md ui-flex-1 ui-fs-sm ui-fw-bold ui-clickable ${s.row3} ${(tipRefundMode === opt.key) ? s.refundAllOn : s.refundAllOff} ${(tipRefundMode === opt.key) ? s.refundAllOn2 : s.refundAllOff2}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className={`ui-text-muted ui-fs-xs ${s.restockHelp}`}>{t('orders.tipRefundHelp')}</p>
          </div>
        )}

        <div className="modal-actions">
          <button onClick={closeRefund} className="btn-cancel ui-flex-1">{t('common.cancel')}</button>
          <button onClick={handleProcessRefund} className={`btn-confirm ${s.btnConfirmRefund}`}>{t('orders.btnConfirmRefund')}</button>
        </div>
      </div>
    </div>
  );
}

export function CfdiFolioModal({ actions, t }) {
  const { cfdiFolio, setCfdiFolio, closeCfdi, handleProcessCfdi } = actions;
  return (
    <div className="modal-overlay">
      <div className={`modal-content ${s.boxCancel}`}>
        <h2 className={`ui-fs-xl ${s.title}`}>Emitir Factura</h2>
        <p className={`ui-text-muted ui-fs-sm ${s.text4}`}>
          Ingresa el folio del CFDI generado en el portal del SAT para enviarlo al cliente y marcar el ticket como facturado.
        </p>

        <div className={s.text4}>
          <label className={`ui-text-main ui-fw-bold ${s.restockLabel}`}>Folio Fiscal / ID de CFDI</label>
          <input
            type="text"
            autoFocus
            value={cfdiFolio}
            onChange={(e) => setCfdiFolio(e.target.value)}
            placeholder="Ej. AAA123..."
            className={`ui-r-md ui-text-main ui-fs-lg ${s.input2}`}
          />
        </div>

        <div className="modal-actions">
          <button onClick={closeCfdi} className="btn-cancel ui-flex-1">{t('common.cancel')}</button>
          <button onClick={handleProcessCfdi} className={`btn-confirm ui-flex-1 ${(cfdiFolio.trim()) ? s.rowOn3 : s.rowOff3}`} disabled={!cfdiFolio.trim()}>Guardar</button>
        </div>
      </div>
    </div>
  );
}
