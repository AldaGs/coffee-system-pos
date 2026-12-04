import { Icon } from '@iconify/react';
import { SortableDataTable } from '../../ui/arc';
import { formatForDisplay, formatMillicentsForDisplay, fromMillicents, millicentsToCents } from '../../../utils/moneyUtils';
import { isLowStock } from './stockMath';
import { todayStr } from './inventoryStore';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './InventoryList.module.css';


export function LowStockAlert({ returnToItemId, setActiveView, setAuditingItem, setEditingItem, setRestockingItem, sortedItems }) {
  const { t } = useTranslation();
  const lowItems = sortedItems.filter(isLowStock);
  if (lowItems.length === 0) return null;
  return (
    <div className={`ui-r-card ${css.boxReorderAlertTitle}`}>
      <div className={`ui-row ui-gap-4 ui-fw-heavy ${css.reorderAlertTitle}`}>
        <Icon icon="lucide:alert-triangle" className={css.Icon} />
        {t('inv.reorderAlertTitle')} · {lowItems.length}
      </div>
      <div className="ui-flex ui-wrap ui-gap-3">
        {lowItems.map(item => (
          <button
            key={item.id}
            onClick={() => { returnToItemId.current = item.id; setRestockingItem({ ...item, qtyBought: '', totalPaid: '', paymentSource: 'caja', madeDate: todayStr(), receivedDate: todayStr() }); setEditingItem(null); setAuditingItem(null); setActiveView('list'); }}
            title={t('inv.restock')}
            className={`ui-r-xl ui-gap-3 ui-text-main ui-fs-sm ui-fw-bold ui-clickable ${css.btnRestock}`}
          >
            <Icon icon="lucide:package-plus" className={css.Icon2} />
            {item.name}
            <span className={css.text}>{item.current_stock}{item.unit}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function InventoryList({ fetchHistoryLogs, handleDelete, inventoryRows, menuAnchor, menuOpenId, returnToItemId, rowRefs, setActiveView, setAuditingItem, setEditingItem, setHistoryModalItem, setMenuAnchor, setMenuOpenId, setRestockingItem, setSortConfig, sortConfig }) {
  const { t } = useTranslation();
  return (
    <>
    <div className={`ui-r-card ui-border ${css.boxInventory}`}>
      <div className="arc">
        <SortableDataTable
          rows={inventoryRows}
          rowKey="id"
          caption={t('admin.inventory')}
          defaultSort={sortConfig}
          onSortChange={setSortConfig}
          columns={[
            {
              key: 'name', label: t('inv.thName'),
              // The ref lets an edit/restock panel scroll its row back into view on close.
              render: (_, row) => <span ref={(el) => { if (el) rowRefs.current.set(row.item.id, el); else rowRefs.current.delete(row.item.id); }} className={`ui-fw-bold ${css.text2}`}>{row.name}</span>,
            },
            {
              key: 'current_stock', label: t('inv.thStock'), numeric: false,
              render: (_, { item }) => (
                <div className={`ui-r-xl ui-gap-3 ui-fs-md ui-fw-bold ${css.box} ${(isLowStock(item)) ? css.boxOn : css.boxOff}`} title={Number(item.reorder_point) > 0 ? `${t('inv.reorderPoint')}: ${item.reorder_point} ${item.unit}` : undefined}>
                  <Icon icon={isLowStock(item) ? 'lucide:alert-circle' : 'lucide:check-circle'} />
                  {item.current_stock} {item.unit}
                </div>
              ),
            },
            {
              key: 'unit_cost', label: t('inv.thCost'), numeric: false,
              render: (_, { item }) => (
                <span className={`ui-text-muted ${css.text3}`}>
                  {formatMillicentsForDisplay(item.unit_cost || 0)} / {item.unit}
                </span>
              ),
            },
            {
              key: 'actions', label: t('inv.thActions'), sortable: false,
              render: (_, { item }) => (
                <div className={css.boxThActions}>
                  <button
                    onClick={(e) => {
                      if (menuOpenId === item.id) { setMenuOpenId(null); return; }
                      const r = e.currentTarget.getBoundingClientRect();
                      setMenuAnchor({ top: r.top, bottom: r.bottom, right: window.innerWidth - r.right });
                      setMenuOpenId(item.id);
                    }}
                    title={t('inv.thActions')}
                    aria-haspopup="menu"
                    aria-expanded={menuOpenId === item.id}
                    className={`ui-border ui-r-md ui-flex ui-text-main ui-clickable ${css.rowThActions}`}
                  >
                    <Icon icon="lucide:more-vertical" className={css.Icon3} />
                  </button>

                  {menuOpenId === item.id && menuAnchor && (() => {
                    // Flip upward when there isn't room for the ~5-item menu below.
                    const MENU_H = 260;
                    const openUp = menuAnchor.bottom + MENU_H > window.innerHeight;
                    return (
                    <>
                      {/* click-away backdrop */}
                      <div onClick={() => setMenuOpenId(null)} className={css.box2} />
                      <div role="menu" className={`ui-border ui-r-md ${css.boxBtnHistory}`} style={{ ...(openUp ? { bottom: window.innerHeight - menuAnchor.top + 6 } : { top: menuAnchor.bottom + 6 }), right: menuAnchor.right }}>
                        <button role="menuitem" className={`inv-menu-item ${css.menuItem}`} onClick={() => { setMenuOpenId(null); setHistoryModalItem(item.name); fetchHistoryLogs(); }}>
                          <Icon icon="lucide:history" className={css.Icon4} />{t('inv.btnHistory')}
                        </button>
                        <button role="menuitem" className={`inv-menu-item ${css.menuItem}`} onClick={() => { setMenuOpenId(null); returnToItemId.current = item.id; setRestockingItem({ ...item, qtyBought: '', totalPaid: '', paymentSource: 'caja', madeDate: todayStr(), receivedDate: todayStr() }); setEditingItem(null); setAuditingItem(null); setActiveView('list'); }}>
                          <Icon icon="lucide:package-plus" className={css.Icon5} />{t('inv.restock')}
                        </button>
                        <button role="menuitem" className={`inv-menu-item ${css.menuItem}`} onClick={() => { setMenuOpenId(null); returnToItemId.current = item.id; setAuditingItem({ ...item, actualCount: item.current_stock, reason: 'waste' }); setEditingItem(null); setRestockingItem(null); setActiveView('list'); }}>
                          <Icon icon="lucide:clipboard-check" className={css.Icon6} />{t('inv.btnAudit')}
                        </button>
                        <button role="menuitem" className={`inv-menu-item ${css.menuItem}`} onClick={() => { setMenuOpenId(null); returnToItemId.current = item.id; setEditingItem({ ...item, unit_cost: fromMillicents(item.unit_cost || 0), total_cost: formatForDisplay(millicentsToCents(item.current_stock * (item.unit_cost || 0))) }); setAuditingItem(null); setRestockingItem(null); setActiveView('list'); }}>
                          <Icon icon="lucide:edit-2" className={css.Icon7} />{t('inv.btnEdit')}
                        </button>
                        <button role="menuitem" className={`inv-menu-item ${css.menuItem}`} onClick={() => { setMenuOpenId(null); handleDelete(item.id, item.name); }}>
                          <Icon icon="lucide:trash-2" className={css.Icon8} />{t('inv.btnDelete')}
                        </button>
                      </div>
                    </>
                    );
                  })()}
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>

    <style>{`
      .hover-row:hover {
        background: rgba(0,0,0,0.01);
      }
      .inv-menu-item:hover {
        background: var(--bg-main) !important;
      }
    `}</style>
    </>
  );
}
