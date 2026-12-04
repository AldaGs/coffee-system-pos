import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { toCents, formatForDisplay } from '../../utils/moneyUtils';
import InfoTip from '../shared/InfoTip';
import css from './DiscountsTab.module.css';

const DOW = [0, 1, 2, 3, 4, 5, 6];

// Shared inline styles kept terse so the JSX below stays readable.

// Collapsible optional section; shows how many options inside are set so nothing hides silently.
function Section({ icon, title, count, children }) {
  return (
    <details className={`${css.section} ${css.details}`}>
      <summary className={`${css.sectionTitle} ${css.summary}`}>
        <Icon icon={icon} /> {title}
        {count > 0 && <span className={`ui-r-pill ui-fs-xs ${css.text}`}>{count}</span>}
        <Icon icon="lucide:chevron-down" className={css.Icon} />
      </summary>
      <div className={`ui-stack ui-gap-5 ${css.stack}`}>{children}</div>
    </details>
  );
}

function DiscountsTab({ menuData, newRule, setNewRule, handleAddDiscountRule, handleToggleDiscountRule, handleDeleteDiscountRule, showAlert, showConfirm }) {
  const { t } = useTranslation();

  const allItems = Object.entries(menuData.categories || {}).flatMap(([cat, items]) =>
    (items || []).map(item => ({ ...item, cat }))
  );

  const patch = (fields) => setNewRule({ ...newRule, ...fields });
  const isBogo = newRule.kind === 'buyXgetY';
  const isCombo = newRule.kind === 'comboPrice';

  // --- required-items editor helpers ---
  const addRequiredItem = () => patch({ requiredItems: [...(newRule.requiredItems || []), { name: '', minQty: 1 }] });
  const updateRequiredItem = (idx, field, value) => {
    const next = (newRule.requiredItems || []).map((r, i) => i === idx ? { ...r, [field]: value } : r);
    patch({ requiredItems: next });
  };
  const removeRequiredItem = (idx) => patch({ requiredItems: (newRule.requiredItems || []).filter((_, i) => i !== idx) });

  // --- combo-items editor helpers ---
  const addComboItem = () => patch({ comboItems: [...(newRule.comboItems || []), { name: '', qty: 1 }] });
  const updateComboItem = (idx, field, value) => {
    const next = (newRule.comboItems || []).map((r, i) => i === idx ? { ...r, [field]: value } : r);
    patch({ comboItems: next });
  };
  const removeComboItem = (idx) => patch({ comboItems: (newRule.comboItems || []).filter((_, i) => i !== idx) });

  const countSet = (...vals) => vals.filter(v => (Array.isArray(v) ? v.length : v && v !== 'any')).length;

  const toggleDay = (d) => {
    const days = newRule.days || [];
    patch({ days: days.includes(d) ? days.filter(x => x !== d) : [...days, d].sort() });
  };

  const handleSubmit = () => {
    if (!newRule.name) return showAlert(t('disc.alertError'), t('disc.alertErrorDesc'));

    let reward;
    if (isBogo) {
      const buyQty = parseInt(newRule.buyQty, 10);
      const payQty = parseInt(newRule.payQty, 10);
      if (!newRule.bogoItem || isNaN(buyQty) || isNaN(payQty) || buyQty < 1 || payQty < 0 || payQty >= buyQty) {
        return showAlert(t('disc.alertError'), t('disc.alertBogoDesc'));
      }
      reward = { kind: 'buyXgetY', bogoItem: newRule.bogoItem, buyQty, payQty };
    } else if (isCombo) {
      const comboItems = (newRule.comboItems || []).filter(c => c.name).map(c => ({ name: c.name, qty: Math.max(1, parseInt(c.qty, 10) || 1) }));
      if (comboItems.length < 1 || !newRule.comboPrice) {
        return showAlert(t('disc.alertError'), t('disc.alertComboDesc'));
      }
      reward = { kind: 'comboPrice', comboItems, comboPrice: toCents(newRule.comboPrice) };
    } else {
      if (!newRule.value || (newRule.targetType === 'item' && !newRule.targetValue)) {
        return showAlert(t('disc.alertError'), t('disc.alertErrorDesc'));
      }
      const val = newRule.type === 'percentage' ? parseFloat(newRule.value) : toCents(newRule.value);
      reward = { kind: 'standard', type: newRule.type, value: val, targetType: newRule.targetType, targetValue: newRule.targetValue };
    }

    // Build conditions, omitting empties so simple rules stay clean.
    const conditions = {};
    const reqItems = (newRule.requiredItems || []).filter(r => r.name).map(r => ({ name: r.name, minQty: Math.max(1, parseInt(r.minQty, 10) || 1) }));
    if (reqItems.length) conditions.requiredItems = reqItems;
    if (newRule.minSubtotal) conditions.minSubtotal = toCents(newRule.minSubtotal);
    if (newRule.customer && newRule.customer !== 'any') conditions.customer = newRule.customer;
    if ((newRule.days || []).length) conditions.days = newRule.days;
    if (newRule.startDate) conditions.startDate = newRule.startDate;
    if (newRule.endDate) conditions.endDate = newRule.endDate;
    if (newRule.startTime) conditions.startTime = newRule.startTime;
    if (newRule.endTime) conditions.endTime = newRule.endTime;

    // Usage caps, omitted when unset.
    const caps = {};
    if (newRule.maxRedemptions) caps.maxRedemptions = Math.max(1, parseInt(newRule.maxRedemptions, 10) || 0);
    if (newRule.maxPerDay) caps.maxPerDay = Math.max(1, parseInt(newRule.maxPerDay, 10) || 0);
    if (newRule.maxBudget) caps.maxBudget = toCents(newRule.maxBudget);

    handleAddDiscountRule({
      id: Date.now(),
      name: newRule.name,
      isActive: true,
      trigger: newRule.trigger || 'auto',
      ...(newRule.code && newRule.code.trim() ? { code: newRule.code.trim() } : {}),
      ...reward,
      ...(Object.keys(conditions).length ? { conditions } : {}),
      ...(Object.keys(caps).length ? { caps } : {}),
      ...(newRule.maxDiscount ? { maxDiscount: toCents(newRule.maxDiscount) } : {}),
      priority: parseInt(newRule.priority, 10) || 0,
      allowStack: !!newRule.allowStack,
      ...(newRule.requireApproval ? { requireApproval: true } : {}),
      usage: newRule.usage || 'recurring',
    });

    setNewRule({
      name: '', trigger: 'auto', code: '', kind: 'standard', type: 'percentage', value: '', targetType: 'cart', targetValue: '',
      bogoItem: '', buyQty: 2, payQty: 1, comboItems: [], comboPrice: '', requiredItems: [], minSubtotal: '', customer: 'any',
      days: [], startDate: '', endDate: '', startTime: '', endTime: '',
      maxRedemptions: '', maxPerDay: '', maxBudget: '', maxDiscount: '', priority: 0, allowStack: false, requireApproval: false, usage: 'recurring',
    });
    showAlert(t('disc.alertSuccess'), t('disc.alertSuccessDesc'));
  };

  return (
    <div className="admin-section fade-in">
      <div className={`admin-section-header ${css.boxTitle}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.title}`}>{t('disc.title')}{' '}<InfoTip text={t('pageInfo.discounts')} section="discounts" /></h1>
        <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>{t('disc.subtitle')}</p>
      </div>

      <div className={`admin-grid-responsive ui-gap-8 ${css.boxCreateTitle}`}>

        {/* CREATE RULE SECTION */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.createTitle}`}>
            <Icon icon="lucide:ticket-plus" className={css.Icon2} />
            {t('disc.createTitle')}
          </h3>
          <div className="ui-stack ui-gap-6">

            {/* Name */}
            <div className="ui-stack ui-gap-3">
              <label className={css.label}>{t('disc.labelName')}</label>
              <input type="text" placeholder={t('disc.placeholderName')} value={newRule.name}
                onChange={(e) => patch({ name: e.target.value })} className={css.input} />
            </div>

            {/* Trigger: automatic vs cashier-applied */}
            <div className="ui-stack ui-gap-3">
              <label className={css.label}>{t('disc.triggerLabel')}</label>
              <div className="ui-flex ui-wrap ui-gap-4">
                {[{ v: 'auto', label: t('disc.triggerAuto'), icon: 'lucide:zap' }, { v: 'manual', label: t('disc.triggerManual'), icon: 'lucide:hand' }].map(opt => (
                  <button key={opt.v} onClick={() => patch({ trigger: opt.v })}
                    className={`ui-r-md ui-center ui-gap-2 ui-fs-sm ui-fw-bold ui-clickable ${css.center} ${((newRule.trigger || 'auto') === opt.v) ? css.centerOn : css.centerOff} ${((newRule.trigger || 'auto') === opt.v) ? css.centerOn4 : css.centerOff4}`}>
                    <Icon icon={opt.icon} /> {opt.label}
                  </button>
                ))}
              </div>
              {newRule.trigger === 'manual' && <span className="ui-text-muted ui-fs-xs">{t('disc.triggerManualHint')}</span>}
            </div>

            {/* Coupon code (optional) */}
            <div className="ui-stack ui-gap-3">
              <label className={`${css.label} ${css.codeLabel}`}><Icon icon="lucide:tag" /> {t('disc.codeLabel')}</label>
              <input type="text" placeholder={t('disc.codePlaceholder')} value={newRule.code} onChange={(e) => patch({ code: e.target.value })} className={`${css.input} ${css.inputCodePlaceholder}`} />
              {newRule.code && newRule.code.trim() && <span className="ui-text-muted ui-fs-xs">{t('disc.codeHint')}</span>}
            </div>

            {/* Reward kind selector */}
            <div className="ui-stack ui-gap-3">
              <label className={css.label}>{t('disc.rewardKind')}</label>
              <div className="ui-flex ui-wrap ui-gap-4">
                {[{ k: 'standard', label: t('disc.kindStandard'), icon: 'lucide:percent' }, { k: 'buyXgetY', label: t('disc.kindBogo'), icon: 'lucide:gift' }, { k: 'comboPrice', label: t('disc.kindCombo'), icon: 'lucide:package' }].map(opt => (
                  <button key={opt.k} onClick={() => patch({ kind: opt.k })}
                    className={`ui-r-md ui-center ui-gap-2 ui-fs-sm ui-fw-bold ui-clickable ${css.center} ${(newRule.kind === opt.k) ? css.centerOn : css.centerOff} ${(newRule.kind === opt.k) ? css.centerOn4 : css.centerOff4}`}>
                    <Icon icon={opt.icon} /> {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Standard reward fields */}
            {!isBogo && !isCombo && (
              <div className="fade-in ui-stack ui-gap-6">
                <div className={`ui-gap-4 ${css.boxLabelType}`}>
                  <div className="ui-stack ui-gap-3">
                    <label className={css.label}>{t('disc.labelType')}</label>
                    <select value={newRule.type} onChange={(e) => patch({ type: e.target.value })} className={`${css.input} ${css.selectTypePerc}`}>
                      <option value="percentage">{t('disc.typePerc')}</option>
                      <option value="flat">{t('disc.typeFlat')}</option>
                    </select>
                  </div>
                  <div className="ui-stack ui-gap-3">
                    <label className={css.label}>{t('disc.labelValue')}</label>
                    <div className={css.boxPlaceholderValue}>
                      <span className={`ui-text-muted ui-fw-bold ${css.text2}`}>
                        {newRule.type === 'percentage' ? '%' : '$'}
                      </span>
                      <input type="number" placeholder={t('disc.placeholderValue')} value={newRule.value}
                        onChange={(e) => patch({ value: e.target.value })}
                        className={`${css.input} ${css.inputPlaceholderValue}`} />
                    </div>
                  </div>
                </div>

                <div className="ui-stack ui-gap-3">
                  <label className="ui-row ui-gap-3 ui-text-main ui-fs-sm ui-fw-bold">
                    <Icon icon="lucide:target" className={css.Icon2} />
                    {t('disc.applyTo')}
                  </label>
                  <select value={newRule.targetType} onChange={(e) => patch({ targetType: e.target.value, targetValue: '' })} className={`${css.input} ${css.selectTypePerc}`}>
                    <option value="cart">{t('disc.targetCart')}</option>
                    <option value="item">{t('disc.targetItem')}</option>
                  </select>
                </div>

                {newRule.targetType === 'item' && (
                  <div className="fade-in ui-stack ui-gap-3">
                    <label className={css.label}>{t('disc.selectItem')}</label>
                    <select value={newRule.targetValue} onChange={(e) => patch({ targetValue: e.target.value })} className={`${css.input} ${css.selectTypePerc}`}>
                      <option value="">{t('disc.selectItemPlaceholder')}</option>
                      {allItems.map(item => <option key={item.id} value={item.name}>{item.name} ({item.cat})</option>)}
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* Buy X get Y reward fields */}
            {isBogo && (
              <div className="fade-in ui-stack ui-gap-5">
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.bogoItem')}</label>
                  <select value={newRule.bogoItem} onChange={(e) => patch({ bogoItem: e.target.value })} className={`${css.input} ${css.selectTypePerc}`}>
                    <option value="">{t('disc.selectItemPlaceholder')}</option>
                    {allItems.map(item => <option key={item.id} value={item.name}>{item.name} ({item.cat})</option>)}
                  </select>
                </div>
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.bogoPresets')}</label>
                  <div className="ui-flex ui-wrap ui-gap-4">
                    {[{ b: 2, p: 1, l: '2x1' }, { b: 3, p: 2, l: '3x2' }].map(preset => (
                      <button key={preset.l} onClick={() => patch({ buyQty: preset.b, payQty: preset.p })}
                        className={`ui-r-md ui-text-main ui-fw-heavy ui-clickable ${css.btn} ${(newRule.buyQty == preset.b && newRule.payQty == preset.p) ? css.btnOn : css.btnOff} ${(newRule.buyQty == preset.b && newRule.payQty == preset.p) ? css.centerOn4 : css.centerOff4}`}>
                        {preset.l}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={`ui-gap-4 ${css.boxLabelType}`}>
                  <div className="ui-stack ui-gap-3">
                    <label className={css.label}>{t('disc.bogoBuy')}</label>
                    <input type="number" min="1" value={newRule.buyQty} onChange={(e) => patch({ buyQty: e.target.value })} className={`${css.input} ${css.input3}`} />
                  </div>
                  <div className="ui-stack ui-gap-3">
                    <label className={css.label}>{t('disc.bogoPay')}</label>
                    <input type="number" min="0" value={newRule.payQty} onChange={(e) => patch({ payQty: e.target.value })} className={`${css.input} ${css.input3}`} />
                  </div>
                </div>
                <p className={`ui-text-muted ui-fs-sm ${css.title}`}>
                  {Math.max(0, (parseInt(newRule.buyQty, 10) || 0) - (parseInt(newRule.payQty, 10) || 0))} {t('disc.bogoHintFree')}
                </p>
              </div>
            )}

            {/* Combo price reward fields */}
            {isCombo && (
              <div className="fade-in ui-stack ui-gap-5">
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.comboItems')}</label>
                  {(newRule.comboItems || []).map((c, idx) => (
                    <div key={idx} className="ui-row ui-gap-3">
                      <select value={c.name} onChange={(e) => updateComboItem(idx, 'name', e.target.value)} className={`${css.input} ${css.selectSelectItemPlaceholder}`}>
                        <option value="">{t('disc.selectItemPlaceholder')}</option>
                        {allItems.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                      </select>
                      <input type="number" min="1" title={t('disc.minQtyShort')} value={c.qty} onChange={(e) => updateComboItem(idx, 'qty', e.target.value)} className={`${css.input} ${css.inputMinQtyShort}`} />
                      <button onClick={() => removeComboItem(idx)} className={`ui-r-md ui-shrink-0 ui-clickable ${css.btn2}`}>
                        <Icon icon="lucide:x" />
                      </button>
                    </div>
                  ))}
                  <button onClick={addComboItem} className={`ui-r-md ui-border ui-sep--dashed ui-center ui-gap-2 ui-text-brand ui-fw-bold ui-clickable ${css.addComboItem}`}>
                    <Icon icon="lucide:plus" /> {t('disc.addComboItem')}
                  </button>
                </div>
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.comboPrice')}</label>
                  <input type="number" min="0" step="0.01" placeholder={t('disc.minSubtotalPlaceholder')} value={newRule.comboPrice} onChange={(e) => patch({ comboPrice: e.target.value })} className={`${css.input} ${css.input3}`} />
                </div>
              </div>
            )}

            {/* CONDITIONS */}
            <p className={`${css.label} ${css.moreOptions}`}>{t('disc.moreOptions')}</p>
            <Section icon="lucide:sliders-horizontal" title={t('disc.conditionsTitle')} count={countSet(newRule.requiredItems, newRule.minSubtotal, newRule.customer)}>
              <p className={`ui-text-muted ui-fs-xs ${css.title}`}>{t('disc.conditionsHint')}</p>

              <div className="ui-stack ui-gap-3">
                <label className={css.label}>{t('disc.requiredItems')}</label>
                {(newRule.requiredItems || []).map((req, idx) => (
                  <div key={idx} className="ui-row ui-gap-3">
                    <select value={req.name} onChange={(e) => updateRequiredItem(idx, 'name', e.target.value)} className={`${css.input} ${css.selectSelectItemPlaceholder}`}>
                      <option value="">{t('disc.selectItemPlaceholder')}</option>
                      {allItems.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                    </select>
                    <input type="number" min="1" title={t('disc.minQtyShort')} value={req.minQty} onChange={(e) => updateRequiredItem(idx, 'minQty', e.target.value)} className={`${css.input} ${css.inputMinQtyShort}`} />
                    <button onClick={() => removeRequiredItem(idx)} className={`ui-r-md ui-shrink-0 ui-clickable ${css.btn2}`}>
                      <Icon icon="lucide:x" />
                    </button>
                  </div>
                ))}
                <button onClick={addRequiredItem} className={`ui-r-md ui-border ui-sep--dashed ui-center ui-gap-2 ui-text-brand ui-fw-bold ui-clickable ${css.addComboItem}`}>
                  <Icon icon="lucide:plus" /> {t('disc.addRequiredItem')}
                </button>
              </div>

              <div className="ui-stack ui-gap-3">
                <label className={css.label}>{t('disc.minSubtotal')}</label>
                <input type="number" min="0" step="0.01" placeholder={t('disc.minSubtotalPlaceholder')} value={newRule.minSubtotal} onChange={(e) => patch({ minSubtotal: e.target.value })} className={css.input} />
              </div>

              <div className="ui-stack ui-gap-3">
                <label className={`${css.label} ${css.codeLabel}`}><Icon icon="lucide:heart-handshake" /> {t('disc.customerLabel')}</label>
                <select value={newRule.customer || 'any'} onChange={(e) => patch({ customer: e.target.value })} className={`${css.input} ${css.selectTypePerc}`}>
                  <option value="any">{t('disc.customerAny')}</option>
                  <option value="member">{t('disc.customerMember')}</option>
                  <option value="nonmember">{t('disc.customerNonmember')}</option>
                </select>
              </div>
            </Section>

            {/* SCHEDULE */}
            <Section icon="lucide:calendar-clock" title={t('disc.scheduleTitle')} count={countSet(newRule.days, newRule.startDate, newRule.endDate, newRule.startTime, newRule.endTime)}>
              <div className="ui-stack ui-gap-3">
                <label className={css.label}>{t('disc.days')}</label>
                <div className="ui-flex ui-wrap ui-gap-2">
                  {DOW.map(d => {
                    const on = (newRule.days || []).includes(d);
                    return (
                      <button key={d} onClick={() => toggleDay(d)}
                        className={`ui-r-md ui-fs-sm ui-fw-bold ui-clickable ${css.btn3} ${(on) ? css.btnOn2 : css.btnOff2} ${(on) ? css.centerOn4 : css.centerOff4}`}>
                        {t(`disc.dow${d}`)}
                      </button>
                    );
                  })}
                </div>
                {(newRule.days || []).length === 0 && <span className="ui-text-muted ui-fs-xs">{t('disc.anyDay')}</span>}
              </div>
              <div className={`ui-gap-4 ${css.boxLabelType}`}>
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.dateFrom')}</label>
                  <input type="date" value={newRule.startDate} onChange={(e) => patch({ startDate: e.target.value })} className={css.input} />
                </div>
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.dateTo')}</label>
                  <input type="date" value={newRule.endDate} onChange={(e) => patch({ endDate: e.target.value })} className={css.input} />
                </div>
              </div>
              <div className={`ui-gap-4 ${css.boxLabelType}`}>
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.timeFrom')}</label>
                  <input type="time" value={newRule.startTime} onChange={(e) => patch({ startTime: e.target.value })} className={css.input} />
                </div>
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.timeTo')}</label>
                  <input type="time" value={newRule.endTime} onChange={(e) => patch({ endTime: e.target.value })} className={css.input} />
                </div>
              </div>
            </Section>

            {/* LIMITS (usage caps & budget) */}
            <Section icon="lucide:gauge" title={t('disc.limitsTitle')} count={countSet(newRule.maxRedemptions, newRule.maxPerDay, newRule.maxBudget, newRule.maxDiscount)}>
              <p className={`ui-text-muted ui-fs-xs ${css.title}`}>{t('disc.limitsHint')}</p>
              <div className={`ui-gap-4 ${css.boxLabelType}`}>
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.maxRedemptions')}</label>
                  <input type="number" min="1" placeholder="∞" value={newRule.maxRedemptions} onChange={(e) => patch({ maxRedemptions: e.target.value })} className={css.input} />
                </div>
                <div className="ui-stack ui-gap-3">
                  <label className={css.label}>{t('disc.maxPerDay')}</label>
                  <input type="number" min="1" placeholder="∞" value={newRule.maxPerDay} onChange={(e) => patch({ maxPerDay: e.target.value })} className={css.input} />
                </div>
              </div>
              <div className="ui-stack ui-gap-3">
                <label className={css.label}>{t('disc.maxBudget')}</label>
                <input type="number" min="0" step="0.01" placeholder={t('disc.minSubtotalPlaceholder')} value={newRule.maxBudget} onChange={(e) => patch({ maxBudget: e.target.value })} className={css.input} />
              </div>
              <div className="ui-stack ui-gap-3">
                <label className={css.label}>{t('disc.maxDiscount')}</label>
                <input type="number" min="0" step="0.01" placeholder={t('disc.minSubtotalPlaceholder')} value={newRule.maxDiscount} onChange={(e) => patch({ maxDiscount: e.target.value })} className={css.input} />
              </div>
            </Section>

            {/* COMBINATION + RECURRENCE */}
            <Section icon="lucide:layers" title={t('disc.combinationTitle')} count={countSet(Number(newRule.priority), newRule.allowStack, newRule.requireApproval, newRule.usage === 'once')}>
              <div className="ui-stack ui-gap-3">
                <label className={css.label}>{t('disc.priority')}</label>
                <input type="number" value={newRule.priority} onChange={(e) => patch({ priority: e.target.value })} className={css.input} />
                <span className="ui-text-muted ui-fs-xs">{t('disc.priorityHint')}</span>
              </div>
              <label className="ui-row ui-gap-4 ui-text-main ui-fs-sm ui-fw-bold ui-clickable">
                <input type="checkbox" className={`switch ${css.input2}`} checked={!!newRule.allowStack} onChange={(e) => patch({ allowStack: e.target.checked })} style={{ width: '18px', height: '18px' }} />
                {t('disc.allowStack')}
              </label>
              <label className="ui-row ui-gap-4 ui-text-main ui-fs-sm ui-fw-bold ui-clickable">
                <input type="checkbox" className={`switch ${css.input2}`} checked={!!newRule.requireApproval} onChange={(e) => patch({ requireApproval: e.target.checked })} style={{ width: '18px', height: '18px' }} />
                {t('disc.requireApproval')}
              </label>
              {newRule.requireApproval && <span className="ui-text-muted ui-fs-xs">{t('disc.requireApprovalHint')}</span>}

              <h4 className={`${css.sectionTitle} ${css.recurrenceTitle}`}><Icon icon="lucide:repeat" /> {t('disc.recurrenceTitle')}</h4>
              <div className="ui-flex ui-wrap ui-gap-4">
                {[{ v: 'recurring', label: t('disc.recurring'), icon: 'lucide:infinity' }, { v: 'once', label: t('disc.once'), icon: 'lucide:ticket' }].map(opt => (
                  <button key={opt.v} onClick={() => patch({ usage: opt.v })}
                    className={`ui-r-md ui-center ui-gap-2 ui-fs-sm ui-fw-bold ui-clickable ${css.center} ${((newRule.usage || 'recurring') === opt.v) ? css.centerOn : css.centerOff} ${((newRule.usage || 'recurring') === opt.v) ? css.centerOn4 : css.centerOff4}`}>
                    <Icon icon={opt.icon} /> {opt.label}
                  </button>
                ))}
              </div>
              {(newRule.usage === 'once') && <span className="ui-text-muted ui-fs-xs">{t('disc.onceHint')}</span>}
            </Section>

            <button onClick={handleSubmit}
              className={`ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${css.btnAdd}`}>
              <Icon icon="lucide:plus-circle" />
              {t('disc.btnAdd')}
            </button>
          </div>
        </div>

        {/* ACTIVE RULES LIST */}
        <div className={`ui-card ${css.boxActiveTitle}`}>
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.createTitle}`}>
            <Icon icon="lucide:tags" className={css.Icon2} />
            {t('disc.activeTitle')}
          </h3>
          {(!menuData.discountRules || menuData.discountRules.length === 0) ? (
            <div className={`ui-r-xl ${css.boxNoRules}`}>
              <Icon icon="lucide:ticket" className={css.Icon3} />
              <p className={`ui-text-muted ui-fw-bold ${css.title}`}>{t('disc.noRules')}</p>
            </div>
          ) : (
            <div className="ui-stack ui-gap-5">
              {menuData.discountRules.map(rule => (
                <RuleCard key={rule.id} rule={rule} t={t}
                  onToggle={() => handleToggleDiscountRule(rule)}
                  onDelete={() => showConfirm(t('disc.confirmDelete'), t('disc.confirmDeleteDesc'), () => handleDeleteDiscountRule(rule))} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Human-readable badges describing a rule's conditions / behavior.
function ruleBadges(rule, t) {
  const badges = [];
  const cond = rule.conditions || {};
  if (Array.isArray(cond.days) && cond.days.length) {
    badges.push({ icon: 'lucide:calendar', text: cond.days.map(d => t(`disc.dow${d}`)).join(', ') });
  }
  if (cond.startDate || cond.endDate) {
    badges.push({ icon: 'lucide:calendar-range', text: `${cond.startDate || '…'} → ${cond.endDate || '…'}` });
  }
  if (cond.startTime || cond.endTime) {
    badges.push({ icon: 'lucide:clock', text: `${cond.startTime || '…'} – ${cond.endTime || '…'}` });
  }
  if (Array.isArray(cond.requiredItems) && cond.requiredItems.length) {
    badges.push({ icon: 'lucide:shopping-basket', text: `${t('disc.requiresLabel')} ${cond.requiredItems.map(r => (r.minQty > 1 ? `${r.minQty}× ${r.name}` : r.name)).join(' + ')}` });
  }
  if (cond.minSubtotal) {
    badges.push({ icon: 'lucide:receipt', text: `≥ ${formatForDisplay(cond.minSubtotal)}` });
  }
  if (cond.customer === 'member') badges.push({ icon: 'lucide:heart-handshake', text: t('disc.badgeMembers') });
  if (cond.customer === 'nonmember') badges.push({ icon: 'lucide:user-plus', text: t('disc.badgeNonmembers') });
  if (rule.code) badges.push({ icon: 'lucide:tag', text: rule.code });
  else if (rule.trigger === 'manual') badges.push({ icon: 'lucide:hand', text: t('disc.badgeManual') });
  if (rule.usage === 'once') badges.push({ icon: 'lucide:ticket', text: t('disc.badgeOnce') });
  if (rule.caps) {
    const c = rule.caps;
    if (c.maxRedemptions) badges.push({ icon: 'lucide:hash', text: `${rule.redemptions || 0}/${c.maxRedemptions}` });
    if (c.maxPerDay) badges.push({ icon: 'lucide:calendar-check', text: `${c.maxPerDay}/${t('disc.capPerDay')}` });
    if (c.maxBudget) badges.push({ icon: 'lucide:piggy-bank', text: `${formatForDisplay(rule.spent || 0)} / ${formatForDisplay(c.maxBudget)}` });
  }
  if (rule.maxDiscount) badges.push({ icon: 'lucide:arrow-down-to-line', text: `${t('disc.capMax')} ${formatForDisplay(rule.maxDiscount)}` });
  if (rule.allowStack) badges.push({ icon: 'lucide:layers', text: t('disc.badgeStack') });
  if (rule.requireApproval) badges.push({ icon: 'lucide:shield-check', text: t('disc.badgeApproval') });
  if (rule.priority) badges.push({ icon: 'lucide:flag', text: `${t('disc.badgePriority')} ${rule.priority}` });
  return badges;
}

function RuleCard({ rule, t, onToggle, onDelete }) {
  const isBogo = rule.kind === 'buyXgetY';
  const capReached = rule.caps && (
    (rule.caps.maxRedemptions && (rule.redemptions || 0) >= rule.caps.maxRedemptions) ||
    (rule.caps.maxBudget && (rule.spent || 0) >= rule.caps.maxBudget)
  );
  const consumed = (rule.usage === 'once' && rule.consumedAt) || capReached;

  const isCombo = rule.kind === 'comboPrice';
  const rewardLabel = isBogo
    ? `${rule.buyQty}×${rule.payQty}`
    : isCombo
      ? formatForDisplay(rule.comboPrice)
      : (rule.type === 'percentage' ? `${rule.value}% ${t('disc.off')}` : `${formatForDisplay(rule.value)} ${t('disc.off')}`);
  const targetLabel = isBogo
    ? rule.bogoItem
    : isCombo
      ? (rule.comboItems || []).map(c => (c.qty > 1 ? `${c.qty}× ${c.name}` : c.name)).join(' + ')
      : (rule.targetType === 'cart' ? t('disc.entireOrder') : `${t('disc.itemLabel')} ${rule.targetValue}`);
  const icon = isBogo ? 'lucide:gift' : isCombo ? 'lucide:package' : (rule.type === 'percentage' ? 'lucide:percent' : 'lucide:banknote');
  const badges = ruleBadges(rule, t);

  return (
    <div className={`mobile-flex-stack ui-r-xl ui-flex ui-spread ui-gap-4 ${css.rowBtnDelete} ${(rule.isActive) ? css.rowBtnDeleteOn : css.rowBtnDeleteOff} ${(rule.isActive && !consumed) ? css.rowBtnDeleteOn2 : css.rowBtnDeleteOff2}`}>
      <div className={`ui-flex ui-gap-5 ${css.row}`}>
        <div className={`ui-r-lg ui-center ui-shrink-0 ${css.center2} ${(rule.isActive) ? css.centerOn2 : css.centerOff2}`}>
          <Icon icon={icon} className={css.Icon4} />
        </div>
        <div className={css.box}>
          <div className="ui-text-main ui-fs-lg ui-fw-heavy">{rule.name}</div>
          <div className="ui-row ui-wrap ui-gap-2 ui-text-muted ui-fs-sm">
            <span className="ui-text-brand ui-fw-bold">{rewardLabel}</span>
            <span className={`desktop-only ui-r-round ${css.text4}`} />
            <span>{targetLabel}</span>
          </div>
          {badges.length > 0 && (
            <div className={`ui-flex ui-wrap ui-gap-2 ${css.row2}`}>
              {badges.map((b, i) => (
                <span key={i} className={`ui-r-sm ui-border ui-gap-1 ui-text-muted ui-fs-xs ui-fw-bold ${css.text3}`}>
                  <Icon icon={b.icon} className={css.Icon5} /> {b.text}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="ui-flex ui-gap-3 ui-shrink-0">
        <button onClick={onToggle} className={`ui-r-md ui-center ui-clickable ${css.center3} ${(rule.isActive) ? css.centerOn3 : css.centerOff3}`}
          title={rule.isActive ? t('disc.btnPause') : t('disc.btnActivate')}>
          <Icon icon={rule.isActive ? 'lucide:pause' : 'lucide:play'} className={css.Icon6} />
        </button>
        <button onClick={onDelete} className={`ui-r-md ui-center ui-clickable ${css.centerBtnDelete}`}
          title={t('disc.btnDelete')}>
          <Icon icon="lucide:trash-2" className={css.Icon6} />
        </button>
      </div>
    </div>
  );
}

export default DiscountsTab;
