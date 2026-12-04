import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { isLocalMode } from '../../utils/appMode';
import { toCents, fromMillicents, formatForDisplay, formatMillicentsForDisplay } from '../../utils/moneyUtils';
import InfoTip from '../shared/InfoTip';

function RecipeBuilderTab({ recipes, activeRecipe, setActiveRecipe, handleCreateDraftRecipe, menuData, handleAddIngredient, handleUpdateIngredient, handleDeleteIngredient, handleDeleteRecipe, handleSaveRecipeToCloud, inventoryItems, handleAddItemDirect, showAlert }) {

  const [publishModal, setPublishModal] = useState(null);

  const openPublishModal = () => {
    if (!activeRecipe || activeRecipe.isDraft) {
      showAlert?.(t('recipe.alertSaveFirstTitle'), t('recipe.alertSaveFirstDesc'));
      return;
    }
    const availableCategories = Object.keys(menuData?.categories || {});
    setPublishModal({
      name: activeRecipe.name || '',
      price: '',
      emoji: '☕',
      category: availableCategories[0] || ''
    });
  };

  const submitPublishModal = () => {
    if (!publishModal) return;
    const { name, price, emoji, category } = publishModal;
    if (!category) return showAlert?.(t('recipe.alertMissingCatTitle'), t('recipe.alertMissingCatDesc'));
    if (!name.trim()) return showAlert?.(t('recipe.alertMissingNameTitle'), t('recipe.alertMissingNameDesc'));
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) return showAlert?.(t('recipe.alertInvalidPriceTitle'), t('recipe.alertInvalidPriceDesc'));
    if (!menuData.categories[category]) return showAlert?.(t('recipe.alertCatNotFoundTitle'), t('recipe.alertCatNotFoundDesc'));

    // eslint-disable-next-line react-hooks/purity
    const timestamp = Date.now();
    const newItem = {
      id: `${name.toLowerCase().replace(/\s+/g, '_')}_${timestamp}`,
      name: name.trim(),
      basePrice: toCents(parsedPrice),
      emoji: emoji || '☕',
      allowedModifiers: [],
      inventoryMode: 'recipe',
      linkedWarehouseId: '',
      linkedRecipeId: activeRecipe.id
    };

    handleAddItemDirect(category, newItem);
    setPublishModal(null);
    // Say where the new product now shows: always the register; the public
    // menu too unless this is a local install or the category is hidden there.
    const where = isLocalMode()
      ? 'recipe.alertPublishedLocal'
      : (menuData.publicHiddenCategories || []).includes(category)
        ? 'recipe.alertPublishedCatHidden'
        : 'recipe.alertPublishedDesc';
    showAlert?.(t('recipe.alertPublishedTitle'), t(where));
  };

  const { t } = useTranslation();

  // --- 1. ALPHABETICAL INVENTORY SORTING ---
  const sortedInventory = useMemo(() => {
    if (!inventoryItems) return [];
    return [...inventoryItems].sort((a, b) => a.name.localeCompare(b.name));
  }, [inventoryItems]);

  // --- 2. GLOBAL DYNAMIC MATH ENGINE ---
  const calculateLiveCost = (ingredients) => {
    const millicentSum = (ingredients || []).reduce((sum, ing) => {
      if (ing.isManual) {
        // Manual costs are entered as decimals, convert to millicents for uniform sum
        return sum + (parseFloat(ing.qty || 0) * parseFloat(ing.manualCostPerUnit || 0) * 10000);
      } else {
        const matchedItem = inventoryItems?.find(inv => inv.name === ing.name);
        const unitCost = matchedItem?.unit_cost || 0; // Strictly Millicents
        return sum + (parseFloat(ing.qty || 0) * unitCost);
      }
    }, 0);
    return fromMillicents(millicentSum); // Return as decimal dollars for easier UI math
  };

  let linkedMenuItemName = null;
  if (activeRecipe && menuData && menuData.categories) {
    const categoryList = Object.values(menuData.categories);
    for (const category of categoryList) {
      const itemsArray = Array.isArray(category) ? category : (Array.isArray(category?.items) ? category.items : []);
      const foundItem = itemsArray.find(item => String(item?.linkedRecipeId) === String(activeRecipe.id));
      if (foundItem) {
        linkedMenuItemName = foundItem.name;
        break;
      }
    }
  }

  return (
    <div className="admin-section fade-in">
      <div className="admin-section-header ui-flex ui-spread ui-wrap ui-gap-5" style={{ alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 className="ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: 0 }}>{t('recipe.title')}{' '}<InfoTip text={t('pageInfo.calculator')} section="calculator" /></h1>
          <p className="ui-text-muted ui-fs-lg" style={{ margin: '5px 0 0 0' }}>{t('recipe.subtitle')}</p>
        </div>
        <button
          onClick={handleCreateDraftRecipe}
          className="ui-r-md ui-row ui-gap-3 ui-fw-bold ui-clickable" style={{ padding: '12px 24px', background: 'var(--brand-color)', color: 'white', border: 'none', boxShadow: '0 4px 12px rgba(52, 152, 219, 0.2)' }}>
          <Icon icon="lucide:plus" />
          {t('recipe.btnNew')}
        </button>
      </div>

      <div className="admin-grid-responsive ui-flex ui-wrap ui-gap-8" style={{ alignItems: 'flex-start' }}>

        {/* LEFT: SAVED RECIPES LIST */}
        <div className="ui-card ui-stack ui-gap-4" style={{ flex: '1 1 320px', maxHeight: '75vh', overflowY: 'auto' }}>
          <h3 className="ui-sep-b ui-row ui-gap-3 ui-text-main ui-fs-lg" style={{ marginTop: 0, paddingBottom: '16px' }}>
            <Icon icon="lucide:book-open" style={{ color: 'var(--brand-color)' }} />
            {t('recipe.savedTitle')}
          </h3>

          {recipes.length === 0 && !activeRecipe && (
            <div className="ui-text-muted" style={{ padding: '40px 20px', textAlign: 'center' }}>
              <Icon icon="lucide:file-question" style={{ fontSize: '2.5rem', marginBottom: '12px', opacity: 0.3 }} />
              <p className="ui-fs-sm" style={{ margin: 0, fontStyle: 'italic' }}>{t('recipe.noRecipes')}</p>
            </div>
          )}

          {activeRecipe && activeRecipe.isDraft && (
            <button
              className="ui-r-lg ui-row ui-gap-4 ui-fw-bold ui-clickable" style={{ padding: '16px', background: 'var(--brand-color)', color: 'white', border: 'none', textAlign: 'left' }}
            >
              <Icon icon="lucide:pencil-line" />
              <span className="ui-flex-1" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{activeRecipe.name || t('recipe.draft')}</span>
            </button>
          )}

          {Array.isArray(recipes) && recipes.map(recipe => (
            <button
              key={recipe.id}
              onClick={() => setActiveRecipe(recipe)}
              className="ui-r-lg ui-row ui-spread ui-gap-4 ui-fw-bold ui-clickable" style={{ padding: '16px', background: activeRecipe?.id === recipe.id ? 'var(--brand-color)' : 'var(--bg-main)', color: activeRecipe?.id === recipe.id ? 'white' : 'var(--text-main)', border: `1px solid ${activeRecipe?.id === recipe.id ? 'var(--brand-color)' : 'var(--border)'}`, textAlign: 'left', transition: 'all 0.2s' }}
            >
              <span className="ui-flex-1" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{recipe.name}</span>
              <span className="ui-r-md ui-fs-sm" style={{ opacity: 0.9, background: activeRecipe?.id === recipe.id ? 'rgba(255,255,255,0.2)' : 'var(--bg-surface)', padding: '4px 10px' }}>
                {formatForDisplay(toCents(calculateLiveCost(recipe.ingredients)))}
              </span>
            </button>
          ))}
        </div>

        {/* RIGHT: DYNAMIC BUILDER */}
        {activeRecipe ? (
          <div className="ui-stack ui-gap-8" style={{ flex: '3 1 500px', minWidth: '300px' }}>

            {/* TOP HEADER SETTINGS */}
            <div className="ui-card ui-stack ui-gap-7">
              <div className="ui-gap-7" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <div className="ui-stack ui-gap-3">
                  <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                    <Icon icon="lucide:tag" style={{ color: 'var(--brand-color)' }} />
                    {t('recipe.labelName')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('recipe.placeholderName')}
                    value={activeRecipe.name}
                    onChange={(e) => setActiveRecipe({ ...activeRecipe, name: e.target.value })}
                    className="ui-border ui-r-md ui-text-main ui-fs-lg ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
                  />
                </div>

                <div className="ui-stack ui-gap-3">
                  <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                    <Icon icon="lucide:link" style={{ color: 'var(--brand-color)' }} />
                    {t('recipe.linkStatus')}
                  </label>
                  {linkedMenuItemName ? (
                    <div className="ui-r-md ui-row ui-gap-3 ui-fw-bold" style={{ padding: '14px', background: 'rgba(52, 152, 219, 0.05)', color: '#2980b9', border: '1px solid rgba(52, 152, 219, 0.2)' }}>
                      <Icon icon="lucide:check-circle-2" />
                      {t('recipe.linkedTo')} {linkedMenuItemName}
                    </div>
                  ) : (
                    <div className="ui-stack ui-gap-3">
                      <div className="ui-r-md ui-row ui-gap-3 ui-text-brand ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', border: '1px dashed var(--brand-color)' }}>
                        <Icon icon="lucide:sparkles" />
                        {t('recipe.notLinked')}
                      </div>
                      <button
                        onClick={openPublishModal}
                        disabled={activeRecipe.isDraft}
                        title={activeRecipe.isDraft ? t('recipe.publishDisabledTooltip') : t('recipe.publishEnabledTooltip')}
                        className="ui-r-md ui-center ui-gap-3 ui-fw-bold" style={{
                          padding: '12px 16px',
                          background: activeRecipe.isDraft ? 'var(--bg-main)' : 'var(--brand-color)',
                          color: activeRecipe.isDraft ? 'var(--text-muted)' : 'white',
                          border: 'none',
                          cursor: activeRecipe.isDraft ? 'not-allowed' : 'pointer',
                          opacity: activeRecipe.isDraft ? 0.6 : 1
                        }}
                      >
                        <Icon icon="lucide:plus-circle" />
                        {t('recipe.btnPublishToMenu')}
                      </button>
                    </div>
                  )}
                  <p className="ui-text-muted ui-fs-sm" style={{ marginTop: '4px', fontStyle: 'italic' }}>
                    {t('recipe.manageLinks')}
                  </p>
                </div>
              </div>
            </div>

            {/* INGREDIENTS LIST */}
            <div className="ui-card">
              <div className="ui-sep-b ui-row ui-spread ui-wrap ui-gap-4" style={{ marginBottom: '24px', paddingBottom: '16px' }}>
                <h3 className="ui-row ui-gap-4 ui-text-main" style={{ margin: 0 }}>
                  <Icon icon="lucide:list-ordered" style={{ color: 'var(--brand-color)' }} />
                  {t('recipe.cogsTitle')}
                </h3>
                <button onClick={handleAddIngredient} className="ui-r-md ui-row ui-gap-3 ui-fw-bold ui-clickable" style={{ padding: '10px 20px', background: 'rgba(52, 152, 219, 0.1)', color: '#3498db', border: '1px solid #3498db' }}>
                  <Icon icon="lucide:plus-circle" />
                  {t('recipe.btnAddRow')}
                </button>
              </div>

              <div className="ui-stack ui-gap-4">
                {(!activeRecipe.ingredients || activeRecipe.ingredients.length === 0) && (
                  <div className="ui-text-muted" style={{ padding: '40px 20px', textAlign: 'center' }}>
                    <Icon icon="lucide:layers" style={{ fontSize: '2.5rem', marginBottom: '12px', opacity: 0.3 }} />
                    <p style={{ margin: 0, fontStyle: 'italic' }}>{t('recipe.emptyIngredients')}</p>
                  </div>
                )}

                {Array.isArray(activeRecipe.ingredients) && activeRecipe.ingredients.map(ing => {
                  const isManual = ing.isManual || false;
                  const matchedWarehouseItem = !isManual ? inventoryItems?.find(inv => inv.name === ing.name) : null;

                  return (
                    <div key={ing.id} className="recipe-ingredient-row ui-r-lg" style={{ background: isManual ? 'rgba(155, 89, 182, 0.05)' : 'var(--bg-main)', padding: '12px', border: `1px solid ${isManual ? 'rgba(155, 89, 182, 0.2)' : 'var(--border)'}` }}>
                      <div className="rc-name ui-row ui-gap-3" style={{ minWidth: 0 }}>
                        <button
                          onClick={() => handleUpdateIngredient(ing.id, 'isManual', !isManual)}
                          title={isManual ? t('recipe.titleLiveInventory') : t('recipe.titleManualCost')}
                          className="ui-r-md ui-flex ui-clickable" style={{ padding: '10px', background: isManual ? '#9b59b6' : 'var(--bg-surface)', color: isManual ? 'white' : 'var(--text-muted)', border: isManual ? 'none' : '1px solid var(--border)' }}
                        >
                          <Icon icon={isManual ? 'lucide:database-backup' : 'lucide:database'} />
                        </button>

                        {isManual ? (
                          <input
                            type="text"
                            placeholder={t('recipe.placeholderTheoretical')}
                            value={ing.name || ''}
                            onChange={(e) => handleUpdateIngredient(ing.id, 'name', e.target.value)}
                            className="ui-r-md ui-flex-1 ui-text-main" style={{ padding: '12px', border: '1px solid #9b59b6', background: 'var(--bg-main)', outline: 'none' }}
                          />
                        ) : (
                          <select
                            value={ing.name}
                            onChange={(e) => handleUpdateIngredient(ing.id, 'name', e.target.value)}
                            className="ui-r-md ui-border ui-flex-1 ui-text-main ui-clickable" style={{ padding: '12px', background: 'var(--bg-main)', outline: 'none' }}
                          >
                            <option value="">{t('recipe.selectWarehouse')}</option>
                            {sortedInventory.map(invItem => (
                              <option key={invItem.id} value={invItem.name}>{invItem.name}</option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div className="rc-qty ui-r-md ui-row" style={{ background: 'var(--bg-surface)', border: `1px solid ${isManual ? '#9b59b6' : 'var(--border)'}`, overflow: 'hidden', minWidth: 0 }}>
                        <input
                          type="number"
                          placeholder={t('recipe.qty')}
                          value={ing.qty || ''}
                          onChange={(e) => handleUpdateIngredient(ing.id, 'qty', e.target.value)}
                          className="ui-text-main" style={{ width: '100%', padding: '12px', border: 'none', background: 'transparent', outline: 'none', textAlign: 'right' }}
                        />
                        <div className="ui-row ui-text-muted ui-fs-sm ui-fw-bold" style={{ padding: '0 10px', background: 'rgba(0,0,0,0.03)', height: '100%' }}>
                          {isManual ? (
                            <input
                              type="text"
                              placeholder={t('recipe.placeholderUnit')}
                              value={ing.manualUnit || ''}
                              onChange={(e) => handleUpdateIngredient(ing.id, 'manualUnit', e.target.value)}
                              className="ui-text-main ui-fs-sm" style={{ width: '40px', border: 'none', background: 'transparent', outline: 'none', textAlign: 'center' }}
                            />
                          ) : (
                            matchedWarehouseItem ? matchedWarehouseItem.unit : 'unit'
                          )}
                        </div>
                      </div>

                      {isManual ? (
                        <div className="rc-cost ui-r-md ui-row" style={{ background: 'var(--bg-surface)', border: '1px solid #9b59b6', paddingLeft: '10px', minWidth: 0 }}>
                          <span className="ui-fs-sm ui-fw-bold" style={{ color: '#9b59b6' }}>$</span>
                          <input
                            type="number"
                            step="0.01"
                            placeholder={t('recipe.placeholderCost')}
                            value={ing.manualCostPerUnit || ''}
                            onChange={(e) => handleUpdateIngredient(ing.id, 'manualCostPerUnit', e.target.value)}
                            className="ui-text-main" style={{ width: '100%', padding: '12px', border: 'none', background: 'transparent', outline: 'none' }}
                          />
                        </div>
                      ) : (
                        <div className="rc-cost ui-r-md ui-text-muted ui-fs-sm" style={{ padding: '12px', textAlign: 'center', background: 'rgba(0,0,0,0.02)' }}>
                          ${fromMillicents(matchedWarehouseItem?.unit_cost || 0)}
                        </div>
                      )}

                      <div className="rc-total ui-row ui-spread ui-gap-3" style={{ minWidth: 0 }}>
                        <div className="ui-r-md ui-border ui-flex-1 ui-text-main ui-fw-heavy" style={{ padding: '12px', background: 'var(--bg-main)', textAlign: 'right' }}>
                          {isManual
                            ? formatForDisplay(toCents(parseFloat(ing.qty || 0) * parseFloat(ing.manualCostPerUnit || 0)))
                            : formatMillicentsForDisplay(matchedWarehouseItem && ing.qty ? parseFloat(ing.qty) * (matchedWarehouseItem.unit_cost || 0) : 0)
                          }
                        </div>

                        <button onClick={() => handleDeleteIngredient(ing.id)} className="ui-r-md ui-flex ui-clickable" style={{ padding: '10px', background: 'rgba(231, 76, 60, 0.05)', color: '#e74c3c', border: 'none' }}>
                          <Icon icon="lucide:trash-2" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PROFIT ENGINE */}
            <div className="ui-gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
              <div className="ui-card ui-card--accent" style={{ '--accent': '#3498db' }}>
                <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '24px' }}>
                  <Icon icon="lucide:target" style={{ color: '#3498db' }} />
                  {t('recipe.targetFoodCost')}
                </h3>

                <div className="ui-stack ui-gap-6" style={{ marginBottom: '32px' }}>
                  <div className="ui-row ui-spread">
                    <span className="ui-text-main ui-fs-3xl ui-fw-heavy">{activeRecipe.target_margin || 25}%</span>
                  </div>
                  <input
                    type="range" min="10" max="60"
                    value={activeRecipe.target_margin || 25}
                    onChange={(e) => setActiveRecipe({ ...activeRecipe, target_margin: parseFloat(e.target.value) })}
                    className="ui-r-xxs" style={{ width: '100%', height: '8px', accentColor: '#3498db' }}
                  />
                </div>

                {(() => {
                  const liveTotalCost = calculateLiveCost(activeRecipe.ingredients);
                  const recommendedPrice = liveTotalCost > 0 ? liveTotalCost / ((activeRecipe.target_margin || 25) / 100) : 0;
                  const expectedProfit = recommendedPrice - liveTotalCost;
                  return (
                    <div className="ui-stack ui-gap-5">
                      <div className="ui-r-lg" style={{ padding: '20px', background: 'var(--bg-main)', textAlign: 'center' }}>
                        <p className="ui-text-muted ui-fs-xs ui-fw-bold" style={{ margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>{t('recipe.totalCogs')}</p>
                        <div className="ui-text-main ui-fs-xl ui-fw-heavy">{formatForDisplay(toCents(liveTotalCost))}</div>
                      </div>

                      <div className="ui-r-lg" style={{ padding: '24px', background: 'rgba(46, 204, 113, 0.05)', border: '1px solid rgba(46, 204, 113, 0.2)', textAlign: 'center' }}>
                        <p className="ui-fs-sm ui-fw-heavy" style={{ color: '#27ae60', margin: '0 0 4px 0' }}>{t('recipe.recPrice')}</p>
                        <div className="ui-fw-heavy" style={{ fontSize: '3rem', color: '#27ae60', letterSpacing: '-1px' }}>{formatForDisplay(toCents(recommendedPrice))}</div>
                        <div className="ui-center ui-gap-1 ui-fs-sm ui-fw-bold" style={{ color: '#27ae60', marginTop: '4px' }}>
                          <Icon icon="lucide:trending-up" />
                          {t('recipe.estProfit')} {formatForDisplay(toCents(expectedProfit))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* WHAT-IF NAPKIN MATH */}
              <div className="ui-card">
                <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '8px' }}>
                  <Icon icon="lucide:calculator" style={{ color: 'var(--brand-color)' }} />
                  {t('recipe.whatIfTitle')}
                </h3>
                <p className="ui-text-muted ui-fs-md" style={{ marginBottom: '24px' }}>{t('recipe.whatIfSubtitle')}</p>

                <div className="ui-r-lg ui-row" style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '0 16px', marginBottom: '24px' }}>
                  <span className="ui-text-muted ui-fs-xl ui-fw-bold">$</span>
                  <input
                    type="number" step="0.01" placeholder={t('recipe.customPricePlaceholder')}
                    value={activeRecipe.custom_price || ""}
                    onChange={(e) => setActiveRecipe({ ...activeRecipe, custom_price: e.target.value })}
                    className="ui-flex-1 ui-text-main ui-fs-xl ui-fw-heavy" style={{ padding: '16px', border: 'none', background: 'transparent', outline: 'none' }}
                  />
                </div>

                {activeRecipe.custom_price && parseFloat(activeRecipe.custom_price) > 0 ? (() => {
                  const liveTotalCost = calculateLiveCost(activeRecipe.ingredients);
                  const customPrice = parseFloat(activeRecipe.custom_price);
                  const netProfit = customPrice - liveTotalCost;
                  const foodCostPercentage = liveTotalCost > 0 ? ((liveTotalCost / customPrice) * 100).toFixed(1) : 0;
                  const grossMarginPercentage = netProfit > 0 ? ((netProfit / customPrice) * 100).toFixed(1) : 0;
                  return (
                    <div className="ui-r-lg" style={{ background: netProfit >= 0 ? 'rgba(26, 188, 156, 0.05)' : 'rgba(231, 76, 60, 0.05)', padding: '24px', border: `1px solid ${netProfit >= 0 ? 'rgba(26, 188, 156, 0.2)' : 'rgba(231, 76, 60, 0.2)'}` }}>
                      <div className="ui-row ui-spread" style={{ marginBottom: '16px', borderBottom: `1px dashed ${netProfit >= 0 ? '#1abc9c' : '#e74c3c'}`, paddingBottom: '12px' }}>
                        <span className="ui-text-main ui-fw-bold">{t('recipe.netProfitCup')}</span>
                        <span className="ui-fs-2xl ui-fw-heavy" style={{ color: netProfit >= 0 ? '#1abc9c' : '#e74c3c' }}>
                          {formatForDisplay(toCents(netProfit))}
                        </span>
                      </div>
                      <div className="ui-stack ui-gap-3">
                        <div className="ui-flex ui-spread">
                          <span className="ui-text-main ui-fs-md">{t('recipe.grossMargin')}</span>
                          <span className="ui-text-brand ui-fs-md ui-fw-heavy">{grossMarginPercentage}%</span>
                        </div>
                        <div className="ui-flex ui-spread">
                          <span className="ui-text-muted ui-fs-sm">{t('recipe.foodCost')}</span>
                          <span className="ui-text-muted ui-fs-sm ui-fw-bold">{foodCostPercentage}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })() : (
                  <div className="ui-r-lg ui-border ui-sep--dashed ui-text-muted ui-fs-sm" style={{ padding: '40px 20px', textAlign: 'center', background: 'var(--bg-main)' }}>
                    Enter a price to see margin analysis
                  </div>
                )}
              </div>
            </div>

            <div className="ui-flex ui-wrap ui-gap-5" style={{ justifyContent: 'flex-end', marginTop: '16px' }}>
              {!activeRecipe.isDraft && (
                <button onClick={() => handleDeleteRecipe(activeRecipe.id)} className="ui-r-lg ui-center ui-gap-3 ui-flex-1 ui-fw-bold ui-clickable" style={{ padding: '16px 24px', background: 'rgba(231, 76, 60, 0.05)', color: '#e74c3c', border: '1px solid rgba(231, 76, 60, 0.2)', transition: 'all 0.2s' }}>
                  <Icon icon="lucide:trash-2" />
                  {t('recipe.btnDelete')}
                </button>
              )}
              <button onClick={handleSaveRecipeToCloud} className="ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable" style={{ flex: '2', minWidth: '200px', padding: '16px 48px', background: '#27ae60', color: 'white', border: 'none', boxShadow: '0 8px 20px rgba(39, 174, 96, 0.2)' }}>
                <Icon icon="lucide:save" />
                {t('recipe.btnSave')}
              </button>
            </div>
          </div>
        ) : (
          <div className="ui-r-card ui-stack ui-gap-5 ui-flex-1 ui-text-muted" style={{ justifyContent: 'center', alignItems: 'center', background: 'var(--bg-surface)', minHeight: '500px', border: '1px dashed var(--border)', padding: 'var(--admin-padding)' }}>
            <div className="ui-r-round" style={{ background: 'var(--bg-main)', padding: '24px', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>
              <Icon icon="lucide:chef-hat" style={{ fontSize: '4rem', opacity: 0.2 }} />
            </div>
            <p className="ui-text-muted ui-fs-lg ui-fw-bold" style={{ textAlign: 'center' }}>
              {t('recipe.selectPrompt')}
            </p>
          </div>
        )}
      </div>

      {publishModal && (
        <div className="modal-overlay" style={{ zIndex: 'var(--z-dialog)' }} onClick={() => setPublishModal(null)}>
          <div
            className="modal-content fade-in"
            style={{ maxWidth: '460px', background: 'var(--bg-surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ui-row ui-gap-4" style={{ marginBottom: '20px' }}>
              <div className="ui-r-lg ui-center ui-text-brand" style={{ width: '48px', height: '48px', background: 'rgba(52, 152, 219, 0.1)' }}>
                <Icon icon="lucide:upload-cloud" style={{ fontSize: '1.6rem' }} />
              </div>
              <div>
                <h2 className="ui-text-main ui-fs-lg ui-fw-heavy" style={{ margin: 0 }}>{t('recipe.publishModalTitle')}</h2>
                <p className="ui-text-muted ui-fs-sm" style={{ margin: '2px 0 0 0' }}>
                  {t('recipe.publishModalSubtitlePrefix')} "{activeRecipe?.name}" {t('recipe.publishModalSubtitleSuffix')}
                </p>
              </div>
            </div>

            <div className="ui-stack ui-gap-5">
              <div className="ui-stack ui-gap-2">
                <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('recipe.publishLabelCategory')}</label>
                <select
                  value={publishModal.category}
                  onChange={(e) => setPublishModal({ ...publishModal, category: e.target.value })}
                  className="ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
                >
                  {Object.keys(menuData?.categories || {}).length === 0 && (
                    <option value="">{t('recipe.publishNoCategories')}</option>
                  )}
                  {Object.keys(menuData?.categories || {}).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="ui-gap-4" style={{ display: 'grid', gridTemplateColumns: '80px 1fr' }}>
                <div className="ui-stack ui-gap-2">
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('recipe.publishLabelIcon')}</label>
                  <input
                    type="text" maxLength="2"
                    value={publishModal.emoji}
                    onChange={(e) => setPublishModal({ ...publishModal, emoji: e.target.value })}
                    className="ui-r-md ui-border ui-text-main ui-fs-xl" style={{ width: '100%', padding: '14px', background: 'var(--bg-main)', textAlign: 'center', outline: 'none' }}
                  />
                </div>
                <div className="ui-stack ui-gap-2">
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('recipe.publishLabelName')}</label>
                  <input
                    type="text"
                    value={publishModal.name}
                    onChange={(e) => setPublishModal({ ...publishModal, name: e.target.value })}
                    className="ui-r-md ui-border ui-text-main ui-fw-bold" style={{ width: '100%', padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
                  />
                </div>
              </div>

              <div className="ui-stack ui-gap-2">
                <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('recipe.publishLabelPrice')}</label>
                <div style={{ position: 'relative' }}>
                  <span className="ui-text-muted ui-fw-bold" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }}>$</span>
                  <input
                    type="number" step="0.01" placeholder="0.00"
                    value={publishModal.price}
                    onChange={(e) => setPublishModal({ ...publishModal, price: e.target.value })}
                    className="ui-r-md ui-border ui-text-main ui-fs-lg ui-fw-heavy" style={{ width: '100%', padding: '14px 14px 14px 32px', background: 'var(--bg-main)', outline: 'none' }}
                  />
                </div>
              </div>
            </div>

            <div className="ui-flex ui-gap-4" style={{ justifyContent: 'flex-end', marginTop: '24px' }}>
              <button
                onClick={() => setPublishModal(null)}
                className="ui-r-md ui-flex-1 ui-text-main ui-fs-md ui-fw-bold ui-clickable" style={{ padding: '14px', background: 'transparent', border: '1px solid var(--border)' }}
              >
                {t('recipe.btnCancel')}
              </button>
              <button
                onClick={submitPublishModal}
                className="ui-r-md ui-center ui-gap-3 ui-flex-1 ui-fs-md ui-fw-heavy ui-clickable" style={{ padding: '14px', background: '#27ae60', color: 'white', border: 'none' }}
              >
                <Icon icon="lucide:plus-circle" />
                {t('recipe.btnPublish')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecipeBuilderTab;
