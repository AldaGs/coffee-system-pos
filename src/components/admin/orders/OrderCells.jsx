import { Icon } from '@iconify/react';
import { formatForDisplay } from '../../../utils/moneyUtils';
import { canReopenSale } from '../../../services/reopenService';

// Pieces of an order row, shared by the sortable table's cells.
export function OrderBadges({ order, t }) {
  return (
    <div className="ui-row ui-wrap ui-gap-4 ui-fs-sm">
      {order.order_name ? (
        <>
          <span className="ui-text-main ui-fs-lg ui-fw-bold">
            {order.order_name}
          </span>
          {order.ticket_id && (
            <span className="ui-r-xs ui-border ui-text-muted ui-fs-sm" style={{ background: 'var(--bg-main)', padding: '2px 8px' }}>
              {order.ticket_id.slice(-6)}
            </span>
          )}
        </>
      ) : order.ticket_id ? (
        <span className="ui-text-main ui-fs-lg ui-fw-bold">
          {order.ticket_id.slice(-6)}
        </span>
      ) : (
        <span className="ui-text-main ui-fs-lg ui-fw-bold">
          #{order.id}
        </span>
      )}

      {order.status === 'refunded' && (
        <span className="ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy" style={{ background: 'rgba(231, 76, 60, 0.1)', color: '#e74c3c', padding: '6px 12px', textTransform: 'uppercase', border: '1px solid rgba(231, 76, 60, 0.2)' }}>
          <Icon icon="lucide:x-circle" />
          {t('orders.voided')}
        </span>
      )}
      {order.status === 'partial_refund' && (
        <span className="ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy" style={{ background: 'rgba(243, 156, 18, 0.1)', color: '#f39c12', padding: '6px 12px', textTransform: 'uppercase', border: '1px solid rgba(243, 156, 18, 0.2)' }}>
          <Icon icon="lucide:alert-triangle" />
          {t('orders.partial')}
        </span>
      )}
      {order.status === 'completed' && (
        <span className="ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy" style={{ background: 'rgba(46, 204, 113, 0.1)', color: '#27ae60', padding: '6px 12px', textTransform: 'uppercase', border: '1px solid rgba(46, 204, 113, 0.2)' }}>
          <Icon icon="lucide:check-circle-2" />
          {t('orders.completed')}
        </span>
      )}
      {order.cfdi_status === 'requested' && (
        <span className="ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy" style={{ background: 'rgba(52, 152, 219, 0.1)', color: '#2980b9', padding: '6px 12px', textTransform: 'uppercase', border: '1px solid rgba(52, 152, 219, 0.2)' }}>
          <Icon icon="lucide:file-text" />
          CFDI Solicitado
        </span>
      )}
      {order.cfdi_status === 'issued' && (
        <span className="ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy" style={{ background: 'rgba(155, 89, 182, 0.1)', color: '#8e44ad', padding: '6px 12px', textTransform: 'uppercase', border: '1px solid rgba(155, 89, 182, 0.2)' }}>
          <Icon icon="lucide:file-check" />
          CFDI Emitido
        </span>
      )}
    </div>
  );
}

export function OrderTotals({ order, t }) {
  return (
    <div style={{ textAlign: 'inherit' }}>
      {(() => {
        const autoAmt = order.discount?.autoDiscountAmount || 0;
        const manualAmt = order.discount?.manualDiscountAmount || 0;
        const totalDisc = autoAmt + manualAmt;
        if (totalDisc <= 0) return null;
        const manualLabel = order.discount?.type === 'percentage'
          ? `${t('ticket.discount')} (${order.discount.value}%)`
          : t('ticket.discount');
        return (
          <>
            <div className="ui-text-muted ui-fs-sm" style={{ textAlign: 'inherit' }}>
              {t('ticket.subtotal')}: {formatForDisplay((order.total_amount || 0) + totalDisc)}
            </div>
            <div className="ui-row ui-gap-1 ui-fs-sm ui-fw-bold" style={{ color: '#27ae60', justifyContent: 'inherit' }}>
              <Icon icon="lucide:tag" style={{ fontSize: '0.85rem' }} />
              {manualAmt > 0 ? manualLabel : t('ticket.discount')} -{formatForDisplay(totalDisc)}
            </div>
          </>
        );
      })()}
      <div className="ui-text-main ui-fs-lg ui-fw-heavy" style={{ textDecoration: order.status === 'refunded' ? 'line-through' : 'none', letterSpacing: '-1px' }}>
        {formatForDisplay(order.total_amount || 0)}
      </div>
      {order.refund_amount > 0 && (
        <div className="ui-row ui-gap-1 ui-fs-md ui-fw-heavy" style={{ color: '#e74c3c', justifyContent: 'inherit' }}>
          <Icon icon="lucide:undo-2" />
          -{formatForDisplay(order.refund_amount)} {t('orders.refundedLabel')}
        </div>
      )}
    </div>
  );
}

export function OrderActions({ order, actions, onRefund, refundLocked, t }) {
  const { handlePrint, handleSharePNG, handleShareWA, handleShareCFDI, setCfdiModal, handleReopen } = actions;
  return (
    <div className="ui-row ui-wrap ui-gap-3" style={{ justifyContent: 'flex-end' }}>
        <div className="ui-flex ui-gap-3">
          <button
            onClick={() => handlePrint(order)}
            title={t('ticket.btnPrint')}
            className="ui-r-md ui-clickable" style={{ padding: '10px', background: 'rgba(52, 152, 219, 0.1)', color: '#3498db', border: 'none' }}
          >
            <Icon icon="lucide:printer" />
          </button>
          <button
            onClick={() => handleSharePNG(order)}
            title={t('ticket.btnShare')}
            className="ui-r-md ui-clickable" style={{ padding: '10px', background: 'rgba(230, 126, 34, 0.1)', color: '#e67e22', border: 'none' }}
          >
            <Icon icon="lucide:share-2" />
          </button>
          <button
            onClick={() => handleShareWA(order)}
            title={t('ticket.btnWA')}
            className="ui-r-md ui-clickable" style={{ padding: '10px', background: 'rgba(37, 211, 102, 0.1)', color: '#25D366', border: 'none' }}
          >
            <Icon icon="lucide:message-circle" />
          </button>
          <button
            onClick={() => handleShareCFDI(order)}
            title="Factura / CFDI"
            className="ui-border ui-r-md ui-clickable" style={{ padding: '10px', background: 'var(--bg-main)', color: '#34495e' }}
          >
            <Icon icon="lucide:file-text" />
          </button>
        </div>

        {order.cfdi_status === 'requested' && (
          <button
            onClick={() => setCfdiModal({ isOpen: true, order })}
            className="ui-r-lg ui-row ui-gap-3 ui-fw-heavy ui-clickable" style={{
              padding: '12px 20px',
              background: 'rgba(52, 152, 219, 0.05)',
              color: '#2980b9',
              border: '1px solid rgba(52, 152, 219, 0.2)',
              transition: '0.2s'
            }}
          >
            <Icon icon="lucide:file-check" /> Emitir CFDI
          </button>
        )}

        {canReopenSale(order) && (
          <button
            onClick={() => handleReopen(order)}
            className="ui-r-lg ui-center ui-gap-3 ui-fs-sm ui-fw-heavy ui-clickable" style={{
              padding: '12px 20px',
              background: 'rgba(41, 128, 185, 0.05)',
              color: '#2980b9',
              border: '1px solid rgba(41, 128, 185, 0.2)',
              transition: '0.2s',
              textTransform: 'uppercase'
            }}
          >
            {refundLocked ? <Icon icon="lucide:lock" /> : <Icon icon="lucide:undo-2" />}
            {t('orders.btnReopen')}
          </button>
        )}

        <button
        onClick={() => onRefund(order)}
          aria-label={refundLocked ? t('settings.lockBadgeAria') : undefined}
          disabled={order.status === 'refunded'}
          className="ui-r-lg ui-center ui-gap-3 ui-fs-sm ui-fw-heavy" style={{
            padding: '12px 20px',
            background: order.status === 'refunded' ? 'var(--bg-main)' : 'rgba(231, 76, 60, 0.05)',
            color: order.status === 'refunded' ? 'var(--text-muted)' : '#e74c3c',
            border: `1px solid ${order.status === 'refunded' ? 'transparent' : 'rgba(231, 76, 60, 0.2)'}`,
            cursor: order.status === 'refunded' ? 'not-allowed' : 'pointer',
            transition: '0.2s',
            textTransform: 'uppercase'
          }}
        >
          {refundLocked ? <Icon icon="lucide:lock" /> : <Icon icon="lucide:rotate-ccw" />}
          {t('orders.btnRefund')}
        </button>
    </div>
  );
}
