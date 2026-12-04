import { useState } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { BottomSheet } from '../ui/arc';
import css from './DiscountModal.module.css';

function DiscountModal({ isDiscountModalOpen, setIsDiscountModalOpen, discountForm, setDiscountForm, handleApplyDiscount, handleRemoveDiscount, activeTicket, menuData, handleToggleManualRule, isAdvancedMode }) {
  const { t } = useTranslation();
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState(false);

  const allRules = isAdvancedMode ? (menuData?.discountRules || []) : [];
  const isLive = (r) => r.isActive && !(r.usage === 'once' && r.consumedAt);
  // Attended presets: tap-to-apply cashier rules (e.g. "Cyclist 10%"). Coupon
  // rules (those with a code) are entered by code below, not shown as chips.
  const presetRules = allRules.filter(r => r.trigger === 'manual' && !r.code && isLive(r));
  const activatedIds = activeTicket?.activatedManualRuleIds || [];

  const applyCode = () => {
    const entered = codeInput.trim().toLowerCase();
    if (!entered) return;
    const match = allRules.find(r => r.code && r.code.toLowerCase() === entered && isLive(r));
    if (!match) { setCodeError(true); return; }
    if (!activatedIds.includes(match.id)) handleToggleManualRule(match);
    setCodeInput('');
    setCodeError(false);
  };

  return (
    <BottomSheet
      open={isDiscountModalOpen}
      onOpenChange={setIsDiscountModalOpen}
      title={t('discModal.title')}
      closeLabel={t('common.close')}
      detents={[0.6, 0.92]}
      className="arc"
    >
        {presetRules.length > 0 && (
          <div className={css.boxPresetsTitle}>
            <div className={`ui-text-muted ui-fs-xs ui-fw-heavy ${css.presetsTitle}`}>{t('discModal.presetsTitle')}</div>
            <div className="ui-flex ui-wrap ui-gap-3">
              {presetRules.map(rule => {
                const on = activatedIds.includes(rule.id);
                const amountLabel = rule.kind === 'buyXgetY'
                  ? `${rule.buyQty}×${rule.payQty}`
                  : (rule.type === 'percentage' ? `${rule.value}%` : null);
                return (
                  <button key={rule.id} onClick={() => handleToggleManualRule(rule)}
                    className={`ui-btn ui-btn--pill tone-purple${on ? ' ui-btn--solid' : ''} ${css.btn}`}>
                    {on && <span aria-hidden="true">✓</span>}
                    {rule.name}{amountLabel ? ` · ${amountLabel}` : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isAdvancedMode && (
          <div className={css.boxPresetsTitle}>
            <div className={`ui-text-muted ui-fs-xs ui-fw-heavy ${css.presetsTitle}`}>{t('discModal.couponTitle')}</div>
            <div className="ui-flex ui-gap-3">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => { setCodeInput(e.target.value); setCodeError(false); }}
                onKeyDown={(e) => { if (e.key === 'Enter') applyCode(); }}
                placeholder={t('discModal.couponPlaceholder')}
                className={`ui-input${codeError ? ' is-invalid' : ''} ui-flex-1 ui-fw-bold ${css.inputCouponPlaceholder}`}
              />
              <button onClick={applyCode} className={`ui-btn ui-btn--solid tone-purple ui-fs-md ${css.couponApply}`}>{t('discModal.couponApply')}</button>
            </div>
            {codeError && <div className={`ui-fs-sm ui-fw-bold ${css.couponInvalid}`}>{t('discModal.couponInvalid')}</div>}
            {activatedIds.map(id => allRules.find(r => r.id === id && r.code)).filter(Boolean).map(r => (
              <div key={r.id} className={`ui-pill ui-pill--solid tone-purple ui-gap-2 ui-fs-sm ${css.pillClose}`}>
                {r.name}
                <button onClick={() => handleToggleManualRule(r)} aria-label={t('common.close')} className={`ui-icon-btn ui-fs-md ${css.btnClose}`}>✕</button>
              </div>
            ))}
          </div>
        )}

        <div className={`ui-flex ui-gap-4 ${css.boxPresetsTitle}`}>
          <button 
            onClick={() => setDiscountForm({ ...discountForm, type: 'percentage' })} 
            className={`ui-btn tone-purple${discountForm.type === 'percentage' ? ' ui-btn--soft' : ''} ui-flex-1 ui-fs-md ${css.perc}`}
          >
            {t('discModal.perc')}
          </button>
          <button 
            onClick={() => setDiscountForm({ ...discountForm, type: 'flat' })} 
            className={`ui-btn tone-purple${discountForm.type === 'flat' ? ' ui-btn--soft' : ''} ui-flex-1 ui-fs-md ${css.perc}`}
          >
            {t('discModal.flat')}
          </button>
        </div>

        <div className={`ui-stack ui-gap-3 ${css.stack}`}>
          <label className="ui-text-main ui-fw-bold">
            {discountForm.type === 'percentage' ? t('discModal.labelPerc') : t('discModal.labelFlat')}
          </label>
          <input
            type="number"
            min="0"
            max={discountForm.type === 'percentage' ? "100" : undefined}
            step={discountForm.type === 'percentage' ? "1" : "0.01"}
            placeholder={discountForm.type === 'percentage' ? t('discModal.placePerc') : t('discModal.placeFlat')}
            value={discountForm.value}
            onChange={(e) => {
              const raw = e.target.value;
              if (discountForm.type === 'percentage' && raw !== '') {
                const n = parseFloat(raw);
                if (!isNaN(n) && n > 100) return setDiscountForm({ ...discountForm, value: '100' });
                if (!isNaN(n) && n < 0)   return setDiscountForm({ ...discountForm, value: '0' });
              }
              setDiscountForm({ ...discountForm, value: raw });
            }}
            className={`ui-input ui-input--lg ${css.input}`}
          />
        </div>

        <div className="ui-flex ui-gap-4">
          {activeTicket?.discount && (
            <button onClick={handleRemoveDiscount} className="ui-btn ui-btn--lg ui-btn--outline tone-danger ui-flex-1">
              {t('discModal.btnRemove')}
            </button>
          )}
          <button onClick={handleApplyDiscount} className={`ui-btn ui-btn--lg ui-btn--solid tone-purple ${css.btnApply}`}>
            {t('discModal.btnApply')}
          </button>
        </div>
    </BottomSheet>
  );
}

export default DiscountModal;