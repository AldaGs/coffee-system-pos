import { Icon } from '@iconify/react';
import { formatForDisplay } from '../../../utils/moneyUtils';
import { canReopenSale } from '../../../services/reopenService';
import css from './OrderCells.module.css';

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
            <span className={`ui-r-xs ui-border ui-text-muted ui-fs-sm ${css.text}`}>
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
        <span className={`ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy ${css.voided}`}>
          <Icon icon="lucide:x-circle" />
          {t('orders.voided')}
        </span>
      )}
      {order.status === 'partial_refund' && (
        <span className={`ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy ${css.partial}`}>
          <Icon icon="lucide:alert-triangle" />
          {t('orders.partial')}
        </span>
      )}
      {order.status === 'completed' && (
        <span className={`ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy ${css.completed}`}>
          <Icon icon="lucide:check-circle-2" />
          {t('orders.completed')}
        </span>
      )}
      {order.cfdi_status === 'requested' && (
        <span className={`ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy ${css.row}`}>
          <Icon icon="lucide:file-text" />
          CFDI Solicitado
        </span>
      )}
      {order.cfdi_status === 'issued' && (
        <span className={`ui-r-md ui-row ui-gap-1 ui-fs-xs ui-fw-heavy ${css.row2}`}>
          <Icon icon="lucide:file-check" />
          CFDI Emitido
        </span>
      )}
    </div>
  );
}

export function OrderTotals({ order, t }) {
  return (
    <div className={css.boxSubtotal}>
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
            <div className={`ui-text-muted ui-fs-sm ${css.boxSubtotal}`}>
              {t('ticket.subtotal')}: {formatForDisplay((order.total_amount || 0) + totalDisc)}
            </div>
            <div className={`ui-row ui-gap-1 ui-fs-sm ui-fw-bold ${css.row3}`}>
              <Icon icon="lucide:tag" className={css.Icon} />
              {manualAmt > 0 ? manualLabel : t('ticket.discount')} -{formatForDisplay(totalDisc)}
            </div>
          </>
        );
      })()}
      <div className={`ui-text-main ui-fs-lg ui-fw-heavy ${css.box} ${(order.status === 'refunded') ? css.boxOn : css.boxOff}`}>
        {formatForDisplay(order.total_amount || 0)}
      </div>
      {order.refund_amount > 0 && (
        <div className={`ui-row ui-gap-1 ui-fs-md ui-fw-heavy ${css.refundedLabel}`}>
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
    <div className={`ui-row ui-wrap ui-gap-3 ${css.rowBtnPrint}`}>
        <div className="ui-flex ui-gap-3">
          <button
            onClick={() => handlePrint(order)}
            title={t('ticket.btnPrint')}
            className={`ui-r-md ui-clickable ${css.btnBtnPrint}`}
          >
            <Icon icon="lucide:printer" />
          </button>
          <button
            onClick={() => handleSharePNG(order)}
            title={t('ticket.btnShare')}
            className={`ui-r-md ui-clickable ${css.btnBtnShare}`}
          >
            <Icon icon="lucide:share-2" />
          </button>
          <button
            onClick={() => handleShareWA(order)}
            title={t('ticket.btnWA')}
            className={`ui-r-md ui-clickable ${css.btnBtnWA}`}
          >
            <Icon icon="lucide:message-circle" />
          </button>
          <button
            onClick={() => handleShareCFDI(order)}
            title="Factura / CFDI"
            className={`ui-border ui-r-md ui-clickable ${css.btn}`}
          >
            <Icon icon="lucide:file-text" />
          </button>
        </div>

        {order.cfdi_status === 'requested' && (
          <button
            onClick={() => setCfdiModal({ isOpen: true, order })}
            className={`ui-r-lg ui-row ui-gap-3 ui-fw-heavy ui-clickable ${css.row4}`}
          >
            <Icon icon="lucide:file-check" /> Emitir CFDI
          </button>
        )}

        {canReopenSale(order) && (
          <button
            onClick={() => handleReopen(order)}
            className={`ui-r-lg ui-center ui-gap-3 ui-fs-sm ui-fw-heavy ui-clickable ${css.btnReopen}`}
          >
            {refundLocked ? <Icon icon="lucide:lock" /> : <Icon icon="lucide:undo-2" />}
            {t('orders.btnReopen')}
          </button>
        )}

        <button
        onClick={() => onRefund(order)}
          aria-label={refundLocked ? t('settings.lockBadgeAria') : undefined}
          disabled={order.status === 'refunded'}
          className={`ui-r-lg ui-center ui-gap-3 ui-fs-sm ui-fw-heavy ${css.btnRefund} ${(order.status === 'refunded') ? css.btnRefundOn : css.btnRefundOff} ${(order.status === 'refunded') ? css.btnRefundOn2 : css.btnRefundOff2}`}
        >
          {refundLocked ? <Icon icon="lucide:lock" /> : <Icon icon="lucide:rotate-ccw" />}
          {t('orders.btnRefund')}
        </button>
    </div>
  );
}
