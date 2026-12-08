import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { useTranslation } from '../../hooks/useTranslation';
import { useDialog } from '../../hooks/useDialog';
import { formatForDisplay, fromCents } from '../../utils/moneyUtils';
import ImageCropModal from './ImageCropModal';
import AssetLibraryModal from './AssetLibraryModal';
import MenuHistoryPanel from './MenuHistoryPanel';
import { MAX_SOURCE_BYTES } from '../../api/menuImages';
import { isLocalMode } from '../../utils/appMode';
import { isMenuItemSoldOut } from '../../utils/inventoryMath';
import { orderBaseUrl } from '../../utils/customDomainSync';
import { itemOrderLink } from '../../utils/orderDeepLink';
import InfoTip from '../shared/InfoTip';
import css from './MenuEditorTab.module.css';

// Base /order URL for this shop (custom order domain when linked). ?p= always
// works, on any host, and skips the domain lookup.
function orderPageUrl() {
  try {
    const ref = new URL(localStorage.getItem('tinypos_supabase_url') || '').hostname.split('.')[0];
    return ref ? `${orderBaseUrl()}/order?p=${ref}` : null;
  } catch { return null; }
}

// Full public URL → storage path ("assets/<hash>.webp"). Lets us match an
// item's image_url back to the storage object so we know which assets are used.
function urlToAssetPath(url) {
  if (!url) return null;
  const clean = url.split('?')[0];
  const marker = '/menu-assets/';
  const i = clean.indexOf(marker);
  return i === -1 ? null : clean.slice(i + marker.length);
}

function MenuEditorTab({
  menuData, newCategoryName, setNewCategoryName, handleAddCategory,
  newItemForm, setNewItemForm, handleAddDrink, handleDeleteCategory,
  handleDeleteDrink, setEditingDrink,
  recipes, inventoryItems,
  handleRenameCategory, editingItemId, setEditingItemId,
  handleMoveCategory, handleToggleCategoryVisibility, handleToggleDrinkVisibility,
  handleToggleCategoryPublicVisibility, handleToggleDrinkPublicVisibility,
  handleSetItemImage, handleClearItemImage,
  assets = [], assetsLoading = false, assetsBusy = false,
  loadAssets, handleSelectAssetForItem, handleDeleteAsset, handleUploadAsset,
  vendors = [], isAdvancedMode = true, onGoToTab, onNewRecipe, onMenuRestored
}) {
  const { t } = useTranslation();
  // Effective payout split for the item being edited (override or vendor default).
  const itemSplit = newItemForm.vendorSplitType || vendors.find(v => String(v.id) === String(newItemForm.vendorId))?.splitType;
  const { showPrompt, showAlert, showConfirm } = useDialog();
  const copyOrderLink = async (itemId) => {
    const base = orderPageUrl();
    if (!base) return;
    const link = itemOrderLink(base, itemId);
    try { await navigator.clipboard.writeText(link); showAlert?.(t('menu.orderLinkCopied'), link); }
    catch { showPrompt?.(t('menu.titleCopyOrderLink'), '', () => {}, link); }
  };
  const fileInputRef = useRef(null);
  // Refs to drive auto-scroll between the editor form and the item in the list.
  // The scroll container is `.admin-main` (not the window), so scrollIntoView —
  // which walks up to the real scroll parent — is what actually works here.
  const editorRef = useRef(null);
  const itemRefs = useRef(new Map());
  // Phone widths: secondary row actions collapse into a "⋯" menu so the
  // item name keeps its space.
  const compact = useCompactLayout();
  // Item id to scroll back to once editing finishes (save/cancel).
  const returnToItemId = useRef(null);
  const [pendingItemId, setPendingItemId] = useState(null);
  const [cropSrc, setCropSrc] = useState(null);
  // null = closed. { mode: 'manage' } or { mode: 'pick', itemId } when open.
  const [library, setLibrary] = useState(null);

  // Which item names reference each stored asset path — drives usage badges
  // and blocks deleting an in-use asset.
  const usageByPath = (() => {
    const map = new Map();
    for (const items of Object.values(menuData.categories || {})) {
      for (const item of items) {
        const path = urlToAssetPath(item.imageUrl);
        if (!path) continue;
        if (!map.has(path)) map.set(path, []);
        map.get(path).push(item.name);
      }
    }
    return map;
  })();

  // Product photos require Supabase Storage (the menu-assets bucket), which a
  // local install doesn't have. Rather than store heavy Base64 blobs in
  // IndexedDB (boot bloat), photos are a cloud-upgrade feature: gate the entry
  // points with an upsell prompt. Items still render their emoji/initial.
  const imageUpsell = () => {
    showAlert?.(
      t('menu.imageUpsellTitle') || 'Las fotos requieren la nube',
      t('menu.imageUpsellBody') || 'Las fotos de productos se guardan en la nube. Actualiza gratis a Supabase para habilitarlas. Por ahora se muestra el emoji del producto.'
    );
  };

  // When editing ends (editingItemId cleared by save or cancel), bring the
  // edited row back into view so the user doesn't lose their place in a long list.
  useEffect(() => {
    if (editingItemId) return;
    const id = returnToItemId.current;
    if (!id) return;
    returnToItemId.current = null;
    const el = itemRefs.current.get(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [editingItemId]);

  const openLibrary = (next) => {
    if (isLocalMode()) { imageUpsell(); return; }
    loadAssets?.();
    setLibrary(next);
  };

  const onPickAsset = (url) => {
    if (library?.mode === 'pick' && library.itemId && handleSelectAssetForItem) {
      handleSelectAssetForItem(library.itemId, url);
    }
    setLibrary(null);
  };

  const onDeleteAsset = (path) => {
    showConfirm?.(
      t('menu.confirmDeleteAsset') || 'Eliminar imagen',
      t('menu.confirmDeleteAssetBody') || '¿Eliminar esta imagen de la biblioteca? Esta acción no se puede deshacer.',
      () => handleDeleteAsset?.(path)
    );
  };

  const openPicker = (itemId) => {
    if (isLocalMode()) { imageUpsell(); return; }
    setPendingItemId(itemId);
    fileInputRef.current?.click();
  };

  const onFileSelected = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_SOURCE_BYTES) {
      showAlert?.('Imagen muy grande', 'El archivo supera 5 MB. Usa una imagen más pequeña.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCropSrc(reader.result);
    reader.readAsDataURL(file);
  };

  const onCropConfirm = (blob) => {
    const itemId = pendingItemId;
    setCropSrc(null);
    setPendingItemId(null);
    if (itemId) {
      // Upload + assign to the item.
      handleSetItemImage?.(itemId, blob);
      setLibrary(null);
    } else {
      // "Upload new" from the manager with no target item — add to library only.
      handleUploadAsset?.(blob).then(() => loadAssets?.());
    }
  };

  return (
    <div className="admin-section fade-in">
      <div className={`admin-section-header ${css.boxTitle}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.title}`}>{t('menu.title')}{' '}<InfoTip text={t('pageInfo.menu')} section="menu" /></h1>
        <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>{t('menu.subtitle')}</p>
      </div>

      <div className={`admin-grid-responsive ui-gap-8 ${css.boxAddCategory}`}>

        <div className={`ui-stack ui-gap-8 ${css.stackAddCategory}`}>
          
          {/* CATEGORY SECTION */}
          <div className="ui-card">
            <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.addCategory}`}>
              <Icon icon="lucide:folder-plus" className={css.Icon} />
              {t('menu.addCategory')}
            </h3>
            <div className="ui-flex ui-wrap ui-gap-4">
              <input 
                type="text" 
                placeholder={t('menu.placeholderCat')} 
                value={newCategoryName} 
                onChange={(e) => setNewCategoryName(e.target.value)} 
                className={`ui-r-md ui-border ui-flex-1 ui-text-main ui-fw-bold ${css.rowPlaceholderCat}`} 
              />
              <button onClick={handleAddCategory} className={`ui-r-md ui-center ui-gap-3 ui-flex-1 ui-fw-bold ui-clickable ${css.btnAdd}`}>
                <Icon icon="lucide:plus" />
                {t('menu.btnAdd')}
              </button>
            </div>
          </div>

          {/* ITEM SECTION */}
          <div ref={editorRef} className={`ui-card ${css.boxAddItem}`}>
            <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.addCategory}`}>
              <Icon icon="lucide:plus-square" className={css.Icon} />
              {t('menu.addItem')}
            </h3>
            <div className="ui-stack ui-gap-5">
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('menu.labelCategory') || 'Category'}</label>
                <select 
                  value={newItemForm.category} 
                  onChange={(e) => setNewItemForm({ ...newItemForm, category: e.target.value })} 
                  className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.select}`}
                >
                  <option value="" disabled>{t('menu.selectCategory') || 'Seleccionar Categoría'}</option>
                  {Object.keys(menuData.categories).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              
              <div className={`ui-gap-4 ${css.boxPlaceholderName}`}>
                <div className="ui-stack ui-gap-3">
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">Icon</label>
                  <input 
                    type="text" maxLength="2" placeholder="☕" 
                    value={newItemForm.emoji} 
                    onChange={(e) => setNewItemForm({ ...newItemForm, emoji: e.target.value })} 
                    className={`ui-r-md ui-border ui-text-main ui-fs-xl ${css.input}`} 
                  />
                </div>
                <div className="ui-stack ui-gap-3">
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('menu.labelName') || 'Item Name'}</label>
                  <input 
                    type="text" 
                    placeholder={t('menu.placeholderName')} 
                    value={newItemForm.name} 
                    onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })} 
                    className={`ui-r-md ui-border ui-text-main ui-fw-bold ${css.inputPlaceholderName}`} 
                  />
                </div>
              </div>
              
              <div className={`ui-gap-5 ${css.boxPlaceholderPrice}`}>
                <div className="ui-stack ui-gap-3">
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('menu.labelPriceType') || 'Price Type'}</label>
                  <select 
                    value={newItemForm.priceType || 'fixed'} 
                    onChange={(e) => setNewItemForm({ ...newItemForm, priceType: e.target.value })} 
                    className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.select}`}
                  >
                    <option value="fixed">{t('menu.priceFixed') || 'Fixed Price'}</option>
                    <option value="variable">{t('menu.priceVariable') || 'Variable / Open Price'}</option>
                  </select>
                </div>

                <div className="ui-stack ui-gap-3">
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('menu.labelPrice') || 'Base Price'}</label>
                  <div className={css.boxPlaceholderPrice2}>
                    <span className={`ui-text-muted ui-fw-bold ${css.text}`}>$</span>
                    <input 
                      type="number" 
                      placeholder={t('menu.placeholderPrice')} 
                      value={newItemForm.price} 
                      onChange={(e) => setNewItemForm({ ...newItemForm, price: e.target.value })} 
                      className={`ui-r-md ui-border ui-text-main ui-fs-lg ui-fw-heavy ${css.inputPlaceholderPrice}`} 
                    />
                  </div>
                </div>
              </div>

              {/* IVA TREATMENT — drives the tax split tinybooks ingests. MX:
                  prepared/served = 16%; unprepared food (ground coffee to-go) =
                  tasa 0%; exento = no IVA and no input-IVA credit. */}
              <div className={`ui-stack ui-gap-3 ${css.stack}`}>
                <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('menu.labelIva') || 'Tratamiento de IVA'}</label>
                <select
                  value={newItemForm.ivaTreatment || 'tasa0'}
                  onChange={(e) => setNewItemForm({ ...newItemForm, ivaTreatment: e.target.value })}
                  className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.select}`}
                >
                  <option value="iva16">{t('menu.ivaRate16') || 'Grava IVA 16% (preparado)'}</option>
                  <option value="tasa0">{t('menu.ivaRate0') || 'Tasa 0% (alimento no preparado)'}</option>
                  <option value="exento">{t('menu.ivaExento') || 'Exento'}</option>
                </select>
              </div>

              {/* VENDOR / CONSIGNMENT OWNER — who this product belongs to. Snapshots
                  onto every sale line (via the cart spread) so the per-vendor
                  settlement report can total each vendor's sales. */}
              {vendors.length > 0 && (
                <div className={`ui-stack ui-gap-3 ${css.stack}`}>
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('menu.labelVendor') || 'Vendedor'}</label>
                  <select
                    value={newItemForm.vendorId || ''}
                    onChange={(e) => setNewItemForm({ ...newItemForm, vendorId: e.target.value })}
                    className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.select}`}
                  >
                    <option value="">{t('menu.vendorHouse') || 'Casa (sin vendedor)'}</option>
                    {/* Hide deactivated vendors, but keep the one already assigned
                        to this item selectable so editing doesn't silently drop it. */}
                    {vendors
                      .filter(v => v.isActive !== false || String(v.id) === String(newItemForm.vendorId))
                      .map(v => (
                        <option key={v.id} value={v.id}>{v.name}{v.isActive === false ? ` · ${t('vendors.inactive') || 'inactivo'}` : ''}</option>
                      ))}
                  </select>

                  {/* Production cost — only for cost-recovery vendors. The house
                      recovers this per unit; the vendor keeps the rest. */}
                  {/* Per-product payout: inherit the vendor's split or override it,
                      so one vendor can mix commission and cost-recovery items. */}
                  {newItemForm.vendorId && (
                    <select
                      value={newItemForm.vendorSplitType || ''}
                      onChange={(e) => setNewItemForm({ ...newItemForm, vendorSplitType: e.target.value })}
                      className={`ui-r-md ui-border ui-text-main ui-fw-bold ${css.selectVendorSplitDefault}`}
                    >
                      <option value="">{t('menu.vendorSplitDefault')}</option>
                      <option value="percentage">{t('vendors.splitPercentage')}</option>
                      <option value="cost">{t('vendors.splitCost')}</option>
                      <option value="fixed">{t('vendors.splitFixed')}</option>
                    </select>
                  )}
                  {(itemSplit === 'cost' || itemSplit === 'fixed') && (
                    <div className={`ui-stack ui-gap-2 ${css.stack2}`}>
                      <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t(itemSplit === 'fixed' ? 'menu.labelVendorFixed' : 'menu.labelVendorCost')}</label>
                      <input
                        type="number" min="0" step="0.01"
                        value={newItemForm.vendorUnitCost || ''}
                        onChange={(e) => setNewItemForm({ ...newItemForm, vendorUnitCost: e.target.value })}
                        placeholder="35.00"
                        className={`ui-r-md ui-border ui-text-main ui-fw-bold ${css.select}`}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* PUBLIC MENU VISIBILITY — same flag as the list's globe toggle.
                  Local installs have no public menu, so the switch is cloud-only. */}
              {!isLocalMode() && (
                <label className={`ui-r-lg ui-border ui-row ui-gap-4 ui-text-main ui-fw-bold ui-clickable ${css.showOnPublic}`}>
                  <input
                    type="checkbox" className={`switch ${css.input3}`}
                    checked={!newItemForm.publicHidden}
                    onChange={(e) => setNewItemForm({ ...newItemForm, publicHidden: !e.target.checked })}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <Icon icon="lucide:globe" className={css.Icon} />
                  {t('menu.showOnPublic')}
                </label>
              )}

              {/* INVENTORY TRACKING */}
              <div className={`ui-r-lg ui-border ${css.boxInvStrategy}`}>
                <label className={`ui-row ui-gap-3 ui-text-main ui-fw-bold ${css.invStrategy}`}>
                  <Icon icon="lucide:package-search" className={css.Icon} />
                  {t('menu.invStrategy')}
                </label>
                {/* Inventory and Recipes are Advanced Mode tabs, so without it there
                    is nothing to link to: show a hint instead of empty pickers. An
                    item that already has a link keeps it, shown read-only. */}
                {!isAdvancedMode && (
                  <p className={`ui-row ui-gap-2 ui-text-muted ui-fs-sm ${css.invNeedsAdvanced}`}>
                    <Icon icon="lucide:lock" />
                    {t('menu.invNeedsAdvanced')}
                  </p>
                )}
                {(isAdvancedMode || (newItemForm.inventoryMode || 'none') !== 'none') && (
                <fieldset disabled={!isAdvancedMode} className={css.fieldsetInvNone}>
                <select
                  value={newItemForm.inventoryMode || 'none'}
                  onChange={(e) => {
                    const mode = e.target.value;
                    if (mode === 'recipe') {
                      setNewItemForm({ ...newItemForm, inventoryMode: 'recipe', linkedRecipeId: '', linkedWarehouseId: '' });
                    } else {
                      setNewItemForm({ ...newItemForm, inventoryMode: mode, linkedRecipeId: '', linkedWarehouseId: '' });
                    }
                  }}
                  className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectInvNone}`}
                >
                  <option value="none">{t('menu.invNone')}</option>
                  <option value="standard">{t('menu.invStandard')}</option>
                  <option value="recipe">{t('menu.invRecipe')}</option>
                </select>

                {newItemForm.inventoryMode === 'standard' && (
                  <div className={`fade-in ${css.boxSelectPhysical}`}>
                    <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.selectPhysical}`}>
                      {t('menu.selectPhysical')}
                    </label>
                    <select
                      value={newItemForm.linkedWarehouseId || ''}
                      onChange={(e) => setNewItemForm({ ...newItemForm, linkedWarehouseId: e.target.value })}
                      className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectInvNone}`}
                    >
                      <option value="">{t('menu.selectInvItem')}</option>
                      {[...(inventoryItems || [])].sort((a, b) => a.name.localeCompare(b.name)).map(item => (
                        <option key={item.id} value={item.id}>{item.name} ({item.current_stock} {item.unit} {t('menu.inStock')})</option>
                      ))}
                    </select>
                    {!inventoryItems?.length && onGoToTab && (
                      <button type="button" onClick={() => onGoToTab('inventory')} className={css.createLink}>
                        <Icon icon="lucide:plus" /> {t('menu.createInvItem')}
                      </button>
                    )}
                  </div>
                )}

                {newItemForm.inventoryMode === 'recipe' && (
                  <div className={`fade-in ${css.boxSelectPhysical}`}>
                    <label className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.selectPhysical}`}>
                      {t('menu.selectRecipe')}
                    </label>
                    <select
                      value={newItemForm.linkedRecipeId || ''}
                      onChange={(e) => setNewItemForm({ ...newItemForm, linkedRecipeId: e.target.value })}
                      className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectInvNone}`}
                    >
                      <option value="">{t('menu.pickRecipe')}</option>
                      {[...(recipes || [])].sort((a, b) => a.name.localeCompare(b.name)).map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                    {onNewRecipe && (
                      <button type="button" onClick={() => onNewRecipe(newItemForm.name)} className={css.createLink}>
                        <Icon icon="lucide:plus" /> {recipes?.length ? t('menu.newRecipeForProduct') : t('menu.createRecipe')}
                      </button>
                    )}
                  </div>
                )}

                {newItemForm.inventoryMode === 'recipe' && newItemForm.linkedRecipeId && (
                  <div className={`fade-in ui-r-md ui-row ui-gap-3 ${css.rowRecipeLinked}`}>
                    <Icon icon="lucide:link-2" />
                    <div>
                      <div className={`ui-fs-xs ui-fw-bold ${css.recipeLinked}`}>{t('menu.recipeLinked')}</div>
                      <div className="ui-fw-heavy">{recipes.find(r => r.id === newItemForm.linkedRecipeId)?.name}</div>
                    </div>
                  </div>
                )}
                </fieldset>
                )}
              </div>

              <div className={`ui-flex ui-gap-4 ${css.stack}`}>
                <button onClick={handleAddDrink} className={`ui-r-lg ui-center ui-gap-4 ui-flex-1 ui-fs-lg ui-fw-heavy ui-clickable ${css.center}`}>
                  <Icon icon="lucide:save" />
                  {editingItemId ? t('menu.btnUpdateItem') : t('menu.btnSaveItem')}
                </button>
                {editingItemId && (
                  <button
                    onClick={() => {
                      setEditingItemId(null);
                      setNewItemForm({
                        ...newItemForm,
                        name: '',
                        price: '',
                        emoji: '☕',
                        ivaTreatment: 'tasa0',
                        inventoryMode: 'none',
                        linkedWarehouseId: '',
                        linkedRecipeId: '',
                        vendorId: '',
                        vendorUnitCost: '',
                        vendorSplitType: ''
                      });
                    }}
                    className={`ui-border ui-r-lg ui-center ui-gap-3 ui-text-main ui-fw-bold ui-clickable ${css.btnCancel}`}
                  >
                    <Icon icon="lucide:x" />
                    {t('menu.btnCancel')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PREVIEW SECTION */}
        <div className={`ui-card ${css.boxLivePreview}`}>
          <div className={`ui-row ui-spread ui-wrap ui-gap-4 ${css.rowLivePreview}`}>
            <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.title}`}>
              <Icon icon="lucide:layout-panel-left" className={css.Icon} />
              {t('menu.livePreview')}
            </h3>
            <button
              onClick={() => openLibrary({ mode: 'manage' })}
              className={`ui-r-md ui-border ui-gap-3 ui-text-brand ui-fs-sm ui-fw-bold ui-clickable ${css.assetLibrary}`}
            >
              <Icon icon="lucide:images" />
              {t('menu.assetLibrary') || 'Biblioteca de imágenes'}
            </button>
          </div>
          
          <div className="ui-stack ui-gap-4">
            {(() => {
              const allCats = Object.keys(menuData.categories);
              const order = menuData.categoryOrder || [];
              const ordered = [
                ...order.filter(c => allCats.includes(c)),
                ...allCats.filter(c => !order.includes(c)),
              ];
              const hiddenSet = new Set(menuData.hiddenCategories || []);
              const publicHiddenSet = new Set(menuData.publicHiddenCategories || []);
              return ordered.map((category, idx) => {
                const isHidden = hiddenSet.has(category);
                const isPublicHidden = publicHiddenSet.has(category);
                return (
              <div key={category} className={`ui-border ui-r-xl ${css.boxTitleRenameCategory} ${(isHidden || isPublicHidden) ? css.boxTitleRenameCategoryOn : css.boxTitleRenameCategoryOff}`}>
                <div className={`ui-sep-b ui-row ui-spread ui-wrap ui-gap-3 ${css.rowTitleRenameCategory}`}>
                  <h4 className={`ui-row ui-wrap ui-gap-2 ui-text-main ui-fs-lg ui-fw-heavy ${css.title}`}>
                    {category}
                    {isHidden && <HideBadge kind="register" t={t} />}
                    {isPublicHidden && <HideBadge kind="public" t={t} />}
                  </h4>
                  <div className="ui-flex ui-gap-3">
                    <button
                      onClick={() => handleMoveCategory && handleMoveCategory(category, -1)}
                      disabled={idx === 0}
                      className={`ui-r-md ui-center ui-text-brand ${css.center2} ${(idx === 0) ? css.centerOn : css.centerOff}`}
                      title={t('menu.titleMoveCategoryUp') || 'Move up'}
                    >
                      <Icon icon="lucide:arrow-up" className={css.Icon2} />
                    </button>
                    <button
                      onClick={() => handleMoveCategory && handleMoveCategory(category, 1)}
                      disabled={idx === ordered.length - 1}
                      className={`ui-r-md ui-center ui-text-brand ${css.center2} ${(idx === ordered.length - 1) ? css.centerOn : css.centerOff}`}
                      title={t('menu.titleMoveCategoryDown') || 'Move down'}
                    >
                      <Icon icon="lucide:arrow-down" className={css.Icon2} />
                    </button>
                    <button
                      onClick={() => handleToggleCategoryVisibility && handleToggleCategoryVisibility(category)}
                      className={`ui-r-md ui-center ui-text-brand ui-clickable ${css.center2}`}
                      title={isHidden ? (t('menu.titleShowCategory') || 'Show in register') : (t('menu.titleHideCategory') || 'Hide from register')}
                    >
                      <Icon icon={isHidden ? 'lucide:eye-off' : 'lucide:eye'} className={css.Icon2} />
                    </button>
                    <button
                      onClick={() => handleToggleCategoryPublicVisibility && handleToggleCategoryPublicVisibility(category)}
                      className={`ui-r-md ui-center ui-clickable ${css.center2} ${(isPublicHidden) ? css.centerOn2 : css.Icon}`}
                      title={isPublicHidden ? (t('menu.titleShowCategoryPublic') || 'Show in public menu') : (t('menu.titleHideCategoryPublic') || 'Hide from public menu')}
                    >
                      <Icon icon={isPublicHidden ? 'lucide:lock' : 'lucide:globe'} className={css.Icon2} />
                    </button>
                    {compact ? (
                      <OverflowMenu
                        title={t('menu.moreActions') || 'Más acciones'}
                        actions={[
                          { icon: 'lucide:edit-3', label: t('menu.titleRenameCategory') || 'Renombrar', onClick: () => {
                            showPrompt(t('menu.promptRenameCategory'), category, (newName) => {
                              if (newName && newName.trim() && newName !== category) {
                                handleRenameCategory(category, newName.trim());
                              }
                            });
                          } },
                          { icon: 'lucide:trash-2', label: t('menu.titleDeleteCategory') || 'Eliminar categoría', danger: true, onClick: () => handleDeleteCategory(category) },
                        ]}
                      />
                    ) : (<>
                    <button
                      onClick={() => {
                        showPrompt(t('menu.promptRenameCategory'), category, (newName) => {
                          if (newName && newName.trim() && newName !== category) {
                            handleRenameCategory(category, newName.trim());
                          }
                        });
                      }}
                      className={`ui-r-md ui-center ui-text-brand ui-clickable ${css.center2}`}
                      title={t('menu.titleRenameCategory')}
                    >
                      <Icon icon="lucide:edit-3" className={css.Icon2} />
                    </button>
                    <button onClick={() => handleDeleteCategory(category)} className={`ui-r-md ui-center ui-clickable ${css.center3}`}>
                      <Icon icon="lucide:trash-2" className={css.Icon2} />
                    </button>
                    </>)}
                  </div>
                </div>
                <div className={css.boxNoItems}>
                  {menuData.categories[category].length === 0 ? (
                    <div className={`ui-text-muted ui-fs-sm ${css.noItems}`}>
                      {t('menu.noItems')}
                    </div>
                  ) : (
                    <div className="ui-stack ui-gap-3">
                      {menuData.categories[category].map(item => (
                        <div
                          key={item.id}
                          ref={(el) => {
                            if (el) itemRefs.current.set(item.id, el);
                            else itemRefs.current.delete(item.id);
                          }}
                          className={`ui-r-md ui-border ui-stack ui-gap-4 ${css.stackBadgeRecipe} ${(item.isHidden || item.publicHidden) ? css.boxTitleRenameCategoryOn : css.boxTitleRenameCategoryOff}`}
                        >
                          {/* Top row: item image/info + visibility & delete icons */}
                          <div className={`ui-row ui-spread ui-gap-3 ${(compact) ? css.rowBadgeRecipeOn : css.rowBadgeRecipeOff}`}>
                            <div className={`ui-row ui-gap-3 ${css.stackAddCategory} ${(compact) ? css.rowBadgeRecipeOn2 : css.rowBadgeRecipeOff2}`}>
                              <div
                                onClick={() => openPicker(item.id)}
                                title={item.imageUrl ? 'Cambiar foto' : 'Subir foto'}
                                className={`ui-r-md ui-center ui-shrink-0 ui-fs-xl ui-clickable ${css.center4}`}
                              >
                                {item.imageUrl ? (
                                  <img src={item.imageUrl} alt="" className={css.image} />
                                ) : (
                                  <span>{item.emoji || '•'}</span>
                                )}
                              </div>
                              {!compact && (<>
                              <button
                                onClick={(e) => { e.stopPropagation(); openLibrary({ mode: 'pick', itemId: item.id }); }}
                                title="Elegir de la biblioteca"
                                className={`ui-shrink-0 ui-text-brand ui-clickable ${css.btn}`}
                              >
                                <Icon icon="lucide:images" />
                              </button>
                              {item.imageUrl && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleClearItemImage && handleClearItemImage(item.id); }}
                                  title="Quitar foto"
                                  className={`ui-shrink-0 ui-clickable ${css.btn2}`}
                                >
                                  <Icon icon="lucide:image-off" />
                                </button>
                              )}
                              </>)}
                              <div className={`ui-stack ${css.stackAddCategory}`}>
                                <span className={`ui-gap-2 ui-text-main ui-fw-bold ${css.text2} ${(compact) ? css.textOn : css.textOff}`}>
                                  <span style={compact
                                    ? { overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', whiteSpace: 'normal', wordBreak: 'break-word' }
                                    : { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                                  {item.isHidden && <HideBadge kind="register" t={t} />}
                                  {item.publicHidden && <HideBadge kind="public" t={t} />}
                                </span>
                                <div className={`ui-row ui-wrap ui-gap-2 ${css.rowBadgeRecipe}`}>
                                  <span className={`ui-fs-sm ui-fw-heavy ${css.text3}`}>{formatForDisplay(item.basePrice)}</span>
                                  <span className={`ui-r-round ui-shrink-0 ${css.text4}`} />
                                  {item.priceType === 'variable' && (
                                    <>
                                      <span className={`ui-text-brand ui-fs-xs ui-fw-bold ${css.recipeLinked}`}>{t('menu.badgeVariable') || 'Open Price'}</span>
                                      <span className={`ui-r-round ui-shrink-0 ${css.text4}`} />
                                    </>
                                  )}
                                  {item.inventoryMode === 'recipe' ? (
                                    <span className={`ui-fs-xs ui-fw-bold ${css.badgeRecipe}`}>{t('menu.badgeRecipe')}</span>
                                  ) : item.inventoryMode === 'standard' ? (
                                    <span className={`ui-fs-xs ui-fw-bold ${css.badgeStandard}`}>{t('menu.badgeStandard')}</span>
                                  ) : (
                                    <span className={`ui-text-muted ui-fs-xs ui-fw-bold ${css.recipeLinked}`}>{t('menu.badgeUntracked')}</span>
                                  )}
                                  {isMenuItemSoldOut(item, { inventory: inventoryItems || [], recipes: recipes || [] }) && (
                                    <span
                                      title={isLocalMode() ? t('menu.soldOutHintLocal') : t('menu.soldOutHint')}
                                      className={`ui-gap-1 ui-fs-xs ui-fw-bold ${css.badgeSoldOut}`}
                                    >
                                      <Icon icon="lucide:alert-circle" /> {t('menu.badgeSoldOut')}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="ui-flex ui-gap-2 ui-shrink-0" style={{ width: compact ? '100%' : undefined }}>
                              <button
                                onClick={() => handleToggleDrinkVisibility && handleToggleDrinkVisibility(category, item.id)}
                                className={`ui-border ui-r-md ui-row ui-clickable ${css.row} ${(item.isHidden) ? css.centerOn2 : css.Icon}`}
                                title={item.isHidden ? (t('menu.titleShowItem') || 'Show in register') : (t('menu.titleHideItem') || 'Hide from register')}
                              >
                                <Icon icon={item.isHidden ? 'lucide:eye-off' : 'lucide:eye'} />
                              </button>
                              <button
                                onClick={() => handleToggleDrinkPublicVisibility && handleToggleDrinkPublicVisibility(category, item.id)}
                                className={`ui-border ui-r-md ui-row ui-clickable ${css.row} ${(item.publicHidden) ? css.centerOn2 : css.Icon}`}
                                title={item.publicHidden ? (t('menu.titleShowItemPublic') || 'Show in public menu') : (t('menu.titleHideItemPublic') || 'Hide from public menu')}
                              >
                                <Icon icon={item.publicHidden ? 'lucide:lock' : 'lucide:globe'} />
                              </button>
                              {compact && (
                                <div className={css.box}>
                                  <OverflowMenu
                                    title={t('menu.moreActions') || 'Más acciones'}
                                    actions={[
                                      { icon: 'lucide:images', label: t('menu.titlePickFromLibrary'), onClick: () => openLibrary({ mode: 'pick', itemId: item.id }) },
                                      item.imageUrl && handleClearItemImage && { icon: 'lucide:image-off', label: t('menu.titleClearImage'), danger: true, onClick: () => handleClearItemImage(item.id) },
                                      !isLocalMode() && { icon: 'lucide:link', label: t('menu.titleCopyOrderLink'), onClick: () => copyOrderLink(item.id) },
                                      { icon: 'lucide:trash-2', label: t('menu.titleDeleteItem') || 'Eliminar', danger: true, onClick: () => handleDeleteDrink(category, item.id, item.name) },
                                    ]}
                                  />
                                </div>
                              )}
                              {!compact && !isLocalMode() && (
                                <button
                                  onClick={() => copyOrderLink(item.id)}
                                  className={`ui-border ui-r-md ui-row ui-text-brand ui-clickable ${css.row}`}
                                  title={t('menu.titleCopyOrderLink')}
                                >
                                  <Icon icon="lucide:link" />
                                </button>
                              )}
                              {!compact && (
                              <button onClick={() => handleDeleteDrink(category, item.id, item.name)} className={`ui-r-md ui-row ui-clickable ${css.row2}`}>
                                <Icon icon="lucide:trash-2" />
                              </button>
                              )}
                            </div>
                          </div>
                          {/* Bottom row: edit action buttons */}
                          <div className="ui-flex ui-gap-3">
                            <button
                              onClick={() => {
                                setEditingItemId(item.id);
                                setNewItemForm({
                                  ...newItemForm,
                                  category: category,
                                  name: item.name,
                                  price: String(fromCents(item.basePrice ?? 0)),
                                  priceType: item.priceType || 'fixed',
                                  emoji: item.emoji || '☕',
                                  ivaTreatment: item.ivaTreatment || 'tasa0',
                                  inventoryMode: item.inventoryMode || 'none',
                                  linkedWarehouseId: item.linkedWarehouseId || '',
                                  linkedRecipeId: item.linkedRecipeId || '',
                                  publicHidden: !!item.publicHidden,
                                  vendorId: item.vendorId || '',
                                  vendorUnitCost: item.vendorUnitCostCents ? String(fromCents(item.vendorUnitCostCents)) : '',
                                  vendorSplitType: item.vendorSplitType || ''
                                });
                                // Remember where to return after save/cancel, then
                                // scroll the editor form into view (scrollIntoView
                                // targets the real scroll parent, .admin-main).
                                returnToItemId.current = item.id;
                                editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                              className={`ui-border ui-r-md ui-center ui-gap-1 ui-grow ui-text-brand ui-fs-sm ui-fw-bold ui-clickable ${css.centerTitleEditDetails}`}
                              title={t('menu.titleEditDetails')}
                            >
                              <Icon icon="lucide:edit-3" className={css.Icon3} />
                              <span className={css.btnEditDetails}>{t('menu.btnEditDetails')}</span>
                            </button>
                            <button onClick={() => setEditingDrink({ categoryName: category, drink: item })} className={`ui-border ui-r-md ui-center ui-gap-1 ui-grow ui-text-brand ui-fs-sm ui-fw-bold ui-clickable ${css.centerTitleEditDetails}`}>
                              <Icon icon="lucide:settings-2" className={css.Icon3} />
                              <span className={css.btnEditDetails}>{t('menu.btnEditMods')}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
                );
              });
            })()}
          </div>
        </div>
      </div>

      {/* Snapshots live in the cloud database; local stores have none. */}
      {!isLocalMode() && <MenuHistoryPanel onAfterRestore={onMenuRestored} />}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
 className={css.input2}
        onChange={onFileSelected}
      />
      {cropSrc && (
        <ImageCropModal
          imageSrc={cropSrc}
          onConfirm={onCropConfirm}
          onCancel={() => { setCropSrc(null); setPendingItemId(null); }}
        />
      )}
      {library && (
        <AssetLibraryModal
          assets={assets}
          usageByPath={usageByPath}
          loading={assetsLoading}
          busy={assetsBusy}
          onSelect={library.mode === 'pick' ? onPickAsset : undefined}
          onUploadNew={() => openPicker(library.mode === 'pick' ? library.itemId : null)}
          onDelete={onDeleteAsset}
          onClose={() => setLibrary(null)}
        />
      )}
    </div>
  );
}

// Empty-picker shortcut to the Inventory / Recipes tab (form state lives in
// Admin, so it survives the round trip).

// Small pill marking whether a category/item is hidden from the Register
// (POS) or from the public menu — the two are now independent toggles.
function HideBadge({ kind, t }) {
  const isPublic = kind === 'public';
  const label = isPublic
    ? (t('menu.publicHiddenBadge') || 'public menu')
    : (t('menu.registerHiddenBadge') || 'register');
  const color = isPublic ? 'var(--color-purple)' : 'var(--text-muted)';
  return (
    <span className={`ui-r-pill ui-gap-1 ui-shrink-0 ui-fw-bold ${css.text5} ${(isPublic) ? css.textOn2 : css.textOff2}`} style={{ color }}>
      <Icon icon={isPublic ? 'lucide:lock' : 'lucide:eye-off'} className={css.Icon4} />
      {label}
    </span>
  );
}

export default MenuEditorTab;

const COMPACT_QUERY = '(max-width: 600px)';

function useCompactLayout() {
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia(COMPACT_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(COMPACT_QUERY);
    const onChange = (e) => setCompact(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return compact;
}

// "⋯" button with a small dropdown of secondary actions (falsy entries skipped).
// The menu renders in a portal so the category card's overflow can't clip it,
// and flips above the button when there's no room below.
function OverflowMenu({ actions, title }) {
  const items = actions.filter(Boolean);
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>
        <button
          title={title}
          aria-label={title}
          className={`ui-border ui-r-md ui-row ui-text-brand ui-clickable ${css.row}`}
        >
          <Icon icon="lucide:more-horizontal" />
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} collisionPadding={12}
          style={{ zIndex: 'var(--z-overlay)', minWidth: '200px', maxWidth: 'min(320px, var(--radix-dropdown-menu-content-available-width))', boxSizing: 'border-box', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', padding: '6px', display: 'flex', flexDirection: 'column' }}>
          {items.map((a, i) => (
            <Menu.Item
              key={i}
              onSelect={a.onClick}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: 'var(--r-sm)', cursor: 'pointer', color: a.danger ? '#e74c3c' : 'var(--text-main)', fontSize: '0.9rem', fontWeight: 600 }}
            >
              <Icon icon={a.icon} className={css.Icon3} />
              {a.label}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
