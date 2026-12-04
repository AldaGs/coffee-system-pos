import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { usePos } from '../../utils/PosContext';
import { useTranslation } from '../../hooks/useTranslation';
import { supabase } from '../../supabaseClient';
import { computeStarsForTicket } from '../../hooks/useLoyalty';
import { isCloudReachable } from '../../utils/network';
import { needsCustomerCapture, isLoyaltyActive } from '../../utils/customerCapture';

const formatPhone = (p) => (p || '').replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');

function CustomerStrip() {
  const { t } = useTranslation();
  const {
    activeTicket, menuData, posSettings,
    setLoyaltyModal, handleRedeemReward, handleDetachLoyalty,
    showConfirm
  } = usePos();

  const loyaltySettings = menuData?.loyaltySettings;
  const loyaltyActive = isLoyaltyActive(loyaltySettings);
  const isAdvanced = posSettings?.isAdvancedMode === true;
  // Surface capture whenever stamps are on OR a live discount targets members.
  const captureNeeded = needsCustomerCapture(loyaltySettings, menuData?.discountRules);

  const phone = activeTicket?.loyalty_phone || null;
  const pending = activeTicket?.loyalty_stars_pending || 0;

  const [currentVisits, setCurrentVisits] = useState(null);
  const [completedAt, setCompletedAt] = useState(null);

  useEffect(() => {
    let cancelled = false;
    // Stamp progress is only meaningful while the loyalty program is running;
    // in discounts-only mode the chip stays a plain identified-customer badge.
    if (!phone || !loyaltyActive) { setCurrentVisits(null); setCompletedAt(null); return; }
    (async () => {
      try {
        if (!isCloudReachable()) return;
        const { data, error } = await supabase
          .from('customers').select('visits, completed_at').eq('phone', phone).maybeSingle();
        if (!cancelled && !error) {
          setCurrentVisits(data?.visits || 0);
          setCompletedAt(data?.completed_at || null);
        }
      } catch (err) {
        if (!cancelled) console.warn("CustomerStrip lookup failed:", err);
      }
    })();
    return () => { cancelled = true; };
  }, [phone, loyaltyActive]);

  if (!activeTicket || !isAdvanced || !captureNeeded) return null;

  const openModal = () => {
    setLoyaltyModal({ isOpen: true, step: 'phone', phone: phone || '', data: null });
  };

  const onDetach = (e) => {
    e.stopPropagation();
    showConfirm(
      t('cust.detachTitle') || 'Remove customer?',
      t('cust.detachDesc') || 'This unlinks the phone from this ticket and restores any free items to their normal price.',
      handleDetachLoyalty
    );
  };

  const onRedeem = (e) => {
    e.stopPropagation();
    handleRedeemReward();
  };

  // EMPTY STATE
  if (!phone) {
    return (
      <button
        onClick={openModal}
        className="ui-btn ui-btn--block ui-btn--dashed ui-r-md ui-gap-3 ui-text-main ui-fs-md"
        style={{ margin: '0 0 12px 0', padding: '12px 16px', background: 'var(--bg-main)' }}
      >
        <Icon icon="lucide:user-plus" style={{ color: 'var(--brand-color)', fontSize: '1.2rem' }} />
        {t('cust.addCustomer') || '+ Customer'}
      </button>
    );
  }

  // ATTACHED STATE
  const target = loyaltySettings?.visitsRequired || 10;
  const programType = loyaltySettings?.programType || 'multiple';
  const isCompleted = !!completedAt;
  const rawStars = computeStarsForTicket(activeTicket, loyaltySettings);
  const projectedStars = (programType === 'single' && isCompleted) ? 0 : rawStars;
  const baseVisits = (currentVisits ?? 0);
  const canRedeem = !isCompleted && baseVisits >= target && pending === 0;
  const netAfter = Math.max(0, baseVisits + projectedStars - pending);

  return (
    <div className="ui-stack ui-gap-3" style={{ margin: '0 0 12px 0' }}>
      <div
        onClick={openModal}
        className="ui-tile ui-row ui-gap-4 ui-clickable"
        style={{ padding: '12px 14px', background: 'var(--bg-main)' }}
      >
        <Icon icon="lucide:star" style={{ color: '#f1c40f', fontSize: '1.3rem', flexShrink: 0 }} />
        <div className="ui-grow">
          <div className="ui-text-main ui-fs-md ui-fw-bold">
            {currentVisits === null
              ? formatPhone(phone)
              : `${baseVisits}/${target} · ${formatPhone(phone)}`}
          </div>
          {currentVisits !== null && (
            <div className="ui-fs-sm" style={{ color: isCompleted ? '#27ae60' : 'var(--text-muted)' }}>
              {isCompleted
                ? `✓ ${t('cust.programCompleted') || 'Program completed'}`
                : pending > 0
                  ? `${t('cust.willRedeem') || 'Will redeem'} ${pending}★ · ${t('cust.afterPay') || 'after pay'}: ${netAfter}★`
                  : `${t('cust.afterPay') || 'after pay'}: ${netAfter}/${target}★`}
            </div>
          )}
        </div>
        <button
          onClick={onDetach}
          aria-label={t('cust.detachAria') || 'Remove customer'}
          className="ui-icon-btn" style={{ padding: '4px' }}
        >
          <Icon icon="lucide:x" style={{ fontSize: '1.1rem' }} />
        </button>
      </div>

      {canRedeem && (
        <button
          onClick={onRedeem}
          className="ui-btn ui-btn--solid tone-pink ui-r-md ui-gap-3 ui-fs-md"
          style={{ padding: '10px 14px' }}
        >
          <Icon icon="lucide:gift" />
          {t('cust.redeemHere') || 'Apply free reward'}
        </button>
      )}
      {pending > 0 && (
        <div className="ui-note tone-success ui-gap-2 ui-fs-sm" style={{ padding: '8px 12px', borderColor: 'transparent' }}>
          <Icon icon="lucide:check-circle" />
          {t('cust.pendingApplied') || 'Reward applied — will burn on payment'}
        </div>
      )}
    </div>
  );
}

export default CustomerStrip;
