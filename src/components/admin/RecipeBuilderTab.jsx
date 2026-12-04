import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { isLocalMode } from '../../utils/appMode';
import { toCents, fromMillicents, formatForDisplay, formatMillicentsForDisplay } from '../../utils/moneyUtils';
import InfoTip from '../shared/InfoTip';
import s from './RecipeBuilderTab.module.css';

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
      <div className={`admin-section-header ui-flex ui-spread ui-wrap ui-gap-5 ${s.rowTitle}`}>
        <div>
          <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${s.title}`}>{t('recipe.title')}{' '}<InfoTip text={t('pageInfo.calculator')} section="calculator" /></h1>
          <p className={`ui-text-muted ui-fs-lg ${s.subtitle}`}>{t('recipe.subtitle')}</p>
        </div>
        <button
          onClick={handleCreateDraftRecipe}
          className={`ui-r-md ui-row ui-gap-3 ui-fw-bold ui-clickable ${s.btnNew}`}>
          <Icon icon="lucide:plus" />
          {t('recipe.btnNew')}
        </button>
      </div>

      <div className={`admin-grid-responsive ui-flex ui-wrap ui-gap-8 ${s.rowSavedTitle}`}>

        {/* LEFT: SAVED RECIPES LIST */}
        <div className={`ui-card ui-stack ui-gap-4 ${s.stackSavedTitle}`}>
          <h3 className={`ui-sep-b ui-row ui-gap-3 ui-text-main ui-fs-lg ${s.savedTitle}`}>
            <Icon icon="lucide:book-open" className={s.Icon} />
            {t('recipe.savedTitle')}
          </h3>

          {recipes.length === 0 && !activeRecipe && (
            <div className={`ui-text-muted ${s.boxNoRecipes}`}>
              <Icon icon="lucide:file-question" className={s.Icon2} />
              <p className={`ui-fs-sm ${s.noRecipes}`}>{t('recipe.noRecipes')}</p>
            </div>
          )}

          {activeRecipe && activeRecipe.isDraft && (
            <button
              className={`ui-r-lg ui-row ui-gap-4 ui-fw-bold ui-clickable ${s.row}`}
            >
              <Icon icon="lucide:pencil-line" />
              <span className={`ui-flex-1 ${s.row2}`}>{activeRecipe.name || t('recipe.draft')}</span>
            </button>
          )}

          {Array.isArray(recipes) && recipes.map(recipe => (
            <button
              key={recipe.id}
              onClick={() => setActiveRecipe(recipe)}
              className={`ui-r-lg ui-row ui-spread ui-gap-4 ui-fw-bold ui-clickable ${s.row3} ${(activeRecipe?.id === recipe.id) ? s.rowOn : s.rowOff} ${(activeRecipe?.id === recipe.id) ? s.rowOn3 : s.rowOff3}`}
            >
              <span className={`ui-flex-1 ${s.row2}`}>{recipe.name}</span>
              <span className={`ui-r-md ui-fs-sm ${s.text} ${(activeRecipe?.id === recipe.id) ? s.textOn : s.textOff}`}>
                {formatForDisplay(toCents(calculateLiveCost(recipe.ingredients)))}
              </span>
            </button>
          ))}
        </div>

        {/* RIGHT: DYNAMIC BUILDER */}
        {activeRecipe ? (
          <div className={`ui-stack ui-gap-8 ${s.stackLabelName}`}>

            {/* TOP HEADER SETTINGS */}
            <div className="ui-card ui-stack ui-gap-7">
              <div className={`ui-gap-7 ${s.boxLabelName}`}>
                <div className="ui-stack ui-gap-3">
                  <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                    <Icon icon="lucide:tag" className={s.Icon} />
                    {t('recipe.labelName')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('recipe.placeholderName')}
                    value={activeRecipe.name}
                    onChange={(e) => setActiveRecipe({ ...activeRecipe, name: e.target.value })}
                    className={`ui-border ui-r-md ui-text-main ui-fs-lg ui-fw-bold ${s.inputPlaceholderName}`}
                  />
                </div>

                <div className="ui-stack ui-gap-3">
                  <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                    <Icon icon="lucide:link" className={s.Icon} />
                    {t('recipe.linkStatus')}
                  </label>
                  {linkedMenuItemName ? (
                    <div className={`ui-r-md ui-row ui-gap-3 ui-fw-bold ${s.linkedTo}`}>
                      <Icon icon="lucide:check-circle-2" />
                      {t('recipe.linkedTo')} {linkedMenuItemName}
                    </div>
                  ) : (
                    <div className="ui-stack ui-gap-3">
                      <div className={`ui-r-md ui-row ui-gap-3 ui-text-brand ui-fw-bold ${s.notLinked}`}>
                        <Icon icon="lucide:sparkles" />
                        {t('recipe.notLinked')}
                      </div>
                      <button
                        onClick={openPublishModal}
                        disabled={activeRecipe.isDraft}
                        title={activeRecipe.isDraft ? t('recipe.publishDisabledTooltip') : t('recipe.publishEnabledTooltip')}
                        className={`ui-r-md ui-center ui-gap-3 ui-fw-bold ${s.btnPublishToMenu} ${(activeRecipe.isDraft) ? s.btnPublishToMenuOn : s.btnPublishToMenuOff}`}
                      >
                        <Icon icon="lucide:plus-circle" />
                        {t('recipe.btnPublishToMenu')}
                      </button>
                    </div>
                  )}
                  <p className={`ui-text-muted ui-fs-sm ${s.manageLinks}`}>
                    {t('recipe.manageLinks')}
                  </p>
                </div>
              </div>
            </div>

            {/* INGREDIENTS LIST */}
            <div className="ui-card">
              <div className={`ui-sep-b ui-row ui-spread ui-wrap ui-gap-4 ${s.rowCogsTitle}`}>
                <h3 className={`ui-row ui-gap-4 ui-text-main ${s.title}`}>
                  <Icon icon="lucide:list-ordered" className={s.Icon} />
                  {t('recipe.cogsTitle')}
                </h3>
                <button onClick={handleAddIngredient} className={`ui-r-md ui-row ui-gap-3 ui-fw-bold ui-clickable ${s.btnAddRow}`}>
                  <Icon icon="lucide:plus-circle" />
                  {t('recipe.btnAddRow')}
                </button>
              </div>

              <div className="ui-stack ui-gap-4">
                {(!activeRecipe.ingredients || activeRecipe.ingredients.length === 0) && (
                  <div className={`ui-text-muted ${s.boxNoRecipes}`}>
                    <Icon icon="lucide:layers" className={s.Icon2} />
                    <p className={s.noRecipes}>{t('recipe.emptyIngredients')}</p>
                  </div>
                )}

                {Array.isArray(activeRecipe.ingredients) && activeRecipe.ingredients.map(ing => {
                  const isManual = ing.isManual || false;
                  const matchedWarehouseItem = !isManual ? inventoryItems?.find(inv => inv.name === ing.name) : null;

                  return (
                    <div key={ing.id} className={`recipe-ingredient-row ui-r-lg ${s.boxPlaceholderTheoretical} ${(isManual) ? s.boxPlaceholderTheoreticalOn : s.boxPlaceholderTheoreticalOff} ${(isManual) ? s.boxPlaceholderTheoreticalOn2 : s.rowOff3}`}>
                      <div className={`rc-name ui-row ui-gap-3 ${s.rowPlaceholderTheoretical2}`}>
                        <button
                          onClick={() => handleUpdateIngredient(ing.id, 'isManual', !isManual)}
                          title={isManual ? t('recipe.titleLiveInventory') : t('recipe.titleManualCost')}
                          className={`ui-r-md ui-flex ui-clickable ${s.row4} ${(isManual) ? s.rowOn2 : s.rowOff2}`}
                        >
                          <Icon icon={isManual ? 'lucide:database-backup' : 'lucide:database'} />
                        </button>

                        {isManual ? (
                          <input
                            type="text"
                            placeholder={t('recipe.placeholderTheoretical')}
                            value={ing.name || ''}
                            onChange={(e) => handleUpdateIngredient(ing.id, 'name', e.target.value)}
                            className={`ui-r-md ui-flex-1 ui-text-main ${s.rowPlaceholderTheoretical}`}
                          />
                        ) : (
                          <select
                            value={ing.name}
                            onChange={(e) => handleUpdateIngredient(ing.id, 'name', e.target.value)}
                            className={`ui-r-md ui-border ui-flex-1 ui-text-main ui-clickable ${s.rowSelectWarehouse}`}
                          >
                            <option value="">{t('recipe.selectWarehouse')}</option>
                            {sortedInventory.map(invItem => (
                              <option key={invItem.id} value={invItem.name}>{invItem.name}</option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div className={`rc-qty ui-r-md ui-row ${s.rowQty} ${(isManual) ? s.rowQtyOn : s.rowOff3}`}>
                        <input
                          type="number"
                          placeholder={t('recipe.qty')}
                          value={ing.qty || ''}
                          onChange={(e) => handleUpdateIngredient(ing.id, 'qty', e.target.value)}
                          className={`ui-text-main ${s.inputQty}`}
                        />
                        <div className={`ui-row ui-text-muted ui-fs-sm ui-fw-bold ${s.rowPlaceholderUnit}`}>
                          {isManual ? (
                            <input
                              type="text"
                              placeholder={t('recipe.placeholderUnit')}
                              value={ing.manualUnit || ''}
                              onChange={(e) => handleUpdateIngredient(ing.id, 'manualUnit', e.target.value)}
                              className={`ui-text-main ui-fs-sm ${s.inputPlaceholderUnit}`}
                            />
                          ) : (
                            matchedWarehouseItem ? matchedWarehouseItem.unit : 'unit'
                          )}
                        </div>
                      </div>

                      {isManual ? (
                        <div className={`rc-cost ui-r-md ui-row ${s.rowPlaceholderCost}`}>
                          <span className={`ui-fs-sm ui-fw-bold ${s.text2}`}>$</span>
                          <input
                            type="number"
                            step="0.01"
                            placeholder={t('recipe.placeholderCost')}
                            value={ing.manualCostPerUnit || ''}
                            onChange={(e) => handleUpdateIngredient(ing.id, 'manualCostPerUnit', e.target.value)}
                            className={`ui-text-main ${s.inputPlaceholderCost}`}
                          />
                        </div>
                      ) : (
                        <div className={`rc-cost ui-r-md ui-text-muted ui-fs-sm ${s.box5}`}>
                          ${fromMillicents(matchedWarehouseItem?.unit_cost || 0)}
                        </div>
                      )}

                      <div className={`rc-total ui-row ui-spread ui-gap-3 ${s.rowPlaceholderTheoretical2}`}>
                        <div className={`ui-r-md ui-border ui-flex-1 ui-text-main ui-fw-heavy ${s.row5}`}>
                          {isManual
                            ? formatForDisplay(toCents(parseFloat(ing.qty || 0) * parseFloat(ing.manualCostPerUnit || 0)))
                            : formatMillicentsForDisplay(matchedWarehouseItem && ing.qty ? parseFloat(ing.qty) * (matchedWarehouseItem.unit_cost || 0) : 0)
                          }
                        </div>

                        <button onClick={() => handleDeleteIngredient(ing.id)} className={`ui-r-md ui-flex ui-clickable ${s.row6}`}>
                          <Icon icon="lucide:trash-2" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PROFIT ENGINE */}
            <div className={`ui-gap-8 ${s.boxTargetFoodCost}`}>
              <div className={`ui-card ui-card--accent ${s.boxTargetFoodCost2}`}>
                <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${s.targetFoodCost}`}>
                  <Icon icon="lucide:target" className={s.Icon3} />
                  {t('recipe.targetFoodCost')}
                </h3>

                <div className={`ui-stack ui-gap-6 ${s.stack}`}>
                  <div className="ui-row ui-spread">
                    <span className="ui-text-main ui-fs-3xl ui-fw-heavy">{activeRecipe.target_margin || 25}%</span>
                  </div>
                  <input
                    type="range" min="10" max="60"
                    value={activeRecipe.target_margin || 25}
                    onChange={(e) => setActiveRecipe({ ...activeRecipe, target_margin: parseFloat(e.target.value) })}
                    className={`ui-r-xxs ${s.input}`}
                  />
                </div>

                {(() => {
                  const liveTotalCost = calculateLiveCost(activeRecipe.ingredients);
                  const recommendedPrice = liveTotalCost > 0 ? liveTotalCost / ((activeRecipe.target_margin || 25) / 100) : 0;
                  const expectedProfit = recommendedPrice - liveTotalCost;
                  return (
                    <div className="ui-stack ui-gap-5">
                      <div className={`ui-r-lg ${s.boxTotalCogs}`}>
                        <p className={`ui-text-muted ui-fs-xs ui-fw-bold ${s.totalCogs}`}>{t('recipe.totalCogs')}</p>
                        <div className="ui-text-main ui-fs-xl ui-fw-heavy">{formatForDisplay(toCents(liveTotalCost))}</div>
                      </div>

                      <div className={`ui-r-lg ${s.boxRecPrice}`}>
                        <p className={`ui-fs-sm ui-fw-heavy ${s.recPrice}`}>{t('recipe.recPrice')}</p>
                        <div className={`ui-fw-heavy ${s.box}`}>{formatForDisplay(toCents(recommendedPrice))}</div>
                        <div className={`ui-center ui-gap-1 ui-fs-sm ui-fw-bold ${s.estProfit}`}>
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
                <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${s.whatIfTitle}`}>
                  <Icon icon="lucide:calculator" className={s.Icon} />
                  {t('recipe.whatIfTitle')}
                </h3>
                <p className={`ui-text-muted ui-fs-md ${s.whatIfSubtitle}`}>{t('recipe.whatIfSubtitle')}</p>

                <div className={`ui-r-lg ui-row ${s.rowCustomPricePlaceholder}`}>
                  <span className="ui-text-muted ui-fs-xl ui-fw-bold">$</span>
                  <input
                    type="number" step="0.01" placeholder={t('recipe.customPricePlaceholder')}
                    value={activeRecipe.custom_price || ""}
                    onChange={(e) => setActiveRecipe({ ...activeRecipe, custom_price: e.target.value })}
                    className={`ui-flex-1 ui-text-main ui-fs-xl ui-fw-heavy ${s.rowCustomPricePlaceholder2}`}
                  />
                </div>

                {activeRecipe.custom_price && parseFloat(activeRecipe.custom_price) > 0 ? (() => {
                  const liveTotalCost = calculateLiveCost(activeRecipe.ingredients);
                  const customPrice = parseFloat(activeRecipe.custom_price);
                  const netProfit = customPrice - liveTotalCost;
                  const foodCostPercentage = liveTotalCost > 0 ? ((liveTotalCost / customPrice) * 100).toFixed(1) : 0;
                  const grossMarginPercentage = netProfit > 0 ? ((netProfit / customPrice) * 100).toFixed(1) : 0;
                  return (
                    <div className={`ui-r-lg ${s.boxNetProfitCup} ${(netProfit >= 0) ? s.boxNetProfitCupOn : s.boxNetProfitCupOff} ${(netProfit >= 0) ? s.boxNetProfitCupOn2 : s.boxNetProfitCupOff2}`}>
                      <div className={`ui-row ui-spread ${s.rowNetProfitCup} ${(netProfit >= 0) ? s.rowNetProfitCupOn : s.rowNetProfitCupOff}`}>
                        <span className="ui-text-main ui-fw-bold">{t('recipe.netProfitCup')}</span>
                        <span className={`ui-fs-2xl ui-fw-heavy ${(netProfit >= 0) ? s.textOn2 : s.textOff2}`}>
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
                  <div className={`ui-r-lg ui-border ui-sep--dashed ui-text-muted ui-fs-sm ${s.box2}`}>
                    Enter a price to see margin analysis
                  </div>
                )}
              </div>
            </div>

            <div className={`ui-flex ui-wrap ui-gap-5 ${s.rowBtnDelete}`}>
              {!activeRecipe.isDraft && (
                <button onClick={() => handleDeleteRecipe(activeRecipe.id)} className={`ui-r-lg ui-center ui-gap-3 ui-flex-1 ui-fw-bold ui-clickable ${s.btnDelete}`}>
                  <Icon icon="lucide:trash-2" />
                  {t('recipe.btnDelete')}
                </button>
              )}
              <button onClick={handleSaveRecipeToCloud} className={`ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${s.btnSave}`}>
                <Icon icon="lucide:save" />
                {t('recipe.btnSave')}
              </button>
            </div>
          </div>
        ) : (
          <div className={`ui-r-card ui-stack ui-gap-5 ui-flex-1 ui-text-muted ${s.stackSelectPrompt}`}>
            <div className={`ui-r-round ${s.box3}`}>
              <Icon icon="lucide:chef-hat" className={s.Icon4} />
            </div>
            <p className={`ui-text-muted ui-fs-lg ui-fw-bold ${s.selectPrompt}`}>
              {t('recipe.selectPrompt')}
            </p>
          </div>
        )}
      </div>

      {publishModal && (
        <div className={`modal-overlay ${s.boxPublishModalTitle}`} onClick={() => setPublishModal(null)}>
          <div
            className={`modal-content fade-in ${s.boxPublishModalTitle2}`}

            onClick={(e) => e.stopPropagation()}
          >
            <div className={`ui-row ui-gap-4 ${s.rowPublishModalTitle}`}>
              <div className={`ui-r-lg ui-center ui-text-brand ${s.center}`}>
                <Icon icon="lucide:upload-cloud" className={s.Icon5} />
              </div>
              <div>
                <h2 className={`ui-text-main ui-fs-lg ui-fw-heavy ${s.title}`}>{t('recipe.publishModalTitle')}</h2>
                <p className={`ui-text-muted ui-fs-sm ${s.publishModalSubtitlePrefix}`}>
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
                  className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${s.inputPlaceholderName}`}
                >
                  {Object.keys(menuData?.categories || {}).length === 0 && (
                    <option value="">{t('recipe.publishNoCategories')}</option>
                  )}
                  {Object.keys(menuData?.categories || {}).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className={`ui-gap-4 ${s.boxPublishLabelIcon}`}>
                <div className="ui-stack ui-gap-2">
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('recipe.publishLabelIcon')}</label>
                  <input
                    type="text" maxLength="2"
                    value={publishModal.emoji}
                    onChange={(e) => setPublishModal({ ...publishModal, emoji: e.target.value })}
                    className={`ui-r-md ui-border ui-text-main ui-fs-xl ${s.input2}`}
                  />
                </div>
                <div className="ui-stack ui-gap-2">
                  <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('recipe.publishLabelName')}</label>
                  <input
                    type="text"
                    value={publishModal.name}
                    onChange={(e) => setPublishModal({ ...publishModal, name: e.target.value })}
                    className={`ui-r-md ui-border ui-text-main ui-fw-bold ${s.input3}`}
                  />
                </div>
              </div>

              <div className="ui-stack ui-gap-2">
                <label className="ui-text-muted ui-fs-sm ui-fw-bold">{t('recipe.publishLabelPrice')}</label>
                <div className={s.box4}>
                  <span className={`ui-text-muted ui-fw-bold ${s.text3}`}>$</span>
                  <input
                    type="number" step="0.01" placeholder="0.00"
                    value={publishModal.price}
                    onChange={(e) => setPublishModal({ ...publishModal, price: e.target.value })}
                    className={`ui-r-md ui-border ui-text-main ui-fs-lg ui-fw-heavy ${s.input4}`}
                  />
                </div>
              </div>
            </div>

            <div className={`ui-flex ui-gap-4 ${s.rowBtnCancel}`}>
              <button
                onClick={() => setPublishModal(null)}
                className={`ui-r-md ui-flex-1 ui-text-main ui-fs-md ui-fw-bold ui-clickable ${s.btnCancel}`}
              >
                {t('recipe.btnCancel')}
              </button>
              <button
                onClick={submitPublishModal}
                className={`ui-r-md ui-center ui-gap-3 ui-flex-1 ui-fs-md ui-fw-heavy ui-clickable ${s.btnPublish}`}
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
