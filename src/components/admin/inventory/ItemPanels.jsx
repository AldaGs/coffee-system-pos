import { Icon } from '@iconify/react';
import InfoTip from '../../shared/InfoTip';
import { formatForDisplay, millicentsToCents, toMillicents } from '../../../utils/moneyUtils';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './ItemPanels.module.css';

export function EditPanel({ editingItem, handleSaveEdit, panelRef, setEditingItem }) {
  const { t } = useTranslation();
  return (
    <div ref={panelRef} className={`ui-r-card ${css.boxEditTitle}`}>
      <div className={`ui-row ui-spread ${css.rowEditTitle}`}>
        <h3 className={`ui-row ui-gap-3 ui-text-brand ${css.editTitle}`}>
          <Icon icon="lucide:edit-3" />
          {t('inv.editTitle')}
        </h3>
        <button onClick={() => setEditingItem(null)} className={`ui-flex ui-text-muted ui-fs-lg ui-clickable ${css.row}`}>
          <Icon icon="lucide:x" />
        </button>
      </div>

      <div className={`admin-form-grid ui-gap-5 ${css.boxItemName}`}>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.itemName')}</label>
          <input type="text" value={editingItem.name} onChange={e => setEditingItem({ ...editingItem, name: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>

        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.currentStock')}</label>
          <input type="number" value={editingItem.current_stock} onChange={e => {
            const newStock = e.target.value;
            setEditingItem({
              ...editingItem,
              current_stock: newStock,
              total_cost: newStock === '' ? '' : formatForDisplay(millicentsToCents(parseFloat(newStock) * editingItem.unit_cost))
            })
          }} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>

        <div>
          <label className={`ui-text-brand ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.unitCost')}</label>
          <input type="number" step="0.0001" value={editingItem.unit_cost} onChange={e => {
            const newUnit = e.target.value;
            const stock = parseFloat(editingItem.current_stock) || 0;
            setEditingItem({
              ...editingItem,
              unit_cost: newUnit,
              total_cost: newUnit === '' ? '' : formatForDisplay(millicentsToCents(stock * toMillicents(newUnit)))
            })
          }} className={`ui-r-md ui-text-main ${css.input2}`} />
        </div>

        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.reorderPoint')}{' '}<InfoTip text={t('inv.reorderPointHint')} section="inventory" /></label>
          <input type="number" min="0" step="any" placeholder="0" value={editingItem.reorder_point ?? ''} onChange={e => setEditingItem({ ...editingItem, reorder_point: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
        </div>

        <button onClick={handleSaveEdit} className={`ui-r-md ui-fw-bold ui-clickable ${css.btnUpdate}`}>{t('inv.btnUpdate')}</button>
      </div>
    </div>
  );
}

export function RestockPanel({ handleSaveRestock, panelRef, restockingItem, setRestockingItem }) {
  const { t } = useTranslation();
  return (
    <div ref={panelRef} className={`ui-r-card ${css.boxRestock}`}>
      <div className={`ui-row ui-spread ${css.rowEditTitle}`}>
        <h3 className={`ui-row ui-gap-3 ${css.restock}`}>
          <Icon icon="lucide:package-plus" />
          {t('inv.restock')} - {restockingItem.name}
        </h3>
        <button onClick={() => setRestockingItem(null)} className={`ui-flex ui-text-muted ui-fs-lg ui-clickable ${css.row}`}>
          <Icon icon="lucide:x" />
        </button>
      </div>

      <p className={`ui-text-muted ${css.rowEditTitle}`}>{t('inv.restockDesc')}</p>

      <div className={`admin-form-grid ui-gap-5 ${css.boxQtyBought}`}>
        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.qtyBought')} ({restockingItem.unit})</label>
          <input type="number" placeholder="0" value={restockingItem.qtyBought || ''} onChange={e => setRestockingItem({ ...restockingItem, qtyBought: e.target.value })} className={`ui-r-md ui-border ui-text-main ui-fs-lg ${css.input3}`} />
        </div>

        <div>
          <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.totalPaid')} ($)</label>
          <input type="number" placeholder="0.00" value={restockingItem.totalPaid || ''} onChange={e => setRestockingItem({ ...restockingItem, totalPaid: e.target.value })} className={`ui-r-md ui-border ui-text-main ui-fs-lg ${css.input3}`} />

          <div className={css.box}>
            <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.paidWith') || '¿Cómo se pagó?'}</label>
            <select value={restockingItem.paymentSource || 'caja'} onChange={e => setRestockingItem({ ...restockingItem, paymentSource: e.target.value })} className={`ui-r-md ui-border ui-text-main ui-clickable ${css.input}`}>
              <option value="caja">{t('inv.paidCaja') || 'Caja Chica'}</option>
              <option value="banco">{t('inv.paidBanco') || 'Banco'}</option>
              <option value="dueno">{t('inv.paidOwner') || 'Dueño (mi dinero)'}</option>
            </select>
          </div>
        </div>

        <div className={`ui-flex ${css.rowRestock}`}>
          <button onClick={handleSaveRestock} className={`ui-r-md ui-fw-bold ui-clickable ${css.restock2}`}>
            {t('inv.restock')}
          </button>
        </div>
      </div>

      {/* Batch-tracked item: a restock is a new delivery, so it opens a new
          lot. Capture the roast + received dates for it. */}
      {restockingItem.track_lots && (
        <div className={`ui-sep-t ui-flex ui-wrap ui-gap-5 ${css.rowRestockNewBatch}`}>
          <div className={`ui-row ui-gap-3 ui-fw-bold ${css.restockNewBatch}`}>
            <Icon icon="lucide:layers" />{t('inv.restockNewBatch')}
          </div>
          <div className={css.boxMadeDate}>
            <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.madeDate')}</label>
            <input type="date" value={restockingItem.madeDate} onChange={e => setRestockingItem({ ...restockingItem, madeDate: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
          </div>
          <div className={css.boxMadeDate}>
            <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.itemName}`}>{t('inv.receivedDate')}</label>
            <input type="date" value={restockingItem.receivedDate} onChange={e => setRestockingItem({ ...restockingItem, receivedDate: e.target.value })} className={`ui-r-md ui-border ui-text-main ${css.input}`} />
          </div>
        </div>
      )}
    </div>
  );
}

export function AuditPanel({ auditingItem, handleSaveAudit, panelRef, setAuditingItem }) {
  const { t } = useTranslation();
  return (
    <div ref={panelRef} className={`ui-r-card ${css.boxAuditTitle}`}>
      <div className={`ui-row ui-spread ${css.rowEditTitle}`}>
        <h3 className={`ui-row ui-gap-3 ${css.auditTitle}`}>
          <Icon icon="lucide:clipboard-check" />
          {t('inv.auditTitle')}
        </h3>
        <button onClick={() => setAuditingItem(null)} className={`ui-flex ui-text-muted ui-fs-lg ui-clickable ${css.row}`}>
          <Icon icon="lucide:x" />
        </button>
      </div>

      <div className={`ui-gap-6 ${css.boxExpectedStock}`}>

        <div className={`ui-r-lg ui-border ${css.boxExpectedStock2}`}>
          <p className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.expectedStock}`}>{t('inv.expectedStock')}</p>
          <div className="ui-text-main ui-fs-2xl ui-fw-heavy">{auditingItem.current_stock} <span className="ui-text-muted ui-fs-md ui-fw-regular">{auditingItem.unit}</span></div>
        </div>

        <div>
          <label className={`ui-fs-sm ui-fw-bold ${css.actualCount}`}>{t('inv.actualCount')}</label>
          <input type="number" autoFocus value={auditingItem.actualCount || ''} onChange={e => {
            setAuditingItem({ ...auditingItem, actualCount: e.target.value })
          }} className={`ui-r-md ui-text-main ui-fs-xl ui-fw-heavy ${css.input4}`} />
        </div>

        {auditingItem.actualCount !== undefined && auditingItem.actualCount !== '' && (() => {
          const variance = parseFloat(auditingItem.actualCount) - auditingItem.current_stock;
          const isLoss = variance < 0;

          const unitCost = auditingItem.unit_cost || 0;
          const financialImpactInCents = millicentsToCents(Math.abs(variance * unitCost));

          return (
            <div className="ui-stack ui-gap-5">
              <div className="mobile-flex-stack ui-flex ui-gap-4">
                <div className={`ui-r-md ui-flex-1 ${css.rowVariance} ${(isLoss) ? css.rowVarianceOn : css.rowVarianceOff} ${(isLoss) ? css.rowVarianceOn2 : css.rowVarianceOff2}`}>
                  <p className={`ui-fs-xs ui-fw-bold ${css.variance} ${(isLoss) ? css.varianceOn : css.varianceOff}`}>{t('inv.variance')}</p>
                  <div className={`ui-fs-lg ui-fw-bold ${(isLoss) ? css.varianceOn : css.varianceOff}`}>{variance > 0 ? '+' : ''}{variance} {auditingItem.unit}</div>
                </div>
                <div className={`ui-r-md ui-flex-1 ${css.rowVariance} ${(isLoss) ? css.rowVarianceOn : css.rowVarianceOff} ${(isLoss) ? css.rowVarianceOn2 : css.rowVarianceOff2}`}>
                  <p className={`ui-fs-xs ui-fw-bold ${css.variance} ${(isLoss) ? css.varianceOn : css.varianceOff}`}>{t('inv.financialImpact')}</p>
                  <div className={`ui-fs-lg ui-fw-bold ${(isLoss) ? css.varianceOn : css.varianceOff}`}>{isLoss ? '-' : '+'}{formatForDisplay(financialImpactInCents)}</div>
                </div>
              </div>

              {isLoss && (
                <select value={auditingItem.reason || 'waste'} onChange={e => setAuditingItem({ ...auditingItem, reason: e.target.value })} className={`ui-r-md ui-border ui-text-main ui-clickable ${css.input}`}>
                  <option value="waste">{t('inv.reasonWaste')}</option>
                  <option value="expired">{t('inv.reasonExpired')}</option>
                  <option value="comp">{t('inv.reasonComp')}</option>
                  <option value="audit_correction">{t('inv.reasonAudit')}</option>
                </select>
              )}

              <button onClick={handleSaveAudit} className={`ui-r-md ui-fs-lg ui-fw-bold ui-clickable ${css.btn} ${(isLoss) ? css.btnOn : css.btnOff} ${(isLoss) ? css.btnOn2 : css.btnOff2}`}>
                {isLoss ? t('inv.btnConfirmLoss') : t('inv.btnConfirmAdj')}
              </button>
            </div>
          );
        })()}

      </div>
    </div>
  );
}
