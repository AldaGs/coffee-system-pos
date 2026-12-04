import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { formatForDisplay, fromCents } from '../../utils/moneyUtils';
import InfoTip from '../shared/InfoTip';
import css from './ModifierLibraryTab.module.css';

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
      <div className={`admin-section-header ${css.boxTitle}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.title}`}>{t('mods.title')}{' '}<InfoTip text={t('pageInfo.modifiers')} section="modifiers" /></h1>
        <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>{t('mods.subtitle')}</p>
      </div>

      <div className={`admin-grid-responsive ui-gap-8 ${css.boxCreateGroup}`}>

        {/* LEFT COLUMN - CREATION FORMS */}
        <div className={`ui-stack ui-gap-8 ${css.stackCreateGroup}`}>

          <div className="ui-card">
            <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.createGroup}`}>
              <Icon icon="lucide:layers" className={css.Icon} />
              {t('mods.createGroup')}
            </h3>
            <div className="ui-flex ui-wrap ui-gap-4">
              <input
                type="text"
                placeholder={t('mods.placeholderGroup')}
                value={newModGroupName}
                onChange={(e) => setNewModGroupName(e.target.value)}
                className={`ui-r-md ui-border ui-grow ui-text-main ui-fw-bold ${css.inputPlaceholderGroup}`}
              />
              <button onClick={handleAddModifierGroup} className={`ui-r-md ui-center ui-gap-3 ui-fw-bold ui-clickable ${css.btnCreate}`}>
                <Icon icon="lucide:plus" />
                {t('mods.btnCreate')}
              </button>
            </div>
          </div>

          <div className="ui-card">
            <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.createGroup}`}>
              <Icon icon="lucide:list-plus" className={css.Icon} />
              {t('mods.addOption')}
            </h3>
            <div className="ui-stack ui-gap-5">
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.labelGroup') || 'Modifier Group'}</label>
                <select
                  value={newModOption.groupKey}
                  onChange={(e) => setNewModOption({ ...newModOption, groupKey: e.target.value })}
                  className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectSelectGroup}`}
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
                  className={`ui-r-md ui-border ui-text-main ui-fw-bold ${css.selectSelectGroup}`}
                />
              </div>

              <label className={`ui-border ui-r-md ui-row ui-gap-4 ui-clickable ${css.rowIsTextField}`}>
                <input type="checkbox" className={`switch ${css.input}`} checked={newModOption.isTextInput} onChange={(e) => setNewModOption({ ...newModOption, isTextInput: e.target.checked })} style={{ width: '20px', height: '20px' }} />
                <span className="ui-text-main ui-fw-bold">{t('mods.isTextField')}</span>
              </label>

              {!newModOption.isTextInput && (
                <div className="ui-stack ui-gap-6">
                  <div className="ui-stack ui-gap-3">
                    <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.labelPrice') || 'Extra Cost'}</label>
                    <div className={css.boxPlaceholderPrice}>
                      <span className={`ui-text-muted ui-fw-bold ${css.text}`}>$</span>
                      <input
                        type="number"
                        placeholder={t('mods.placeholderPrice')}
                        value={newModOption.price}
                        onChange={(e) => setNewModOption({ ...newModOption, price: e.target.value })}
                        className={`ui-r-md ui-border ui-text-main ui-fs-lg ui-fw-heavy ${css.inputPlaceholderPrice}`}
                      />
                    </div>
                  </div>

                  {/* INVENTORY LINKING UI */}
                  <div className={`ui-border ui-r-xl ui-stack ui-gap-5 ${css.stackInvActions}`}>
                    <h4 className={`ui-row ui-gap-3 ui-text-main ui-fs-md ui-fw-heavy ${css.title}`}>
                      <Icon icon="lucide:package-check" className={css.Icon} />
                      {t('mods.invActions')}
                    </h4>

                    <div className="ui-stack ui-gap-3">
                      <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.itemToDeduct')}</label>
                      <select value={newModOption.deductionTargetId || ""} onChange={(e) => pickInventoryTarget('deductionTarget', e.target.value)} className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectNoDeduction}`}>
                        <option value="">{t('mods.noDeduction')}</option>
                        {inventoryItems.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </div>

                    <div className="ui-stack ui-gap-3">
                      <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('mods.itemToReplace')}</label>
                      <select value={newModOption.substitutionTargetId || ""} onChange={(e) => pickInventoryTarget('substitutionTarget', e.target.value)} className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectNoDeduction}`}>
                        <option value="">{t('mods.noSubstitution')}</option>
                        {inventoryItems.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className={`ui-flex ui-gap-4 ${css.row}`}>
                <button
                  onClick={editingModOption ? () => {
                    handleUpdateModifierOption(editingModOption.groupKey, editingModOption.optionData.id, newModOption);
                    setEditingModOption(null);
                  } : handleAddModifierOption}
                  className={`ui-r-lg ui-center ui-gap-4 ui-flex-1 ui-fs-lg ui-fw-heavy ui-clickable ${css.center} ${(editingModOption) ? css.centerOn : css.centerOff}`}
                >
                  <Icon icon="lucide:save" />
                  {editingModOption ? t('common.saveChanges') : t('mods.btnAddOption')}
                </button>

                {editingModOption && (
                  <button onClick={cancelEditOption} className={`ui-border ui-r-lg ui-center ui-text-muted ui-fs-lg ui-fw-heavy ui-clickable ${css.center2}`} title="Cancel Edit">
                    <Icon icon="lucide:x" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - RENDERED GROUPS */}
        <div className={`ui-card ${css.boxGlobalGroups}`}>
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.createGroup}`}>
            <Icon icon="lucide:layout-grid" className={css.Icon} />
            {t('mods.globalGroups')}
          </h3>

          <div className="ui-stack ui-gap-6">
            {Object.keys(menuData.modifierGroups).map(groupKey => {
              const groupHidden = !!menuData.modifierGroupSettings?.[groupKey]?.isHidden;
              const groupPublicHidden = !!menuData.modifierGroupSettings?.[groupKey]?.publicHidden;
              return (
              <div key={groupKey} className={`ui-border ui-r-xl ${css.boxSave} ${(groupHidden) ? css.boxSaveOn : css.boxSaveOff}`}>
                <div className={`ui-sep-b ui-row ui-spread ui-wrap ui-gap-3 ${css.rowSave}`}>
                  {editingModGroup === groupKey ? (
                    <div className={`ui-flex ui-gap-3 ui-flex-1 ${css.rowSave2}`}>
                      <input
                        type="text"
                        value={modGroupEditValue}
                        onChange={(e) => setModGroupEditValue(e.target.value)}
                        className={`ui-r-sm ui-border ui-flex-1 ui-text-main ui-fw-bold ${css.row2}`}
                        autoFocus
                      />
                      <button onClick={() => { handleRenameModifierGroup(groupKey, modGroupEditValue); setEditingModGroup(null); }} className={`ui-r-sm ui-fw-bold ui-clickable ${css.save}`}>
                        {t('common.save')}
                      </button>
                      <button onClick={() => setEditingModGroup(null)} className={`ui-border ui-r-sm ui-text-muted ui-clickable ${css.cancel}`}>
                        {t('common.cancel')}
                      </button>
                    </div>
                  ) : (
                    <span className={`ui-text-main ui-fs-lg ui-fw-heavy ${css.text2}`}>
                      {groupKey.replace('_', ' ')}
                      {groupHidden && (
                        <span className={`ui-text-muted ui-fs-xs ui-fw-bold ${css.groupHiddenBadge}`}>
                          {t('mods.groupHiddenBadge') || 'hidden'}
                        </span>
                      )}
                      {!groupHidden && groupPublicHidden && (
                        <span className={`ui-fs-xs ui-fw-bold ${css.groupCashierOnlyBadge}`}>
                          {t('mods.groupCashierOnlyBadge') || 'cashier only'}
                        </span>
                      )}
                    </span>
                  )}

                  {!editingModGroup || editingModGroup !== groupKey ? (
                    <div className="ui-row ui-wrap ui-gap-3">
                      <label className={`ui-border ui-r-md ui-row ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold ui-clickable ${css.allowMultiple}`} title={t('mods.allowMultipleHint') || 'Let cashier pick more than one option from this group'}>
                        <input
                          type="checkbox" className={`switch ${css.input}`}
                          checked={!!menuData.modifierGroupSettings?.[groupKey]?.allowMultiple}
                          onChange={() => handleToggleModifierGroupMulti && handleToggleModifierGroupMulti(groupKey)}

                        />
                        {t('mods.allowMultiple') || 'Allow multiple'}
                      </label>
                      <button
                        onClick={() => handleToggleModifierGroupPublicHidden && handleToggleModifierGroupPublicHidden(groupKey)}
                        className={`ui-r-md ui-center ui-clickable ${css.center3} ${(groupPublicHidden) ? css.centerOn2 : css.centerOff2}`}
                        title={groupPublicHidden ? (t('mods.titleShowGroupOnline') || 'Cashier only — click to show on online menu') : (t('mods.titleHideGroupOnline') || 'Make cashier only (hide from online menu)')}
                      >
                        <Icon icon={groupPublicHidden ? 'lucide:globe-lock' : 'lucide:globe'} className={css.Icon2} />
                      </button>
                      <button
                        onClick={() => handleToggleModifierGroupHidden && handleToggleModifierGroupHidden(groupKey)}
                        className={`ui-r-md ui-center ui-clickable ${css.center4}`}
                        title={groupHidden ? (t('mods.titleShowGroup') || 'Show on menu & register') : (t('mods.titleHideGroup') || 'Hide from menu & register')}
                      >
                        <Icon icon={groupHidden ? 'lucide:eye-off' : 'lucide:eye'} className={css.Icon2} />
                      </button>
                      <button onClick={() => { setEditingModGroup(groupKey); setModGroupEditValue(groupKey.replace('_', ' ')); }} className={`ui-r-md ui-center ui-clickable ${css.center4}`} title="Rename Group">
                        <Icon icon="lucide:edit-3" className={css.Icon2} />
                      </button>
                      <button onClick={() => handleDeleteModifierGroup(groupKey)} className={`ui-r-md ui-center ui-clickable ${css.center5}`} title="Delete Entire Group">
                        <Icon icon="lucide:trash-2" className={css.Icon2} />
                      </button>
                    </div>
                  ) : null}
                </div>

                <div className={css.boxNoOptions}>
                  {menuData.modifierGroups[groupKey].length === 0 ? (
                    <div className={`ui-text-muted ui-fs-sm ${css.noOptions}`}>
                      {t('mods.noOptions')}
                    </div>
                  ) : (
                    <div className="ui-stack ui-gap-3">
                      {menuData.modifierGroups[groupKey].map(opt => (
                        <div key={opt.id} className={`ui-r-md ui-border ui-row ui-spread ui-wrap ui-gap-3 ${css.rowBadgeText}`}>
                          <div className={`ui-stack ui-gap-1 ui-flex-1 ${css.stackBadgeText}`}>
                            <div className="ui-row ui-wrap ui-gap-4">
                              <span className="ui-text-main ui-fw-bold">{opt.name}</span>
                              {opt.isTextInput ? (
                                <span className={`ui-r-md ui-fs-xs ui-fw-heavy ${css.badgeText}`}>
                                  {t('mods.badgeText')}
                                </span>
                              ) : (
                                <span className={`ui-fs-sm ui-fw-heavy ${css.text3}`}>+{formatForDisplay(opt.price)}</span>
                              )}
                            </div>

                            {/* INVENTORY BADGE UI */}
                            {(opt.deductionTarget || opt.substitutionTarget) && (
                              <div className="ui-row ui-wrap ui-gap-1 ui-text-muted ui-fs-sm">
                                <Icon icon="lucide:refresh-cw" className={css.Icon3} />
                                <span>
                                  {opt.substitutionTarget ? `${t('mods.swaps')} [${opt.substitutionTarget}] ${t('mods.for')} ` : `${t('mods.consumes')} `}
                                  <strong className="ui-text-brand">{opt.deductionTarget}</strong>
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="ui-flex ui-gap-3">
                            <button onClick={() => startEditOption(groupKey, opt)} className={`ui-r-md ui-center ui-clickable ${css.center4}`}>
                              <Icon icon="lucide:edit-3" className={css.Icon2} />
                            </button>
                            <button onClick={() => handleDeleteModifierOption(groupKey, opt.id, opt.name)} className={`ui-r-md ui-center ui-clickable ${css.center5}`}>
                              <Icon icon="lucide:x" className={css.Icon2} />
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