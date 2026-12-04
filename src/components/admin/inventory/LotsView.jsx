import { Fragment } from 'react';
import { Icon } from '@iconify/react';
import { formatMillicentsForDisplay } from '../../../utils/moneyUtils';
import { useTranslation } from '../../../hooks/useTranslation';

export function LotsView({ addingLot, expandedLotId, handleAddBatch, inventoryItems, lotConsumptions, lotFilterItem, lotForm, lots, lottedRemaining, setAddingLot, setLotFilterItem, setLotForm, sortedItems, toggleLotExpand }) {
  const { t } = useTranslation();
  const lotItemNames = [...new Set(lots.map(l => l.item_name))].sort();
  const shown = lots.filter(l => !lotFilterItem || l.item_name === lotFilterItem);
  return (
  <div className="ui-r-card ui-border" style={{ background: 'var(--bg-surface)', padding: 'var(--admin-padding)', marginBottom: '24px', boxShadow: '0 10px 20px rgba(0,0,0,0.05)' }}>
    <div className="ui-row ui-spread ui-wrap ui-gap-4" style={{ marginBottom: '8px' }}>
      <h3 className="ui-row ui-gap-3" style={{ margin: 0, color: '#16a085' }}>
        <Icon icon="lucide:layers" />
        {t('inv.lotsTitle')}
      </h3>
      <div className="ui-row ui-wrap ui-gap-4">
        <div style={{ width: '220px' }}>
          <select value={lotFilterItem} onChange={e => setLotFilterItem(e.target.value)} className="ui-r-sm ui-border ui-text-main ui-clickable" style={{ width: '100%', padding: '10px', background: 'var(--bg-main)', outline: 'none' }}>
            <option value="">{t('inv.filterAll')}</option>
            {lotItemNames.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <button onClick={() => setAddingLot(v => !v)} className="ui-r-sm ui-row ui-gap-2 ui-fw-bold ui-clickable" style={{ padding: '10px 16px', background: addingLot ? '#95a5a6' : '#16a085', color: 'white', border: 'none' }}>
          <Icon icon={addingLot ? 'lucide:x' : 'lucide:plus'} />{addingLot ? t('inv.btnCancel') : t('inv.btnAddBatch')}
        </button>
      </div>
    </div>
    <p className="ui-text-muted ui-fs-sm" style={{ margin: '0 0 20px' }}>{t('inv.lotsSubtitle')}</p>

    {addingLot && (() => {
      const selected = inventoryItems.find(i => String(i.id) === String(lotForm.itemId));
      const gap = selected ? Math.max(0, (Number(selected.current_stock) || 0) - lottedRemaining(selected.name)) : 0;
      return (
      <div className="ui-r-md" style={{ background: 'rgba(22, 160, 133, 0.05)', border: '1px solid rgba(22, 160, 133, 0.25)', padding: '16px', marginBottom: '20px' }}>
        <div className="ui-fs-sm ui-fw-bold" style={{ color: '#16a085', textTransform: 'uppercase', marginBottom: '12px' }}>{t('inv.addBatchTitle')}</div>
        <div className="ui-flex ui-wrap ui-gap-5" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: '2 1 200px' }}>
            <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.itemName')}</label>
            <select value={lotForm.itemId} onChange={e => {
                const it = inventoryItems.find(i => String(i.id) === String(e.target.value));
                const prefill = it ? Math.max(0, (Number(it.current_stock) || 0) - lottedRemaining(it.name)) : '';
                setLotForm({ ...lotForm, itemId: e.target.value, qty: prefill ? String(prefill) : '' });
              }} className="ui-r-md ui-border ui-text-main ui-clickable" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }}>
              <option value="">{t('inv.selectOption')}</option>
              {sortedItems.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </div>
          <div style={{ flex: '1 1 120px' }}>
            <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.thReceivedQty')}{selected ? ` (${selected.unit})` : ''}</label>
            <input type="number" value={lotForm.qty} onChange={e => setLotForm({ ...lotForm, qty: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }} />
          </div>
          <div style={{ flex: '1 1 150px' }}>
            <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.madeDate')}</label>
            <input type="date" value={lotForm.madeDate} onChange={e => setLotForm({ ...lotForm, madeDate: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }} />
          </div>
          <div style={{ flex: '1 1 150px' }}>
            <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.receivedDate')}</label>
            <input type="date" value={lotForm.receivedDate} onChange={e => setLotForm({ ...lotForm, receivedDate: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }} />
          </div>
          <button onClick={handleAddBatch} className="ui-r-md ui-fw-bold ui-clickable" style={{ padding: '12px 22px', background: '#16a085', color: 'white', border: 'none' }}>{t('inv.btnSave')}</button>
        </div>
        <p className="ui-text-muted ui-fs-sm" style={{ margin: '12px 0 0' }}>
          {t('inv.addBatchHint')}{selected ? ` ${t('inv.addBatchUntracked')}: ${gap}${selected.unit}.` : ''}
        </p>
      </div>
      );
    })()}

    <div style={{ overflowX: 'auto' }}>
      <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thLotCode')}</th>
            <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.itemName')}</th>
            <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thMadeDate')}</th>
            <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thReceivedDate')}</th>
            <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thReceivedQty')}</th>
            <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thSold')}</th>
            <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thRemaining')}</th>
            <th style={{ textAlign: 'right', padding: '12px', borderBottom: '1px solid var(--border)' }}>{t('inv.thUnitCost')}</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((lot, idx) => {
            const sold = Math.max(0, (Number(lot.qty_received) || 0) - (Number(lot.qty_remaining) || 0));
            const isOpen = expandedLotId === lot.id;
            return (
            <Fragment key={lot.id || lot.local_id || idx}>
            <tr onClick={() => toggleLotExpand(lot)} className="hover-row ui-clickable" style={{ borderBottom: isOpen ? 'none' : '1px solid var(--border)' }}>
              <td className="ui-fw-bold" style={{ padding: '12px', fontFamily: 'monospace' }}>
                <Icon icon={isOpen ? 'lucide:chevron-down' : 'lucide:chevron-right'} style={{ verticalAlign: 'middle', marginRight: '6px', color: 'var(--text-muted)' }} />
                {lot.lot_code || '—'}
              </td>
              <td style={{ padding: '12px' }}>{lot.item_name}</td>
              <td className="ui-text-muted" style={{ padding: '12px' }}>{lot.made_date || '—'}</td>
              <td className="ui-text-muted" style={{ padding: '12px' }}>{lot.received_date || '—'}</td>
              <td style={{ padding: '12px', textAlign: 'right' }}>{lot.qty_received}{lot.unit}</td>
              <td className="ui-text-muted" style={{ padding: '12px', textAlign: 'right' }}>{sold}{lot.unit}</td>
              <td className="ui-fw-bold" style={{ padding: '12px', textAlign: 'right' }}>{lot.qty_remaining}{lot.unit}</td>
              <td style={{ padding: '12px', textAlign: 'right' }}>{formatMillicentsForDisplay(lot.unit_cost || 0)}/{lot.unit}</td>
            </tr>
            {isOpen && (
              <tr className="ui-sep-b">
                <td colSpan={8} style={{ padding: '0 12px 16px 34px', background: 'rgba(22, 160, 133, 0.04)' }}>
                  <div className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ textTransform: 'uppercase', padding: '12px 0 6px' }}>{t('inv.drawdownTitle')}</div>
                  {lotConsumptions.length === 0 ? (
                    <div className="ui-text-muted ui-fs-sm" style={{ padding: '8px 0 4px' }}>{t('inv.drawdownEmpty')}</div>
                  ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <tbody>
                        {lotConsumptions.map((c, i) => (
                          <tr key={c.id || c.local_id || i}>
                            <td className="ui-text-muted ui-fs-sm" style={{ padding: '5px 0', width: '190px' }}>{c.created_at ? new Date(c.created_at).toLocaleString() : '—'}</td>
                            <td className="ui-fs-sm" style={{ padding: '5px 0' }}>{t('inv.drawdownTicket')} {c.ticket_id || '—'}</td>
                            <td className="ui-fs-sm ui-fw-bold" style={{ padding: '5px 0', textAlign: 'right' }}>{c.qty}{lot.unit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </td>
              </tr>
            )}
            </Fragment>
            );
          })}
          {shown.length === 0 && (
            <tr>
              <td colSpan={8} className="ui-text-muted" style={{ padding: '32px', textAlign: 'center' }}>{t('inv.lotsEmpty')}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
  );
}
