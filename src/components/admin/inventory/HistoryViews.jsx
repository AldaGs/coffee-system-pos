import { Icon } from '@iconify/react';
import { formatForDisplay, millicentsToCents } from '../../../utils/moneyUtils';
import { useTranslation } from '../../../hooks/useTranslation';
import s from './HistoryViews.module.css';

export function DeletedView({ historyFilterItem, historyLogs, inventoryItems, setHistoryFilterItem }) {
  const { t } = useTranslation();
  const deletedItemNames = [...new Set(historyLogs.map(l => l.item_name))].filter(name => !inventoryItems.find(i => i.name === name));
  return (
  <div className={`ui-r-card ui-border ${s.boxDeletedTitle}`}>
    <div className={`ui-row ui-spread ui-wrap ui-gap-4 ${s.rowDeletedTitle}`}>
      <h3 className={`ui-row ui-gap-3 ${s.deletedTitle}`}>
        <Icon icon="lucide:trash-2" />
        {t('inv.deletedTitle')}
      </h3>
      <div className={s.boxFilterAll}>
        <select value={historyFilterItem} onChange={e => setHistoryFilterItem(e.target.value)} className={`ui-r-sm ui-border ui-text-main ui-clickable ${s.selectFilterAll}`}>
          <option value="">{t('inv.filterAll')}</option>
          {deletedItemNames.sort().map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
    </div>

    <div className={s.boxThDate}>
      <table className={`admin-table ${s.tableThDate}`}>
        <thead>
          <tr>
            <th className={s.thDate}>{t('inv.thDate')}</th>
            <th className={s.thDate}>{t('inv.itemName')}</th>
            <th className={s.thDate}>{t('inv.thType')}</th>
            <th className={s.thQty}>{t('inv.thQty')}</th>
            <th className={s.thQty}>{t('inv.thImpact')}</th>
            <th className={s.thQty}>{t('inv.thTicket')}</th>
          </tr>
        </thead>
        <tbody>
          {historyLogs.filter(l => deletedItemNames.includes(l.item_name)).filter(l => !historyFilterItem || l.item_name === historyFilterItem).map((log, idx) => {
            const qty = -log.qty_deducted;
            const isPositive = qty > 0;
            const color = isPositive ? '#2ecc71' : (qty < 0 ? '#e74c3c' : 'var(--text-main)');
            const dateStr = new Date(log.created_at).toLocaleString();
            const impactInCents = millicentsToCents(Math.abs(qty) * (log.unit_cost || 0));
            
            let actionLabel = log.deduction_type;
            if (log.deduction_type === 'added') actionLabel = t('inv.logAdded');
            if (log.deduction_type === 'restock') actionLabel = t('inv.logRestocked');
            if (log.deduction_type === 'sale') actionLabel = t('inv.logSale');
            if (log.deduction_type === 'transform_out') actionLabel = t('inv.logTransformOut');
            if (log.deduction_type === 'transform_in') actionLabel = t('inv.logTransformIn');
            if (log.deduction_type === 'removed') actionLabel = t('inv.logRemoved');
            if (log.deduction_type === 'refund_return') actionLabel = t('inv.logRefundReturn');
            if (log.deduction_type === 'checkout_rollback') actionLabel = t('inv.logRollback');
            if (log.deduction_type === 'unresolved_target') actionLabel = t('inv.logUnresolved');
            if (log.deduction_type === 'waste' || log.deduction_type === 'audit_correction') {
              actionLabel = isPositive ? t('inv.logAuditGain') : t('inv.logAuditLoss');
            }

            return (
              <tr key={log.id || log.local_id || idx} className="ui-sep-b">
                <td className={`ui-text-muted ui-fs-sm ${s.td}`}>{dateStr}</td>
                <td className={`ui-fw-bold ${s.td}`}>{log.item_name}</td>
                <td className={s.td}>
                  <span className={`ui-r-xxs ui-fs-sm ${s.text}`}>{actionLabel}</span>
                </td>
                <td className={`ui-fw-bold ${s.td2}`} style={{ color }}>
                  {isPositive ? '+' : ''}{qty}
                </td>
                <td className={`ui-text-muted ${s.td2}`}>
                  {impactInCents > 0 ? formatForDisplay(impactInCents) : '-'}
                </td>
                <td className={`ui-text-muted ui-fs-sm ${s.td2}`}>{log.ticket_id}</td>
              </tr>
            );
          })}
          {historyLogs.length === 0 && (
            <tr>
              <td colSpan="6" className={`ui-text-muted ${s.noHistory}`}>{t('inv.noHistory')}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
  );
}

export function HistoryModal({ historyLogs, historyModalItem, setHistoryModalItem }) {
  const { t } = useTranslation();
  return (
    <div className={`ui-center ${s.centerHistoryTitle}`}>
      <div className={`ui-r-lg ui-stack ${s.stackHistoryTitle}`}>
        <div className={`ui-row ui-spread ${s.rowDeletedTitle}`}>
          <h3 className={`ui-row ui-gap-3 ${s.historyTitle}`}>
            <Icon icon="lucide:history" />
            {t('inv.historyTitle')} - {historyModalItem}
          </h3>
          <button onClick={() => setHistoryModalItem(null)} className={`ui-flex ui-text-muted ui-fs-lg ui-clickable ${s.row}`}>
            <Icon icon="lucide:x" />
          </button>
        </div>
        
        <div className={`ui-flex-1 ${s.rowThDate}`}>
          <table className={`admin-table ${s.tableThDate2}`}>
            <thead>
              <tr>
                <th className={s.thDate}>{t('inv.thDate')}</th>
                <th className={s.thDate}>{t('inv.thType')}</th>
                <th className={s.thQty}>{t('inv.thQty')}</th>
                <th className={s.thQty}>{t('inv.thImpact')}</th>
              </tr>
            </thead>
            <tbody>
              {historyLogs.filter(l => l.item_name === historyModalItem).map((log, idx) => {
                const qty = -log.qty_deducted;
                const isPositive = qty > 0;
                const color = isPositive ? '#2ecc71' : (qty < 0 ? '#e74c3c' : 'var(--text-main)');
                const dateStr = new Date(log.created_at).toLocaleString();
                const impactInCents = millicentsToCents(Math.abs(qty) * (log.unit_cost || 0));
                
                let actionLabel = log.deduction_type;
                if (log.deduction_type === 'added') actionLabel = t('inv.logAdded');
                if (log.deduction_type === 'restock') actionLabel = t('inv.logRestocked');
                if (log.deduction_type === 'sale') actionLabel = t('inv.logSale');
                if (log.deduction_type === 'transform_out') actionLabel = t('inv.logTransformOut');
                if (log.deduction_type === 'transform_in') actionLabel = t('inv.logTransformIn');
                if (log.deduction_type === 'removed') actionLabel = t('inv.logRemoved');
              if (log.deduction_type === 'refund_return') actionLabel = t('inv.logRefundReturn');
              if (log.deduction_type === 'checkout_rollback') actionLabel = t('inv.logRollback');
              if (log.deduction_type === 'unresolved_target') actionLabel = t('inv.logUnresolved');
                if (log.deduction_type === 'waste' || log.deduction_type === 'audit_correction') {
                  actionLabel = isPositive ? t('inv.logAuditGain') : t('inv.logAuditLoss');
                }

                return (
                  <tr key={log.id || log.local_id || idx} className="ui-sep-b">
                    <td className={`ui-text-muted ui-fs-sm ${s.td}`}>{dateStr}</td>
                    <td className={s.td}>
                      <span className={`ui-r-xxs ui-fs-sm ${s.text}`}>{actionLabel}</span>
                    </td>
                    <td className={`ui-fw-bold ${s.td2}`} style={{ color }}>
                      {isPositive ? '+' : ''}{qty}
                    </td>
                    <td className={`ui-text-muted ${s.td2}`}>
                      {impactInCents > 0 ? formatForDisplay(impactInCents) : '-'}
                    </td>
                  </tr>
                );
              })}
              {historyLogs.filter(l => l.item_name === historyModalItem).length === 0 && (
                <tr>
                  <td colSpan="4" className={`ui-text-muted ${s.noHistory}`}>{t('inv.noHistory')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
