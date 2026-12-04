import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { needsCustomerCapture, isLoyaltyActive } from '../../utils/customerCapture';
import CustomerCaptureControls from './CustomerCaptureControls';
import CustomerQrCard from './CustomerQrCard';
import css from './LoyaltyModal.module.css';

function LoyaltyModal({ loyaltyModal, setLoyaltyModal, menuData, handleCheckLoyalty, handleAttachCustomer, handleRedeemReward, handleGuestReceipt, phoneError, sendFinalMessage, isAdvancedMode }) {
  const { t } = useTranslation();

  if (!loyaltyModal.isOpen) return null;
  const loyaltySettings = menuData?.loyaltySettings;
  const loyaltyActive = isLoyaltyActive(loyaltySettings);
  const effectiveLoyaltyActive = isAdvancedMode && loyaltyActive;
  // Capture surfaces for members-only discounts even when stamps are paused.
  const captureNeeded = isAdvancedMode && needsCustomerCapture(loyaltySettings, menuData?.discountRules);

  const close = () => setLoyaltyModal({ isOpen: false, step: 'phone', phone: '', data: null });

  // Every input (manual, QR, NFC) funnels here. Loyalty-active → run the stamp
  // check; discounts-only → attach + record and confirm with a saveable card.
  const onCapture = async (phone) => {
    if (effectiveLoyaltyActive) {
      setLoyaltyModal(prev => ({ ...prev, phone }));
      handleCheckLoyalty(phone);
    } else {
      const ok = await handleAttachCustomer(phone);
      if (ok) setLoyaltyModal(prev => ({ ...prev, phone, step: 'attached', data: { phone } }));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    if (effectiveLoyaltyActive) handleCheckLoyalty();
    else if (captureNeeded) onCapture(loyaltyModal.phone);
    else handleGuestReceipt();
  };

  const primaryLabel = effectiveLoyaltyActive
    ? t('loy.btnCheck')
    : captureNeeded
      ? (t('cap.btnSave') || 'Save customer')
      : null;

  return (
    <div className="modal-overlay">
      <div className={`ui-modal ${css.modal}`}>
        <div className={`ui-row ui-spread ${css.row}`}>
          <h2 className={`ui-text-main ${css.title}`}>
            {effectiveLoyaltyActive
              ? t('loy.title')
              : captureNeeded
                ? (t('cap.title') || 'Add customer')
                : t('loy.titleLite')}
          </h2>
          <button
            onClick={close}
            className="ui-icon-btn"
          >
            <Icon icon="lucide:x" />
          </button>
        </div>

        {loyaltyModal.step === 'phone' && (
          <div>
            <p className={`ui-text-muted ${css.row}`}>
              {effectiveLoyaltyActive
                ? t('loy.checkPhone')
                : captureNeeded
                  ? (t('cap.prompt') || "Enter or scan the customer's number to apply member pricing.")
                  : t('loy.sendPhone')}
            </p>

            <input
              type="tel"
              maxLength="10"
              placeholder={t('loy.placeholder')}
              value={loyaltyModal.phone}
              onChange={(e) => setLoyaltyModal({ ...loyaltyModal, phone: e.target.value })}
              onKeyDown={handleKeyDown}
              className={`ui-input ui-input--lg ui-input--brand ${css.phoneInput}${phoneError ? ' input-error-shake' : ''}`}
            />

            {captureNeeded && <CustomerCaptureControls onCapture={onCapture} />}

            <div className="ui-stack ui-gap-4">
              {primaryLabel && (
                <button
                  onClick={() => (effectiveLoyaltyActive ? handleCheckLoyalty() : onCapture(loyaltyModal.phone))}
                  className={`ui-btn ui-btn--lg ui-btn--block ui-btn--solid ${css.btn}`}
                >
                  {primaryLabel}
                </button>
              )}
              <button onClick={handleGuestReceipt} className={`ui-btn ui-btn--lg ui-btn--block ${css.sendBtn} ${primaryLabel ? `ui-btn--outline ${css.sendBtnSecondary}` : 'ui-btn--solid tone-whatsapp'}`}>
                {primaryLabel ? t('loy.btnSendOnly') : t('loy.btnSendNormal')}
              </button>
            </div>
          </div>
        )}

        {loyaltyModal.step === 'attached' && loyaltyModal.data && (
          <div>
            <div className={`ui-note tone-success ${css.saved}`}>
              <Icon icon="lucide:check-circle" />
              {t('cap.saved') || 'Customer saved — member pricing applied.'}
            </div>
            <div className={css.box}>
              <p className={`ui-text-muted ui-fs-sm ${css.cardHint}`}>
                {t('cap.cardHint') || 'Customer can save this QR as their reusable card:'}
              </p>
              <CustomerQrCard phone={loyaltyModal.data.phone} />
            </div>
            <button onClick={() => sendFinalMessage(loyaltyModal.data.phone, null)} className={`ui-btn ui-btn--lg ui-btn--block ui-btn--solid tone-whatsapp ui-gap-4 ${css.btnSendWA}`}>
              <Icon icon="mdi:whatsapp" className={css.Icon} />
              {t('loy.btnSendWA')}
            </button>
            <button onClick={close} className={`ui-btn ui-btn--block ui-btn--outline ui-text-muted ui-fs-md ${css.done}`}>
              {t('cap.done') || 'Done'}
            </button>
          </div>
        )}

        {loyaltyModal.step === 'result' && loyaltyModal.data && (
          <div>
            {loyaltyModal.data.isCompleted && (
              <div className={`ui-note tone-success ${css.saved}`}>
                <Icon icon="lucide:check-circle" />
                {t('loy.programCompleted') || 'This customer has completed the program.'}
              </div>
            )}
            {loyaltyModal.data.isRewardReady ? (
              <div className={`ui-tile tone-pink ${css.tileRewardReady}`}>
                <div className={css.box2}>
                  <Icon icon="lucide:party-popper" className={css.Icon2} />
                </div>
                <h2 className={css.rewardReady}>{t('loy.rewardReady')}</h2>
                <p className={`ui-text-main ui-fs-lg ${css.title}`}>
                  <strong>{t('loy.tellCustomer')}</strong><br />
                  {t('loy.rewardMsg').replace('{{num}}', loyaltyModal.data.visits).replace('{{reward}}', loyaltyModal.data.reward)}
                </p>
                {loyaltyModal.data.isProjection && (
                  <p className={`ui-text-muted ui-fs-sm ${css.afterPay}`}>
                    ★ {loyaltyModal.data.currentVisits} → {loyaltyModal.data.visits} {t('loy.afterPay') || '(after payment)'}
                  </p>
                )}
              </div>
            ) : (
              <div className={`ui-tile ${css.tileVisitLabel}`}>
                <h2 className={`ui-text-brand ${css.visitLabel}`}>{t('loy.visitLabel')}{loyaltyModal.data.visits}</h2>
                {loyaltyModal.data.isProjection && (
                  <p className={`ui-text-muted ui-fs-sm ${css.afterPay2}`}>
                    ★ {loyaltyModal.data.currentVisits} + {loyaltyModal.data.earnedToday} {t('loy.afterPay') || '(after payment)'}
                  </p>
                )}
                <div className={`ui-flex ui-gap-2 ui-fs-xl ${css.row2}`}>
                  {[...Array(loyaltyModal.data.visits % loyaltyModal.data.target || loyaltyModal.data.target)].map((_, i) => (
                    <Icon key={i} icon="lucide:star" className={css.Icon3} />
                  ))}
                </div>
                <p className={`ui-text-main ui-fs-lg ${css.title}`}>
                  <strong>{t('loy.tellCustomer')}</strong><br />
                  {t('loy.statusMsg')
                    .replace('{{num}}', loyaltyModal.data.visits)
                    .replace('{{needed}}', loyaltyModal.data.target - (loyaltyModal.data.visits % loyaltyModal.data.target))
                    .replace('{{reward}}', loyaltyModal.data.reward)}
                </p>
              </div>
            )}
            {loyaltyModal.data.canRedeem && (
              <button
                onClick={handleRedeemReward}
                className={`ui-btn ui-btn--lg ui-btn--block ui-btn--solid tone-pink ui-gap-4 ${css.btnSendWA}`}
              >
                <Icon icon="lucide:gift" className={css.Icon} />
                {t('loy.btnApplyReward') || 'Apply free reward'}
              </button>
            )}
            {loyaltyModal.data.justRedeemed && (
              <div className={`ui-note tone-success ${css.redeemedNotice}`}>
                <Icon icon="lucide:check-circle" className={css.Icon4} />
                {t('loy.redeemedNotice') || 'Reward applied to this ticket.'}
              </div>
            )}
            <button onClick={() => sendFinalMessage(loyaltyModal.phone.replace(/\D/g, ''), loyaltyModal.data)} className={`ui-btn ui-btn--lg ui-btn--block ui-btn--solid tone-whatsapp ui-gap-4 ${css.btn}`}>
              <Icon icon="mdi:whatsapp" className={css.Icon} />
              {t('loy.btnSendWA')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default LoyaltyModal;
