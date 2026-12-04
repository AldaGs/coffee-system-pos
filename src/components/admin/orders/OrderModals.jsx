import { Icon } from '@iconify/react';
import { formatForDisplay } from '../../../utils/moneyUtils';
import { itemsRefundCents, lineRefundableQty, lineUnitCents, restockCandidates } from './refundMath';

export function RefundModal({ refund, t }) {
  const { refundModal, closeRefund, refundMode, setRefundMode, refundAmount, setRefundAmount, refundItems, setRefundItems, tipRefundMode, setTipRefundMode, restockItems, setRestockItems, handleProcessRefund } = refund;
  return (
    <div className="modal-overlay" style={{ zIndex: 'var(--z-overlay-raised)' }}>
      <div className="modal-content fade-in" style={{ maxWidth: '450px', background: 'var(--bg-surface)' }}>
        <h2 className="ui-row ui-gap-4 ui-text-main" style={{ marginTop: 0, marginBottom: '24px' }}>
          <Icon icon="lucide:rotate-ccw" style={{ color: 'var(--brand-color)' }} />
          {t('orders.refundTitle')}
        </h2>

        <div style={{ marginBottom: '24px' }}>
          <label className="ui-text-muted ui-fw-bold" style={{ display: 'block', marginBottom: '12px' }}>{t('orders.refundType')}</label>
          <div className="ui-flex ui-gap-4">
            <button
              onClick={() => setRefundMode('all')}
              className="ui-r-md ui-flex-1 ui-fw-bold ui-clickable" style={{
                padding: '16px',
                border: `1px solid ${refundMode === 'all' ? 'var(--brand-color)' : 'var(--border)'}`,
                background: refundMode === 'all' ? 'rgba(52, 152, 219, 0.05)' : 'transparent',
                color: refundMode === 'all' ? 'var(--brand-color)' : 'var(--text-muted)'
              }}
            >
              {t('orders.refundAll')}
            </button>
            <button
              onClick={() => setRefundMode('custom')}
              className="ui-r-md ui-flex-1 ui-fw-bold ui-clickable" style={{
                padding: '16px',
                border: `1px solid ${refundMode === 'custom' ? 'var(--brand-color)' : 'var(--border)'}`,
                background: refundMode === 'custom' ? 'rgba(52, 152, 219, 0.05)' : 'transparent',
                color: refundMode === 'custom' ? 'var(--brand-color)' : 'var(--text-muted)'
              }}
            >
              {t('orders.refundCustom')}
            </button>
            {Array.isArray(refundModal.order.items) && refundModal.order.items.length > 0 && (
              <button
                onClick={() => setRefundMode('items')}
                className="ui-r-md ui-flex-1 ui-fw-bold ui-clickable" style={{
                  padding: '16px',
                  border: `1px solid ${refundMode === 'items' ? 'var(--brand-color)' : 'var(--border)'}`,
                  background: refundMode === 'items' ? 'rgba(52, 152, 219, 0.05)' : 'transparent',
                  color: refundMode === 'items' ? 'var(--brand-color)' : 'var(--text-muted)'
                }}
              >
                {t('orders.refundByItem')}
              </button>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <label className="ui-text-muted ui-fw-bold" style={{ display: 'block', marginBottom: '12px' }}>{t('orders.refundTotal')}</label>
          {refundMode === 'all' ? (
            <div className="ui-text-main ui-fs-3xl ui-fw-heavy" style={{ textAlign: 'center', padding: '10px 0' }}>
              {formatForDisplay(Number(refundModal.order.total_amount) - Number(refundModal.order.refund_amount || 0))}
            </div>
          ) : refundMode === 'items' ? (
            <div>
              <div className="ui-stack ui-gap-3" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {(refundModal.order.items || []).map((line, idx) => {
                  const maxQty = lineRefundableQty(refundModal.order, idx, line);
                  const sel = Number(refundItems[idx]) || 0;
                  const disabled = maxQty <= 0;
                  const setQty = (q) => setRefundItems({ ...refundItems, [idx]: Math.max(0, Math.min(maxQty, q)) });
                  return (
                    <div key={idx} className="ui-r-md ui-border ui-row ui-gap-4" style={{ padding: '10px 12px', background: disabled ? 'transparent' : 'var(--bg-main)', opacity: disabled ? 0.5 : 1 }}>
                      <div className="ui-grow">
                        <div className="ui-text-main ui-fw-bold" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{line.emoji ? `${line.emoji} ` : ''}{line.name}</div>
                        <div className="ui-text-muted ui-fs-xs">
                          {formatForDisplay(lineUnitCents(line))} · {disabled ? t('orders.refundedAll') : `${maxQty} ${t('orders.refundAvailable')}`}
                        </div>
                      </div>
                      <div className="ui-row ui-gap-3">
                        <button disabled={disabled || sel <= 0} onClick={() => setQty(sel - 1)} className="ui-r-sm ui-border ui-text-main ui-fw-bold ui-clickable" style={{ width: 32, height: 32, background: 'var(--bg-surface)' }}>−</button>
                        <span className="ui-text-main ui-fw-bold" style={{ minWidth: 20, textAlign: 'center' }}>{sel}</span>
                        <button disabled={disabled || sel >= maxQty} onClick={() => setQty(sel + 1)} className="ui-r-sm ui-border ui-text-main ui-fw-bold ui-clickable" style={{ width: 32, height: 32, background: 'var(--bg-surface)' }}>+</button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="ui-text-main ui-fs-lg ui-fw-heavy" style={{ textAlign: 'right', marginTop: '12px' }}>
                {formatForDisplay(itemsRefundCents(refundModal.order, refundItems))}
              </div>
            </div>
          ) : (
            <div style={{ position: 'relative' }}>
              <span className="ui-text-muted ui-fs-lg ui-fw-bold" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }}>$</span>
              <input
                type="number"
                step="0.01"
                autoFocus
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder="0.00"
                className="ui-r-md ui-text-main ui-fs-xl ui-fw-bold" style={{
                  width: '100%',
                  padding: '16px 16px 16px 32px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-main)',
                  outline: 'none'
                }}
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
          <div style={{ marginBottom: '24px' }}>
            <label className="ui-text-muted ui-fw-bold" style={{ display: 'block', marginBottom: '8px' }}>
              {t('orders.restockLabel')}
            </label>
            <div className="ui-stack ui-gap-3" style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {restockCandidates(refundModal.order, refundMode, refundItems).map(({ line, idx, qty }) => {
                const checked = !!restockItems[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => setRestockItems({ ...restockItems, [idx]: !checked })}
                    className="ui-r-md ui-row ui-gap-4 ui-clickable" style={{
                      width: '100%',
                      padding: '10px 12px',
                      textAlign: 'left',
                      border: `1px solid ${checked ? 'var(--brand-color)' : 'var(--border)'}`,
                      background: checked ? 'rgba(52, 152, 219, 0.05)' : 'transparent'
                    }}
                  >
                    <Icon
                      icon={checked ? 'lucide:check-square' : 'lucide:square'}
                      style={{ fontSize: '1.2rem', color: checked ? 'var(--brand-color)' : 'var(--text-muted)', flexShrink: 0 }}
                    />
                    <div className="ui-grow">
                      <div className="ui-text-main ui-fw-bold" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
            <p className="ui-text-muted ui-fs-xs" style={{ margin: '8px 0 0 0' }}>{t('orders.restockHelp')}</p>
          </div>
        )}

        {((Number(refundModal.order.tip_amount) || 0) - (Number(refundModal.order.tip_refunded) || 0)) > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <label className="ui-text-muted ui-fw-bold" style={{ display: 'block', marginBottom: '8px' }}>
              {t('orders.tipRefundLabel')}
              <span className="ui-text-main ui-fw-bold" style={{ marginLeft: 8 }}>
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
                  className="ui-r-md ui-flex-1 ui-fs-sm ui-fw-bold ui-clickable" style={{
                    minWidth: 100,
                    padding: '12px',
                    border: `1px solid ${tipRefundMode === opt.key ? 'var(--brand-color)' : 'var(--border)'}`,
                    background: tipRefundMode === opt.key ? 'rgba(52, 152, 219, 0.05)' : 'transparent',
                    color: tipRefundMode === opt.key ? 'var(--brand-color)' : 'var(--text-muted)'
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="ui-text-muted ui-fs-xs" style={{ margin: '8px 0 0 0' }}>{t('orders.tipRefundHelp')}</p>
          </div>
        )}

        <div className="modal-actions">
          <button onClick={closeRefund} className="btn-cancel ui-flex-1">{t('common.cancel')}</button>
          <button onClick={handleProcessRefund} className="btn-confirm" style={{ flex: 2, background: 'var(--brand-color)', color: 'white' }}>{t('orders.btnConfirmRefund')}</button>
        </div>
      </div>
    </div>
  );
}

export function CfdiFolioModal({ actions, t }) {
  const { cfdiFolio, setCfdiFolio, closeCfdi, handleProcessCfdi } = actions;
  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '400px' }}>
        <h2 className="ui-fs-xl" style={{ marginBottom: '5px' }}>Emitir Factura</h2>
        <p className="ui-text-muted ui-fs-sm" style={{ marginBottom: '20px' }}>
          Ingresa el folio del CFDI generado en el portal del SAT para enviarlo al cliente y marcar el ticket como facturado.
        </p>

        <div style={{ marginBottom: '20px' }}>
          <label className="ui-text-main ui-fw-bold" style={{ display: 'block', marginBottom: '8px' }}>Folio Fiscal / ID de CFDI</label>
          <input
            type="text"
            autoFocus
            value={cfdiFolio}
            onChange={(e) => setCfdiFolio(e.target.value)}
            placeholder="Ej. AAA123..."
            className="ui-r-md ui-text-main ui-fs-lg" style={{
              width: '100%',
              padding: '12px',
              border: '1px solid var(--border)',
              background: 'var(--bg-main)',
              outline: 'none'
            }}
          />
        </div>

        <div className="modal-actions">
          <button onClick={closeCfdi} className="btn-cancel ui-flex-1">{t('common.cancel')}</button>
          <button onClick={handleProcessCfdi} className="btn-confirm ui-flex-1" disabled={!cfdiFolio.trim()} style={{ background: cfdiFolio.trim() ? '#2980b9' : 'var(--bg-main)', color: cfdiFolio.trim() ? 'white' : 'var(--text-muted)' }}>Guardar</button>
        </div>
      </div>
    </div>
  );
}
