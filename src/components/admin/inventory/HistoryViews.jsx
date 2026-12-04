import { Icon } from '@iconify/react';
import { formatForDisplay, millicentsToCents } from '../../../utils/moneyUtils';
import { useTranslation } from '../../../hooks/useTranslation';

export function DeletedView({ historyFilterItem, historyLogs, inventoryItems, setHistoryFilterItem }) {
  const { t } = useTranslation();
  const deletedItemNames = [...new Set(historyLogs.map(l => l.item_name))].filter(name => !inventoryItems.find(i => i.name === name));
  return (
  <div className="ui-r-card ui-border" style={{ background: 'var(--bg-surface)', padding: 'var(--admin-padding)', marginBottom: '24px', boxShadow: '0 10px 20px rgba(0,0,0,0.05)' }}>
    <div className="ui-row ui-spread ui-wrap ui-gap-4" style={{ marginBottom: '20px' }}>
      <h3 className="ui-row ui-gap-3" style={{ margin: 0, color: '#e74c3c' }}>
        <Icon icon="lucide:trash-2" />
        {t('inv.deletedTitle')}
      </h3>
      <div style={{ width: '250px' }}>
        <select value={historyFilterItem} onChange={e => setHistoryFilterItem(e.target.value)} className="ui-r-sm ui-border ui-text-main ui-clickable" style={{ width: '100%', padding: '10px', background: 'var(--bg-main)', outline: 'none' }}>
          <option value="">{t('inv.filterAll')}</option>
          {deletedItemNames.sort().map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
    </div>

    <div style={{ overflowX: 'auto' }}>
      <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thDate')}</th>
            <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.itemName')}</th>
            <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thType')}</th>
            <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thQty')}</th>
            <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thImpact')}</th>
            <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thTicket')}</th>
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
                <td className="ui-text-muted ui-fs-sm" style={{ padding: '12px' }}>{dateStr}</td>
                <td className="ui-fw-bold" style={{ padding: '12px' }}>{log.item_name}</td>
                <td style={{ padding: '12px' }}>
                  <span className="ui-r-xxs ui-fs-sm" style={{ background: 'var(--bg-main)', padding: '4px 8px' }}>{actionLabel}</span>
                </td>
                <td className="ui-fw-bold" style={{ padding: '12px', textAlign: 'right', color }}>
                  {isPositive ? '+' : ''}{qty}
                </td>
                <td className="ui-text-muted" style={{ padding: '12px', textAlign: 'right' }}>
                  {impactInCents > 0 ? formatForDisplay(impactInCents) : '-'}
                </td>
                <td className="ui-text-muted ui-fs-sm" style={{ padding: '12px', textAlign: 'right' }}>{log.ticket_id}</td>
              </tr>
            );
          })}
          {historyLogs.length === 0 && (
            <tr>
              <td colSpan="6" className="ui-text-muted" style={{ padding: '24px', textAlign: 'center' }}>{t('inv.noHistory')}</td>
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
    <div className="ui-center" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 'var(--z-overlay)', padding: '20px' }}>
      <div className="ui-r-lg ui-stack" style={{ background: 'var(--bg-surface)', padding: '24px', width: '100%', maxWidth: '800px', maxHeight: '90vh', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
        <div className="ui-row ui-spread" style={{ marginBottom: '20px' }}>
          <h3 className="ui-row ui-gap-3" style={{ margin: 0, color: '#8e44ad' }}>
            <Icon icon="lucide:history" />
            {t('inv.historyTitle')} - {historyModalItem}
          </h3>
          <button onClick={() => setHistoryModalItem(null)} className="ui-flex ui-text-muted ui-fs-lg ui-clickable" style={{ background: 'transparent', border: 'none' }}>
            <Icon icon="lucide:x" />
          </button>
        </div>
        
        <div className="ui-flex-1" style={{ overflowY: 'auto' }}>
          <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thDate')}</th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thType')}</th>
                <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thQty')}</th>
                <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thImpact')}</th>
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
                    <td className="ui-text-muted ui-fs-sm" style={{ padding: '12px' }}>{dateStr}</td>
                    <td style={{ padding: '12px' }}>
                      <span className="ui-r-xxs ui-fs-sm" style={{ background: 'var(--bg-main)', padding: '4px 8px' }}>{actionLabel}</span>
                    </td>
                    <td className="ui-fw-bold" style={{ padding: '12px', textAlign: 'right', color }}>
                      {isPositive ? '+' : ''}{qty}
                    </td>
                    <td className="ui-text-muted" style={{ padding: '12px', textAlign: 'right' }}>
                      {impactInCents > 0 ? formatForDisplay(impactInCents) : '-'}
                    </td>
                  </tr>
                );
              })}
              {historyLogs.filter(l => l.item_name === historyModalItem).length === 0 && (
                <tr>
                  <td colSpan="4" className="ui-text-muted" style={{ padding: '24px', textAlign: 'center' }}>{t('inv.noHistory')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
