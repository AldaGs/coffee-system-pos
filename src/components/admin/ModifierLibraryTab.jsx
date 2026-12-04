import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { formatForDisplay, fromCents } from '../../utils/moneyUtils';
import InfoTip from '../shared/InfoTip';

function ModifierLibraryTab({
  menuData,
  inventoryItems = [],
  newModGroupName,
  setNewModGroupName,
  handleAddModifierGroup,
  newModOption,
  setNewModOption,
  handleAddModifierOption,
  handleDeleteModifierGroup,
  handleDeleteModifierOption,
  handleRenameModifierGroup,
  handleUpdateModifierOption,
  handleToggleModifierGroupMulti,
  handleToggleModifierGroupHidden,
  handleToggleModifierGroupPublicHidden
}) {
  const { t } = useTranslation();

  const [editingModGroup, setEditingModGroup] = useState(null);
  const [modGroupEditValue, setModGroupEditValue] = useState("");

  const [editingModOption, setEditingModOption] = useState(null);

  const startEditOption = (groupKey, opt) => {
    setEditingModOption({ groupKey, optionData: opt });
    // Legacy options only persisted target names. Resolve them to ids via the
    // current inventory so the new id-based selects pick the right row.
    const dedId = opt.deductionTargetId
      || (opt.deductionTarget ? inventoryItems.find(i => i.name === opt.deductionTarget)?.id : null)
      || "";
    const subId = opt.substitutionTargetId
      || (opt.substitutionTarget ? inventoryItems.find(i => i.name === opt.substitutionTarget)?.id : null)
      || "";
    setNewModOption({
      groupKey: groupKey,
      name: opt.name,
      price: opt.isTextInput ? "0" : fromCents(opt.price),
      isTextInput: opt.isTextInput || false,
      deductionTarget: opt.deductionTarget || "",
      deductionTargetId: dedId ? String(dedId) : "",
      substitutionTarget: opt.substitutionTarget || "",
      substitutionTargetId: subId ? String(subId) : ""
    });
  };

  const cancelEditOption = () => {
    setEditingModOption(null);
    setNewModOption({ groupKey: "", name: "", price: "0", isTextInput: false, deductionTarget: "", deductionTargetId: "", substitutionTarget: "", substitutionTargetId: "" });
  };

  const pickInventoryTarget = (field, id) => {
    const item = inventoryItems.find(x => String(x.id) === String(id));
    setNewModOption({
      ...newModOption,
      [`${field}Id`]: id || "",
      [field]: item?.name || ""
    });
  };

  return (
    <div className="admin-section fade-in">
      <div className="admin-section-header" style={{ marginBottom: '40px' }}>
        <h1 className="ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: 0 }}>{t('mods.title')}{' '}<InfoTip text={t('pageInfo.modifiers')} section="modifiers" /></h1>
        <p className="ui-text-muted ui-fs-lg" style={{ margin: '4px 0 0 0' }}>{t('mods.subtitle')}</p>
      </div>

      <div className="admin-grid-responsive ui-gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(350px, 100%), 1fr))', alignItems: 'flex-start' }}>

        {/* LEFT COLUMN - CREATION FORMS */}
        <div className="ui-stack ui-gap-8" style={{ minWidth: 0 }}>

          <div className="ui-card">
            <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '24px' }}>
              <Icon icon="lucide:layers" style={{ color: 'var(--brand-color)' }} />
              {t('mods.createGroup')}
            </h3>
            <div className="ui-flex ui-wrap ui-gap-4">
              <input
                type="text"
                placeholder={t('mods.placeholderGroup')}
                value={newModGroupName}
                onChange={(e) => setNewModGroupName(e.target.value)}
                className="ui-r-md ui-border ui-grow ui-text-main ui-fw-bold" style={{ flexBasis: '160px', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
              />
              <button onClick={handleAddModifierGroup} className="ui-r-md ui-center ui-gap-3 ui-fw-bold ui-clickable" style={{ flex: '1 0 auto', padding: '14px 24px', background: 'var(--brand-color)', color: 'white', border: 'none', boxShadow: '0 4px 12px rgba(52, 152, 219, 0.2)' }}>
                <Icon icon="lucide:plus" />
                {t('mods.btnCreate')}
              </button>
            </div>
          </div>

          <div className="ui-card">
            <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '24px' }}>
              <Icon icon="lucide:list-plus" style={{ color: 'var(--brand-color)' }} />
              {t('mods.addOption')}
            </h3>
            <div className="ui-stack ui-gap-5">
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.labelGroup') || 'Modifier Group'}</label>
                <select
                  value={newModOption.groupKey}
                  onChange={(e) => setNewModOption({ ...newModOption, groupKey: e.target.value })}
                  className="ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
                >
                  <option value="">{t('mods.selectGroup')}</option>
                  {Object.keys(menuData.modifierGroups).map(key => <option key={key} value={key}>{key.replace('_', ' ').toUpperCase()}</option>)}
                </select>
              </div>

              <div className="ui-stack ui-gap-3">
                <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.labelOption') || 'Option Name'}</label>
                <input
                  type="text"
                  placeholder={t('mods.placeholderOption')}
                  value={newModOption.name}
                  onChange={(e) => setNewModOption({ ...newModOption, name: e.target.value })}
                  className="ui-r-md ui-border ui-text-main ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
                />
              </div>

              <label className="ui-border ui-r-md ui-row ui-gap-4 ui-clickable" style={{ padding: '16px', background: 'var(--bg-main)', transition: 'all 0.2s' }}>
                <input type="checkbox" className="switch" checked={newModOption.isTextInput} onChange={(e) => setNewModOption({ ...newModOption, isTextInput: e.target.checked })} style={{ width: '20px', height: '20px', accentColor: 'var(--brand-color)' }} />
                <span className="ui-text-main ui-fw-bold">{t('mods.isTextField')}</span>
              </label>

              {!newModOption.isTextInput && (
                <div className="ui-stack ui-gap-6">
                  <div className="ui-stack ui-gap-3">
                    <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.labelPrice') || 'Extra Cost'}</label>
                    <div style={{ position: 'relative' }}>
                      <span className="ui-text-muted ui-fw-bold" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }}>$</span>
                      <input
                        type="number"
                        placeholder={t('mods.placeholderPrice')}
                        value={newModOption.price}
                        onChange={(e) => setNewModOption({ ...newModOption, price: e.target.value })}
                        className="ui-r-md ui-border ui-text-main ui-fs-lg ui-fw-heavy" style={{ width: '100%', padding: '14px 14px 14px 32px', background: 'var(--bg-main)', outline: 'none' }}
                      />
                    </div>
                  </div>

                  {/* INVENTORY LINKING UI */}
                  <div className="ui-border ui-r-xl ui-stack ui-gap-5" style={{ padding: '24px', background: 'var(--bg-main)' }}>
                    <h4 className="ui-row ui-gap-3 ui-text-main ui-fs-md ui-fw-heavy" style={{ margin: 0 }}>
                      <Icon icon="lucide:package-check" style={{ color: 'var(--brand-color)' }} />
                      {t('mods.invActions')}
                    </h4>

                    <div className="ui-stack ui-gap-3">
                      <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.itemToDeduct')}</label>
                      <select value={newModOption.deductionTargetId || ""} onChange={(e) => pickInventoryTarget('deductionTarget', e.target.value)} className="ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable" style={{ padding: '12px', background: 'var(--bg-surface)', outline: 'none' }}>
                        <option value="">{t('mods.noDeduction')}</option>
                        {inventoryItems.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </div>

                    <div className="ui-stack ui-gap-3">
                      <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.itemToReplace')}</label>
                      <select value={newModOption.substitutionTargetId || ""} onChange={(e) => pickInventoryTarget('substitutionTarget', e.target.value)} className="ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable" style={{ padding: '12px', background: 'var(--bg-surface)', outline: 'none' }}>
                        <option value="">{t('mods.noSubstitution')}</option>
                        {inventoryItems.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="ui-flex ui-gap-4" style={{ marginTop: '8px' }}>
                <button
                  onClick={editingModOption ? () => {
                    handleUpdateModifierOption(editingModOption.groupKey, editingModOption.optionData.id, newModOption);
                    setEditingModOption(null);
                  } : handleAddModifierOption}
                  className="ui-r-lg ui-center ui-gap-4 ui-flex-1 ui-fs-lg ui-fw-heavy ui-clickable" style={{ padding: '16px', background: editingModOption ? '#f39c12' : '#27ae60', color: 'white', border: 'none', boxShadow: editingModOption ? '0 8px 20px rgba(243, 156, 18, 0.2)' : '0 8px 20px rgba(39, 174, 96, 0.2)' }}
                >
                  <Icon icon="lucide:save" />
                  {editingModOption ? t('common.saveChanges') : t('mods.btnAddOption')}
                </button>

                {editingModOption && (
                  <button onClick={cancelEditOption} className="ui-border ui-r-lg ui-center ui-text-muted ui-fs-lg ui-fw-heavy ui-clickable" style={{ padding: '16px', background: 'var(--bg-surface)' }} title="Cancel Edit">
                    <Icon icon="lucide:x" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - RENDERED GROUPS */}
        <div className="ui-card" style={{ height: 'fit-content' }}>
          <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '24px' }}>
            <Icon icon="lucide:layout-grid" style={{ color: 'var(--brand-color)' }} />
            {t('mods.globalGroups')}
          </h3>

          <div className="ui-stack ui-gap-6">
            {Object.keys(menuData.modifierGroups).map(groupKey => {
              const groupHidden = !!menuData.modifierGroupSettings?.[groupKey]?.isHidden;
              const groupPublicHidden = !!menuData.modifierGroupSettings?.[groupKey]?.publicHidden;
              return (
              <div key={groupKey} className="ui-border ui-r-xl" style={{ background: 'var(--bg-main)', overflow: 'hidden', opacity: groupHidden ? 0.55 : 1 }}>
                <div className="ui-sep-b ui-row ui-spread ui-wrap ui-gap-3" style={{ background: 'rgba(0,0,0,0.02)', padding: '16px 20px' }}>
                  {editingModGroup === groupKey ? (
                    <div className="ui-flex ui-gap-3 ui-flex-1" style={{ marginRight: '16px' }}>
                      <input
                        type="text"
                        value={modGroupEditValue}
                        onChange={(e) => setModGroupEditValue(e.target.value)}
                        className="ui-r-sm ui-border ui-flex-1 ui-text-main ui-fw-bold" style={{ padding: '8px 12px', background: 'var(--bg-main)', outline: 'none' }}
                        autoFocus
                      />
                      <button onClick={() => { handleRenameModifierGroup(groupKey, modGroupEditValue); setEditingModGroup(null); }} className="ui-r-sm ui-fw-bold ui-clickable" style={{ background: '#27ae60', border: 'none', color: 'white', padding: '0 12px' }}>
                        {t('common.save')}
                      </button>
                      <button onClick={() => setEditingModGroup(null)} className="ui-border ui-r-sm ui-text-muted ui-clickable" style={{ background: 'var(--bg-surface)', padding: '0 12px' }}>
                        {t('common.cancel')}
                      </button>
                    </div>
                  ) : (
                    <span className="ui-text-main ui-fs-lg ui-fw-heavy" style={{ textTransform: 'capitalize' }}>
                      {groupKey.replace('_', ' ')}
                      {groupHidden && (
                        <span className="ui-text-muted ui-fs-xs ui-fw-bold" style={{ marginLeft: '8px', textTransform: 'uppercase' }}>
                          {t('mods.groupHiddenBadge') || 'hidden'}
                        </span>
                      )}
                      {!groupHidden && groupPublicHidden && (
                        <span className="ui-fs-xs ui-fw-bold" style={{ marginLeft: '8px', color: '#e67e22', textTransform: 'uppercase' }}>
                          {t('mods.groupCashierOnlyBadge') || 'cashier only'}
                        </span>
                      )}
                    </span>
                  )}

                  {!editingModGroup || editingModGroup !== groupKey ? (
                    <div className="ui-row ui-wrap ui-gap-3">
                      <label className="ui-border ui-r-md ui-row ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold ui-clickable" style={{ padding: '4px 10px', background: 'var(--bg-surface)' }} title={t('mods.allowMultipleHint') || 'Let cashier pick more than one option from this group'}>
                        <input
                          type="checkbox" className="switch"
                          checked={!!menuData.modifierGroupSettings?.[groupKey]?.allowMultiple}
                          onChange={() => handleToggleModifierGroupMulti && handleToggleModifierGroupMulti(groupKey)}
                          style={{ accentColor: 'var(--brand-color)' }}
                        />
                        {t('mods.allowMultiple') || 'Allow multiple'}
                      </label>
                      <button
                        onClick={() => handleToggleModifierGroupPublicHidden && handleToggleModifierGroupPublicHidden(groupKey)}
                        className="ui-r-md ui-center ui-clickable" style={{ background: groupPublicHidden ? 'rgba(230, 126, 34, 0.15)' : 'rgba(52, 152, 219, 0.1)', border: 'none', color: groupPublicHidden ? '#e67e22' : '#3498db', height: '32px', width: '32px' }}
                        title={groupPublicHidden ? (t('mods.titleShowGroupOnline') || 'Cashier only — click to show on online menu') : (t('mods.titleHideGroupOnline') || 'Make cashier only (hide from online menu)')}
                      >
                        <Icon icon={groupPublicHidden ? 'lucide:globe-lock' : 'lucide:globe'} style={{ fontSize: '1.1rem' }} />
                      </button>
                      <button
                        onClick={() => handleToggleModifierGroupHidden && handleToggleModifierGroupHidden(groupKey)}
                        className="ui-r-md ui-center ui-clickable" style={{ background: 'rgba(52, 152, 219, 0.1)', border: 'none', color: '#3498db', height: '32px', width: '32px' }}
                        title={groupHidden ? (t('mods.titleShowGroup') || 'Show on menu & register') : (t('mods.titleHideGroup') || 'Hide from menu & register')}
                      >
                        <Icon icon={groupHidden ? 'lucide:eye-off' : 'lucide:eye'} style={{ fontSize: '1.1rem' }} />
                      </button>
                      <button onClick={() => { setEditingModGroup(groupKey); setModGroupEditValue(groupKey.replace('_', ' ')); }} className="ui-r-md ui-center ui-clickable" style={{ background: 'rgba(52, 152, 219, 0.1)', border: 'none', color: '#3498db', height: '32px', width: '32px' }} title="Rename Group">
                        <Icon icon="lucide:edit-3" style={{ fontSize: '1.1rem' }} />
                      </button>
                      <button onClick={() => handleDeleteModifierGroup(groupKey)} className="ui-r-md ui-center ui-clickable" style={{ background: 'rgba(231, 76, 60, 0.05)', border: 'none', color: '#e74c3c', height: '32px', width: '32px' }} title="Delete Entire Group">
                        <Icon icon="lucide:trash-2" style={{ fontSize: '1.1rem' }} />
                      </button>
                    </div>
                  ) : null}
                </div>

                <div style={{ padding: '8px' }}>
                  {menuData.modifierGroups[groupKey].length === 0 ? (
                    <div className="ui-text-muted ui-fs-sm" style={{ padding: '24px', textAlign: 'center', fontStyle: 'italic' }}>
                      {t('mods.noOptions')}
                    </div>
                  ) : (
                    <div className="ui-stack ui-gap-3">
                      {menuData.modifierGroups[groupKey].map(opt => (
                        <div key={opt.id} className="ui-r-md ui-border ui-row ui-spread ui-wrap ui-gap-3" style={{ padding: '12px 16px', background: 'var(--bg-surface)' }}>
                          <div className="ui-stack ui-gap-1 ui-flex-1" style={{ minWidth: '150px' }}>
                            <div className="ui-row ui-wrap ui-gap-4">
                              <span className="ui-text-main ui-fw-bold">{opt.name}</span>
                              {opt.isTextInput ? (
                                <span className="ui-r-md ui-fs-xs ui-fw-heavy" style={{ background: 'rgba(52, 152, 219, 0.1)', color: '#3498db', padding: '4px 10px', textTransform: 'uppercase', border: '1px solid rgba(52, 152, 219, 0.2)' }}>
                                  {t('mods.badgeText')}
                                </span>
                              ) : (
                                <span className="ui-fs-sm ui-fw-heavy" style={{ color: '#27ae60' }}>+{formatForDisplay(opt.price)}</span>
                              )}
                            </div>

                            {/* INVENTORY BADGE UI */}
                            {(opt.deductionTarget || opt.substitutionTarget) && (
                              <div className="ui-row ui-wrap ui-gap-1 ui-text-muted ui-fs-sm">
                                <Icon icon="lucide:refresh-cw" style={{ fontSize: '0.9rem' }} />
                                <span>
                                  {opt.substitutionTarget ? `${t('mods.swaps')} [${opt.substitutionTarget}] ${t('mods.for')} ` : `${t('mods.consumes')} `}
                                  <strong className="ui-text-brand">{opt.deductionTarget}</strong>
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="ui-flex ui-gap-3">
                            <button onClick={() => startEditOption(groupKey, opt)} className="ui-r-md ui-center ui-clickable" style={{ background: 'rgba(52, 152, 219, 0.1)', border: 'none', color: '#3498db', height: '32px', width: '32px' }}>
                              <Icon icon="lucide:edit-3" style={{ fontSize: '1.1rem' }} />
                            </button>
                            <button onClick={() => handleDeleteModifierOption(groupKey, opt.id, opt.name)} className="ui-r-md ui-center ui-clickable" style={{ background: 'rgba(231, 76, 60, 0.05)', border: 'none', color: '#e74c3c', height: '32px', width: '32px' }}>
                              <Icon icon="lucide:x" style={{ fontSize: '1.1rem' }} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

export default ModifierLibraryTab;