import { Icon } from '@iconify/react';
import InfoTip from '../../shared/InfoTip';
import { formatForDisplay, millicentsToCents, toMillicents } from '../../../utils/moneyUtils';
import { useTranslation } from '../../../hooks/useTranslation';

export function EditPanel({ editingItem, handleSaveEdit, panelRef, setEditingItem }) {
  const { t } = useTranslation();
  return (
    <div ref={panelRef} className="ui-r-card" style={{ background: 'var(--bg-surface)', padding: 'var(--admin-padding)', marginBottom: '24px', border: '1px solid var(--brand-color)', boxShadow: '0 10px 30px rgba(52, 152, 219, 0.1)', scrollMarginTop: '16px' }}>
      <div className="ui-row ui-spread" style={{ marginBottom: '20px' }}>
        <h3 className="ui-row ui-gap-3 ui-text-brand" style={{ margin: 0 }}>
          <Icon icon="lucide:edit-3" />
          {t('inv.editTitle')}
        </h3>
        <button onClick={() => setEditingItem(null)} className="ui-flex ui-text-muted ui-fs-lg ui-clickable" style={{ background: 'transparent', border: 'none' }}>
          <Icon icon="lucide:x" />
        </button>
      </div>

      <div className="admin-form-grid ui-gap-5" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', alignItems: 'flex-end' }}>
        <div>
          <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.itemName')}</label>
          <input type="text" value={editingItem.name} onChange={e => setEditingItem({ ...editingItem, name: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }} />
        </div>

        <div>
          <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.currentStock')}</label>
          <input type="number" value={editingItem.current_stock} onChange={e => {
            const newStock = e.target.value;
            setEditingItem({
              ...editingItem,
              current_stock: newStock,
              total_cost: newStock === '' ? '' : formatForDisplay(millicentsToCents(parseFloat(newStock) * editingItem.unit_cost))
            })
          }} className="ui-r-md ui-border ui-text-main" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }} />
        </div>

        <div>
          <label className="ui-text-brand ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.unitCost')}</label>
          <input type="number" step="0.0001" value={editingItem.unit_cost} onChange={e => {
            const newUnit = e.target.value;
            const stock = parseFloat(editingItem.current_stock) || 0;
            setEditingItem({
              ...editingItem,
              unit_cost: newUnit,
              total_cost: newUnit === '' ? '' : formatForDisplay(millicentsToCents(stock * toMillicents(newUnit)))
            })
          }} className="ui-r-md ui-text-main" style={{ width: '100%', padding: '12px', border: '1px solid var(--brand-color)', background: 'var(--bg-main)', outline: 'none' }} />
        </div>

        <div>
          <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.reorderPoint')}{' '}<InfoTip text={t('inv.reorderPointHint')} section="inventory" /></label>
          <input type="number" min="0" step="any" placeholder="0" value={editingItem.reorder_point ?? ''} onChange={e => setEditingItem({ ...editingItem, reorder_point: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }} />
        </div>

        <button onClick={handleSaveEdit} className="ui-r-md ui-fw-bold ui-clickable" style={{ padding: '12px 24px', background: 'var(--brand-color)', color: 'white', border: 'none', boxShadow: '0 4px 10px rgba(52, 152, 219, 0.2)' }}>{t('inv.btnUpdate')}</button>
      </div>
    </div>
  );
}

export function RestockPanel({ handleSaveRestock, panelRef, restockingItem, setRestockingItem }) {
  const { t } = useTranslation();
  return (
    <div ref={panelRef} className="ui-r-card" style={{ background: 'var(--bg-surface)', padding: 'var(--admin-padding)', marginBottom: '24px', border: '1px solid #27ae60', boxShadow: '0 10px 30px rgba(39, 174, 96, 0.1)', scrollMarginTop: '16px' }}>
      <div className="ui-row ui-spread" style={{ marginBottom: '20px' }}>
        <h3 className="ui-row ui-gap-3" style={{ margin: 0, color: '#27ae60' }}>
          <Icon icon="lucide:package-plus" />
          {t('inv.restock')} - {restockingItem.name}
        </h3>
        <button onClick={() => setRestockingItem(null)} className="ui-flex ui-text-muted ui-fs-lg ui-clickable" style={{ background: 'transparent', border: 'none' }}>
          <Icon icon="lucide:x" />
        </button>
      </div>

      <p className="ui-text-muted" style={{ marginBottom: '20px' }}>{t('inv.restockDesc')}</p>

      <div className="admin-form-grid ui-gap-5" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', alignItems: 'flex-start' }}>
        <div>
          <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.qtyBought')} ({restockingItem.unit})</label>
          <input type="number" placeholder="0" value={restockingItem.qtyBought || ''} onChange={e => setRestockingItem({ ...restockingItem, qtyBought: e.target.value })} className="ui-r-md ui-border ui-text-main ui-fs-lg" style={{ width: '100%', padding: '16px', background: 'var(--bg-main)', outline: 'none' }} />
        </div>

        <div>
          <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.totalPaid')} ($)</label>
          <input type="number" placeholder="0.00" value={restockingItem.totalPaid || ''} onChange={e => setRestockingItem({ ...restockingItem, totalPaid: e.target.value })} className="ui-r-md ui-border ui-text-main ui-fs-lg" style={{ width: '100%', padding: '16px', background: 'var(--bg-main)', outline: 'none' }} />

          <div style={{ marginTop: '14px' }}>
            <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.paidWith') || '¿Cómo se pagó?'}</label>
            <select value={restockingItem.paymentSource || 'caja'} onChange={e => setRestockingItem({ ...restockingItem, paymentSource: e.target.value })} className="ui-r-md ui-border ui-text-main ui-clickable" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }}>
              <option value="caja">{t('inv.paidCaja') || 'Caja Chica'}</option>
              <option value="banco">{t('inv.paidBanco') || 'Banco'}</option>
              <option value="dueno">{t('inv.paidOwner') || 'Dueño (mi dinero)'}</option>
            </select>
          </div>
        </div>

        <div className="ui-flex" style={{ alignSelf: 'stretch', alignItems: 'flex-start' }}>
          <button onClick={handleSaveRestock} className="ui-r-md ui-fw-bold ui-clickable" style={{ height: '55px', padding: '0 30px', background: '#27ae60', color: 'white', border: 'none', boxShadow: '0 4px 10px rgba(39, 174, 96, 0.2)' }}>
            {t('inv.restock')}
          </button>
        </div>
      </div>

      {/* Batch-tracked item: a restock is a new delivery, so it opens a new
          lot. Capture the roast + received dates for it. */}
      {restockingItem.track_lots && (
        <div className="ui-sep-t ui-flex ui-wrap ui-gap-5" style={{ marginTop: '18px', paddingTop: '16px' }}>
          <div className="ui-row ui-gap-3 ui-fw-bold" style={{ color: '#16a085', flex: '1 1 100%' }}>
            <Icon icon="lucide:layers" />{t('inv.restockNewBatch')}
          </div>
          <div style={{ flex: '1 1 180px' }}>
            <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.madeDate')}</label>
            <input type="date" value={restockingItem.madeDate} onChange={e => setRestockingItem({ ...restockingItem, madeDate: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }} />
          </div>
          <div style={{ flex: '1 1 180px' }}>
            <label className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '6px' }}>{t('inv.receivedDate')}</label>
            <input type="date" value={restockingItem.receivedDate} onChange={e => setRestockingItem({ ...restockingItem, receivedDate: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }} />
          </div>
        </div>
      )}
    </div>
  );
}

export function AuditPanel({ auditingItem, handleSaveAudit, panelRef, setAuditingItem }) {
  const { t } = useTranslation();
  return (
    <div ref={panelRef} className="ui-r-card" style={{ background: 'var(--bg-surface)', padding: 'var(--admin-padding)', marginBottom: '24px', border: '1px solid #e74c3c', boxShadow: '0 10px 30px rgba(231, 76, 60, 0.1)', scrollMarginTop: '16px' }}>
      <div className="ui-row ui-spread" style={{ marginBottom: '20px' }}>
        <h3 className="ui-row ui-gap-3" style={{ margin: 0, color: '#e74c3c' }}>
          <Icon icon="lucide:clipboard-check" />
          {t('inv.auditTitle')}
        </h3>
        <button onClick={() => setAuditingItem(null)} className="ui-flex ui-text-muted ui-fs-lg ui-clickable" style={{ background: 'transparent', border: 'none' }}>
          <Icon icon="lucide:x" />
        </button>
      </div>

      <div className="ui-gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', alignItems: 'start' }}>

        <div className="ui-r-lg ui-border" style={{ background: 'var(--bg-main)', padding: '20px', textAlign: 'center' }}>
          <p className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ margin: '0 0 8px 0', textTransform: 'uppercase' }}>{t('inv.expectedStock')}</p>
          <div className="ui-text-main ui-fs-2xl ui-fw-heavy">{auditingItem.current_stock} <span className="ui-text-muted ui-fs-md ui-fw-regular">{auditingItem.unit}</span></div>
        </div>

        <div>
          <label className="ui-fs-sm ui-fw-bold" style={{ display: 'block', marginBottom: '8px', color: '#e74c3c' }}>{t('inv.actualCount')}</label>
          <input type="number" autoFocus value={auditingItem.actualCount || ''} onChange={e => {
            setAuditingItem({ ...auditingItem, actualCount: e.target.value })
          }} className="ui-r-md ui-text-main ui-fs-xl ui-fw-heavy" style={{ width: '100%', padding: '16px', border: '1px solid #e74c3c', background: 'var(--bg-main)', textAlign: 'center', outline: 'none' }} />
        </div>

        {auditingItem.actualCount !== undefined && auditingItem.actualCount !== '' && (() => {
          const variance = parseFloat(auditingItem.actualCount) - auditingItem.current_stock;
          const isLoss = variance < 0;

          const unitCost = auditingItem.unit_cost || 0;
          const financialImpactInCents = millicentsToCents(Math.abs(variance * unitCost));

          return (
            <div className="ui-stack ui-gap-5">
              <div className="mobile-flex-stack ui-flex ui-gap-4">
                <div className="ui-r-md ui-flex-1" style={{ padding: '12px', background: isLoss ? 'rgba(231,76,60,0.05)' : 'rgba(46,204,113,0.05)', border: `1px solid ${isLoss ? 'rgba(231,76,60,0.2)' : 'rgba(46,204,113,0.2)'}`, textAlign: 'center' }}>
                  <p className="ui-fs-xs ui-fw-bold" style={{ margin: '0 0 4px 0', color: isLoss ? '#e74c3c' : '#2ecc71' }}>{t('inv.variance')}</p>
                  <div className="ui-fs-lg ui-fw-bold" style={{ color: isLoss ? '#e74c3c' : '#2ecc71' }}>{variance > 0 ? '+' : ''}{variance} {auditingItem.unit}</div>
                </div>
                <div className="ui-r-md ui-flex-1" style={{ padding: '12px', background: isLoss ? 'rgba(231,76,60,0.05)' : 'rgba(46,204,113,0.05)', border: `1px solid ${isLoss ? 'rgba(231,76,60,0.2)' : 'rgba(46,204,113,0.2)'}`, textAlign: 'center' }}>
                  <p className="ui-fs-xs ui-fw-bold" style={{ margin: '0 0 4px 0', color: isLoss ? '#e74c3c' : '#2ecc71' }}>{t('inv.financialImpact')}</p>
                  <div className="ui-fs-lg ui-fw-bold" style={{ color: isLoss ? '#e74c3c' : '#2ecc71' }}>{isLoss ? '-' : '+'}{formatForDisplay(financialImpactInCents)}</div>
                </div>
              </div>

              {isLoss && (
                <select value={auditingItem.reason || 'waste'} onChange={e => setAuditingItem({ ...auditingItem, reason: e.target.value })} className="ui-r-md ui-border ui-text-main ui-clickable" style={{ width: '100%', padding: '12px', background: 'var(--bg-main)', outline: 'none' }}>
                  <option value="waste">{t('inv.reasonWaste')}</option>
                  <option value="expired">{t('inv.reasonExpired')}</option>
                  <option value="comp">{t('inv.reasonComp')}</option>
                  <option value="audit_correction">{t('inv.reasonAudit')}</option>
                </select>
              )}

              <button onClick={handleSaveAudit} className="ui-r-md ui-fs-lg ui-fw-bold ui-clickable" style={{ padding: '16px', background: isLoss ? '#e74c3c' : '#2ecc71', color: 'white', border: 'none', boxShadow: `0 8px 20px ${isLoss ? 'rgba(231, 76, 60, 0.2)' : 'rgba(46, 204, 113, 0.2)'}` }}>
                {isLoss ? t('inv.btnConfirmLoss') : t('inv.btnConfirmAdj')}
              </button>
            </div>
          );
        })()}

      </div>
    </div>
  );
}
