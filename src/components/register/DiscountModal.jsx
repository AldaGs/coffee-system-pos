import { useState } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { BottomSheet } from '../ui/arc';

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
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '900', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px' }}>{t('discModal.presetsTitle')}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {presetRules.map(rule => {
                const on = activatedIds.includes(rule.id);
                const amountLabel = rule.kind === 'buyXgetY'
                  ? `${rule.buyQty}×${rule.payQty}`
                  : (rule.type === 'percentage' ? `${rule.value}%` : null);
                return (
                  <button key={rule.id} onClick={() => handleToggleManualRule(rule)}
                    className={`ui-btn ui-btn--pill tone-purple${on ? ' ui-btn--solid' : ''}`} style={{ padding: '10px 14px' }}>
                    {on && <span aria-hidden="true">✓</span>}
                    {rule.name}{amountLabel ? ` · ${amountLabel}` : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isAdvancedMode && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '900', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px' }}>{t('discModal.couponTitle')}</div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => { setCodeInput(e.target.value); setCodeError(false); }}
                onKeyDown={(e) => { if (e.key === 'Enter') applyCode(); }}
                placeholder={t('discModal.couponPlaceholder')}
                className={`ui-input${codeError ? ' is-invalid' : ''}`} style={{ flex: 1, width: 'auto', fontWeight: 'bold', textTransform: 'uppercase' }}
              />
              <button onClick={applyCode} className="ui-btn ui-btn--solid tone-purple" style={{ padding: '12px 18px', fontSize: '1rem' }}>{t('discModal.couponApply')}</button>
            </div>
            {codeError && <div style={{ color: '#e74c3c', fontSize: '0.8rem', marginTop: '6px', fontWeight: 'bold' }}>{t('discModal.couponInvalid')}</div>}
            {activatedIds.map(id => allRules.find(r => r.id === id && r.code)).filter(Boolean).map(r => (
              <div key={r.id} className="ui-pill ui-pill--solid tone-purple" style={{ gap: '6px', marginTop: '8px', marginRight: '8px', padding: '6px 10px', fontSize: '0.85rem' }}>
                {r.name}
                <button onClick={() => handleToggleManualRule(r)} aria-label={t('common.close')} className="ui-icon-btn" style={{ color: 'white', fontSize: '1rem' }}>✕</button>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button 
            onClick={() => setDiscountForm({ ...discountForm, type: 'percentage' })} 
            className={`ui-btn tone-purple${discountForm.type === 'percentage' ? ' ui-btn--soft' : ''}`} style={{ flex: 1, padding: '12px', fontSize: '1rem' }}
          >
            {t('discModal.perc')}
          </button>
          <button 
            onClick={() => setDiscountForm({ ...discountForm, type: 'flat' })} 
            className={`ui-btn tone-purple${discountForm.type === 'flat' ? ' ui-btn--soft' : ''}`} style={{ flex: 1, padding: '12px', fontSize: '1rem' }}
          >
            {t('discModal.flat')}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
          <label style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>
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
            className="ui-input ui-input--lg" style={{ padding: '15px', textAlign: 'center', background: 'var(--bg-surface)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {activeTicket?.discount && (
            <button onClick={handleRemoveDiscount} className="ui-btn ui-btn--lg ui-btn--outline tone-danger" style={{ flex: 1 }}>
              {t('discModal.btnRemove')}
            </button>
          )}
          <button onClick={handleApplyDiscount} className="ui-btn ui-btn--lg ui-btn--solid tone-purple" style={{ flex: 2 }}>
            {t('discModal.btnApply')}
          </button>
        </div>
    </BottomSheet>
  );
}

export default DiscountModal;