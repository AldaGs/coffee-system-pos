import { Fragment } from 'react';
import { Icon } from '@iconify/react';
import { formatMillicentsForDisplay } from '../../../utils/moneyUtils';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './LotsView.module.css';

export function LotsView({ addingLot, expandedLotId, handleAddBatch, inventoryItems, lotConsumptions, lotFilterItem, lotForm, lots, lottedRemaining, setAddingLot, setLotFilterItem, setLotForm, sortedItems, toggleLotExpand }) {
  const { t } = useTranslation();
  const lotItemNames = [...new Set(lots.map(l => l.item_name))].sort();
  const shown = lots.filter(l => !lotFilterItem || l.item_name === lotFilterItem);
  return (
  <div className={`ui-r-card ui-border ${css.boxLotsTitle}`}>
    <div className={`ui-row ui-spread ui-wrap ui-gap-4 ${css.rowLotsTitle}`}>
      <h3 className={`ui-row ui-gap-3 ${css.lotsTitle}`}>
        <Icon icon="lucide:layers" />
        {t('inv.lotsTitle')}
      </h3>
      <div className="ui-row ui-wrap ui-gap-4">
        <div className={css.boxFilterAll}>
          <select value={lotFilterItem} onChange={e => setLotFilterItem(e.target.value)} className={`ui-r-sm ui-border ui-text-main ui-clickable ${css.selectFilterAll}`}>
            <option value="">{t('inv.filterAll')}</option>
            {lotItemNames.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <button onClick={() => setAddingLot(v => !v)} className={`ui-r-sm ui-row ui-gap-2 ui-fw-bold ui-clickable ${css.row} ${(addingLot) ? css.rowOn : css.rowOff}`}>
          <Icon icon={addingLot ? 'lucide:x' : 'lucide:plus'} />{addingLot ? t('inv.btnCancel') : t('inv.btnAddBatch')}
        </button>
      </div>
    </div>
    <p className={`ui-text-muted ui-fs-sm ${css.lotsSubtitle}`}>{t('inv.lotsSubtitle')}</p>

    {addingLot && (() => {
      const selected = inventoryItems.find(i => String(i.id) === String(lotForm.itemId));
      const gap = selected ? Math.max(0, (Number(selected.current_stock) || 0) - lottedRemaining(selected.name)) : 0;
      return (
      <div className={`ui-r-md ${css.boxAddBatchTitle}`}>
        <div className={`ui-fs-sm ui-fw-bold ${css.addBatchTitle}`}>{t('inv.addBatchTitle')}</div>
        <div className={`ui-flex ui-wrap ui-gap-5 ${css.rowItemName}`}>
          <div className={css.boxItemName}>
            <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.itemName')}</label>
            <select value={lotForm.itemId} onChange={e => {
                const it = inventoryItems.find(i => String(i.id) === String(e.target.value));
                const prefill = it ? Math.max(0, (Number(it.current_stock) || 0) - lottedRemaining(it.name)) : '';
                setLotForm({ ...lotForm, itemId: e.target.value, qty: prefill ? String(prefill) : '' });
              }} className={`ui-r-md ui-border ui-text-main ui-clickable ${css.selectSelectOption}`}>
              <option value="">{t('inv.selectOption')}</option>
              {sortedItems.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </div>
          <div className={css.boxThReceivedQty}>
            <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.thReceivedQty')}{selected ? ` (${selected.unit})` : ''}</label>
            <input type="number" value={lotForm.qty} onChange={e => setLotForm({ ...lotForm, qty: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.selectSelectOption}`} />
          </div>
          <div className={css.boxMadeDate}>
            <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.madeDate')}</label>
            <input type="date" value={lotForm.madeDate} onChange={e => setLotForm({ ...lotForm, madeDate: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.selectSelectOption}`} />
          </div>
          <div className={css.boxMadeDate}>
            <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.receivedDate')}</label>
            <input type="date" value={lotForm.receivedDate} onChange={e => setLotForm({ ...lotForm, receivedDate: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.selectSelectOption}`} />
          </div>
          <button onClick={handleAddBatch} className={`ui-r-md ui-fw-bold ui-clickable ${css.btnSave}`}>{t('inv.btnSave')}</button>
        </div>
        <p className={`ui-text-muted ui-fs-sm ${css.addBatchHint}`}>
          {t('inv.addBatchHint')}{selected ? ` ${t('inv.addBatchUntracked')}: ${gap}${selected.unit}.` : ''}
        </p>
      </div>
      );
    })()}

    <div className={css.boxThLotCode}>
      <table className={`admin-table ${css.tableThLotCode}`}>
        <thead>
          <tr>
            <th className={css.thLotCode}>{t('inv.thLotCode')}</th>
            <th className={css.thLotCode}>{t('inv.itemName')}</th>
            <th className={css.thLotCode}>{t('inv.thMadeDate')}</th>
            <th className={css.thLotCode}>{t('inv.thReceivedDate')}</th>
            <th className={css.thReceivedQty}>{t('inv.thReceivedQty')}</th>
            <th className={css.thReceivedQty}>{t('inv.thSold')}</th>
            <th className={css.thReceivedQty}>{t('inv.thRemaining')}</th>
            <th className={css.thReceivedQty}>{t('inv.thUnitCost')}</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((lot, idx) => {
            const sold = Math.max(0, (Number(lot.qty_received) || 0) - (Number(lot.qty_remaining) || 0));
            const isOpen = expandedLotId === lot.id;
            return (
            <Fragment key={lot.id || lot.local_id || idx}>
            <tr onClick={() => toggleLotExpand(lot)} className={`hover-row ui-clickable ${(isOpen) ? css.trOn : css.trOff}`}>
              <td className={`ui-fw-bold ${css.td}`}>
                <Icon icon={isOpen ? 'lucide:chevron-down' : 'lucide:chevron-right'} className={css.Icon} />
                {lot.lot_code || '—'}
              </td>
              <td className={css.td2}>{lot.item_name}</td>
              <td className={`ui-text-muted ${css.td2}`}>{lot.made_date || '—'}</td>
              <td className={`ui-text-muted ${css.td2}`}>{lot.received_date || '—'}</td>
              <td className={css.td3}>{lot.qty_received}{lot.unit}</td>
              <td className={`ui-text-muted ${css.td3}`}>{sold}{lot.unit}</td>
              <td className={`ui-fw-bold ${css.td3}`}>{lot.qty_remaining}{lot.unit}</td>
              <td className={css.td3}>{formatMillicentsForDisplay(lot.unit_cost || 0)}/{lot.unit}</td>
            </tr>
            {isOpen && (
              <tr className="ui-sep-b">
                <td colSpan={8} className={css.tdDrawdownTitle}>
                  <div className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.drawdownTitle}`}>{t('inv.drawdownTitle')}</div>
                  {lotConsumptions.length === 0 ? (
                    <div className={`ui-text-muted ui-fs-sm ${css.drawdownEmpty}`}>{t('inv.drawdownEmpty')}</div>
                  ) : (
                    <table className={css.tableDrawdownTicket}>
                      <tbody>
                        {lotConsumptions.map((c, i) => (
                          <tr key={c.id || c.local_id || i}>
                            <td className={`ui-text-muted ui-fs-sm ${css.td4}`}>{c.created_at ? new Date(c.created_at).toLocaleString() : '—'}</td>
                            <td className={`ui-fs-sm ${css.drawdownTicket}`}>{t('inv.drawdownTicket')} {c.ticket_id || '—'}</td>
                            <td className={`ui-fs-sm ui-fw-bold ${css.td5}`}>{c.qty}{lot.unit}</td>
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
              <td colSpan={8} className={`ui-text-muted ${css.lotsEmpty}`}>{t('inv.lotsEmpty')}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
  );
}
