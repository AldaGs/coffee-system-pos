import { Icon } from '@iconify/react';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './StockForms.module.css';

export function AddItemForm({ handleAddItem, newItem, setNewItem }) {
  const { t } = useTranslation();
  return (
    <div className={`ui-r-card ui-border ${css.boxReceiveTitle}`}>
      <h3 className={`ui-row ui-gap-3 ${css.receiveTitle}`}>
        <Icon icon="lucide:package-plus" className={css.Icon} />
        {t('inv.receiveTitle')}
      </h3>
      <div className={`admin-form-grid ui-gap-5 ${css.boxItemName}`}>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.itemName')}</label>
          <input type="text" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.stockQty')}</label>
          <input type="number" value={newItem.current_stock} onChange={e => setNewItem({ ...newItem, current_stock: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.unit')}</label>
          <select value={newItem.unit} onChange={e => setNewItem({ ...newItem, unit: e.target.value })} className={`ui-r-md ui-border ui-text-main ui-clickable ${css.input}`}>
            <option value="g">{t('inv.unitG')}</option>
            <option value="ml">{t('inv.unitMl')}</option>
            <option value="units">{t('inv.unitPieces')}</option>
          </select>
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.totalCost')}</label>
          <input type="number" placeholder={t('inv.invoiceTotal')} value={newItem.total_cost} onChange={e => setNewItem({ ...newItem, total_cost: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.paidWith') || '¿Cómo se pagó?'}</label>
          <select value={newItem.paymentSource} onChange={e => setNewItem({ ...newItem, paymentSource: e.target.value })} className={`ui-r-md ui-border ui-text-main ui-clickable ${css.input}`} title="Solo aplica si hay costo">
            <option value="caja">{t('inv.paidCaja') || 'Caja Chica'}</option>
            <option value="banco">{t('inv.paidBanco') || 'Banco'}</option>
            <option value="dueno">{t('inv.paidOwner') || 'Dueño (mi dinero)'}</option>
          </select>
        </div>
        <button onClick={handleAddItem} className={`ui-r-md ui-fw-bold ui-clickable ${css.btnSave}`}>{t('inv.btnSave')}</button>
      </div>

      {/* Batch tracking: for roasted coffee / in-house batches received here
          (e.g. outsourced roasting). Reveals the roast + received dates. */}
      <div className={`ui-sep-t ${css.boxTrackBatches}`}>
        <label className="ui-row ui-gap-4 ui-text-main ui-fw-bold ui-clickable">
          <input type="checkbox" className="switch ui-clickable" checked={newItem.trackLots} onChange={e => setNewItem({ ...newItem, trackLots: e.target.checked })} style={{ width: '18px', height: '18px' }} />
          <Icon icon="lucide:layers" className={css.Icon2} />
          {t('inv.trackBatches')}
        </label>
        {newItem.trackLots && (
          <div className={`ui-flex ui-wrap ui-gap-5 ${css.rowMadeDate}`}>
            <div className={css.boxMadeDate}>
              <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.madeDate')}</label>
              <input type="date" value={newItem.madeDate} onChange={e => setNewItem({ ...newItem, madeDate: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
            </div>
            <div className={css.boxMadeDate}>
              <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.receivedDate')}</label>
              <input type="date" value={newItem.receivedDate} onChange={e => setNewItem({ ...newItem, receivedDate: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TransformForm({ handleTransformStock, setTransformForm, sortedItems, transformForm }) {
  const { t } = useTranslation();
  return (
    <div className={`ui-r-card ${css.boxRoastTitle}`}>
      <h3 className={`ui-row ui-gap-3 ${css.roastTitle}`}>
        <Icon icon="lucide:flame" />
        {t('inv.roastTitle')}
      </h3>
      <div className={`admin-form-grid ui-gap-5 ${css.boxRawMaterial2}`}>
        <div className={css.boxRawMaterial}>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.rawMaterial')}</label>
          <select value={transformForm.sourceItemId} onChange={e => setTransformForm({ ...transformForm, sourceItemId: e.target.value })} className={`ui-r-md ui-border ui-text-main ui-clickable ${css.input}`}>
            <option value="">{t('inv.selectOption')}</option>
            {sortedItems.map(item => <option key={item.id} value={item.id}>{item.name} ({t('inv.has')} {item.current_stock}{item.unit})</option>)}
          </select>
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.usedQty')}</label>
          <input type="number" value={transformForm.amountUsed} onChange={e => setTransformForm({ ...transformForm, amountUsed: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.yieldQty')}</label>
          <input type="number" value={transformForm.yieldQty} onChange={e => setTransformForm({ ...transformForm, yieldQty: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.opCost')}</label>
          <input type="number" placeholder="e.g. 275" value={transformForm.operationalCost} onChange={e => setTransformForm({ ...transformForm, operationalCost: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.paidWith') || '¿Cómo se pagó?'}</label>
          <select value={transformForm.paymentSource} onChange={e => setTransformForm({ ...transformForm, paymentSource: e.target.value })} className={`ui-r-md ui-border ui-text-main ui-clickable ${css.input}`} title="Solo aplica si hay costo de operación">
            <option value="caja">{t('inv.paidCaja') || 'Caja Chica'}</option>
            <option value="banco">{t('inv.paidBanco') || 'Banco'}</option>
            <option value="dueno">{t('inv.paidOwner') || 'Dueño (mi dinero)'}</option>
          </select>
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.madeDate')}</label>
          <input type="date" value={transformForm.madeDate} onChange={e => setTransformForm({ ...transformForm, madeDate: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.receivedDate')}</label>
          <input type="date" value={transformForm.receivedDate} onChange={e => setTransformForm({ ...transformForm, receivedDate: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.targetItem')}</label>
          <input
            type="text"
            list="inventory-names"
            placeholder={t('inv.typeNewOrSelect')}
            value={transformForm.targetItemName}
            onChange={e => setTransformForm({ ...transformForm, targetItemName: e.target.value })}
            className={`ui-r-md ui-border ui-text-main ${css.input}`}
          />
          <datalist id="inventory-names">
            {sortedItems.map(item => <option key={item.id} value={item.name} />)}
          </datalist>
        </div>
        <button onClick={handleTransformStock} className={`ui-r-md ui-fw-bold ui-clickable ${css.btnProcess}`}>{t('inv.btnProcess')}</button>
      </div>
    </div>
  );
}
