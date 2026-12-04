import { useState, useMemo } from 'react';
import { Icon } from '@iconify/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { useTranslation } from '../../hooks/useTranslation';
import { useDialog } from '../../hooks/useDialog';
import { formatForDisplay, toCents } from '../../utils/moneyUtils';
import { recordTipPayout } from '../../services/tipsService';
import InfoTip from '../shared/InfoTip';
import s from './TipsTab.module.css';

// Stable empty-array fallback so a still-loading useLiveQuery doesn't hand a
// fresh [] to downstream useMemo deps on every render.
const EMPTY = [];

// Tips ledger admin surface.
// Top:    outstanding liability balance (Accrued - Paid out).
// Middle: form to record a payout to staff.
// Bottom: immutable event ledger (accruals / refunds / payouts / adjustments).
function TipsTab({ activeCashierName = null }) {
  const { t } = useTranslation();
  const { showAlert } = useDialog();

  const allSales = useLiveQuery(() => db.sales.toArray(), []) ?? EMPTY;
  const payouts = useLiveQuery(() => db.tip_payouts.orderBy('created_at').reverse().toArray(), []) ?? EMPTY;
  const events = useLiveQuery(() => db.tip_events.orderBy('created_at').reverse().toArray(), []) ?? EMPTY;

  const [form, setForm] = useState({ amount: '', method: 'cash', recipient: '', note: '' });
  const [saving, setSaving] = useState(false);

  const balance = useMemo(() => {
    const accrued = allSales.reduce((sum, s) => {
      const tip = Number(s.tip_amount) || 0;
      const refunded = Number(s.tip_refunded) || 0;
      return sum + Math.max(0, tip - refunded);
    }, 0);
    const paid = payouts.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return { accrued, paid, balance: accrued - paid };
  }, [allSales, payouts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cents = toCents(form.amount);
    if (!cents || cents <= 0) return showAlert(t('common.error'), t('tips.invalidAmount'));
    if (cents > balance.balance) {
      // Hard guard: refusing to pay out more than the recorded liability.
      return showAlert(t('common.error'), t('tips.exceedsBalance'));
    }
    setSaving(true);
    try {
      await recordTipPayout({
        amountCents: cents,
        method: form.method,
        recipient: form.recipient || null,
        note: form.note || null,
        cashier_name: activeCashierName
      });
      setForm({ amount: '', method: 'cash', recipient: '', note: '' });
      showAlert(t('toast.success'), t('toast.success'));
    } catch (err) {
      showAlert(t('common.error'), err.message);
    } finally {
      setSaving(false);
    }
  };

  const eventLabel = (type) => {
    if (type === 'accrual') return t('tips.eventAccrual');
    if (type === 'refund') return t('tips.eventRefund');
    if (type === 'payout') return t('tips.eventPayout');
    return t('tips.eventAdjustment');
  };
  const eventColor = (type) => ({ accrual: '#27ae60', refund: '#e67e22', payout: '#3498db', adjustment: '#9b59b6' }[type] || '#7f8c8d');

  return (
    <div className="admin-section fade-in">
      <div className={`admin-section-header ${s.boxTitle}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${s.title}`}>{t('tips.title')}{' '}<InfoTip text={t('pageInfo.tips')} section="tips" /></h1>
        <p className={`ui-text-muted ui-fs-lg ${s.subtitle}`}>{t('tips.subtitle')}</p>
      </div>

      <div className={`ui-gap-6 ${s.boxBalance}`}>
        <div className={`ui-r-xl ui-border ${s.boxBalance2}`}>
          <div className={`ui-text-muted ui-fs-sm ui-fw-heavy ${s.balance}`}>{t('tips.balance')}</div>
          <div className={`ui-fs-2xl ui-fw-heavy ${s.box} ${(balance.balance < 0) ? s.boxOn : s.boxOff}`}>{formatForDisplay(balance.balance)}</div>
        </div>
        <div className={`ui-r-xl ui-border ${s.boxAccrued}`}>
          <div className={`ui-text-muted ui-fs-sm ui-fw-heavy ${s.balance}`}>{t('tips.accrued')}</div>
          <div className={`ui-text-main ui-fs-xl ui-fw-heavy ${s.box}`}>{formatForDisplay(balance.accrued)}</div>
        </div>
        <div className={`ui-r-xl ui-border ${s.boxAccrued}`}>
          <div className={`ui-text-muted ui-fs-sm ui-fw-heavy ${s.balance}`}>{t('tips.paidOut')}</div>
          <div className={`ui-text-main ui-fs-xl ui-fw-heavy ${s.box}`}>{formatForDisplay(balance.paid)}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={`ui-r-xl ui-border ${s.formRecordPayout}`}>
        <h3 className={`ui-text-main ${s.recordPayout}`}>{t('tips.recordPayout')}</h3>
        <div className={`ui-gap-4 ${s.boxAmount}`}>
          <label className="ui-stack ui-gap-2">
            <span className="ui-text-muted ui-fs-sm ui-fw-bold">{t('tips.amount')}</span>
            <input type="number" step="0.01" min="0" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={`ui-r-md ui-border ui-text-main ${s.input}`} />
          </label>
          <label className="ui-stack ui-gap-2">
            <span className="ui-text-muted ui-fs-sm ui-fw-bold">{t('tips.method')}</span>
            <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className={`ui-r-md ui-border ui-text-main ${s.input}`}>
              <option value="cash">{t('tips.methodCash')}</option>
              <option value="payroll">{t('tips.methodPayroll')}</option>
              <option value="transfer">{t('tips.methodTransfer')}</option>
              <option value="other">{t('tips.methodOther')}</option>
            </select>
          </label>
          <label className="ui-stack ui-gap-2">
            <span className="ui-text-muted ui-fs-sm ui-fw-bold">{t('tips.recipient')}</span>
            <input type="text" value={form.recipient} onChange={(e) => setForm({ ...form, recipient: e.target.value })} placeholder={t('tips.recipientPlaceholder')} className={`ui-r-md ui-border ui-text-main ${s.input}`} />
          </label>
          <label className="ui-stack ui-gap-2">
            <span className="ui-text-muted ui-fs-sm ui-fw-bold">{t('tips.note')}</span>
            <input type="text" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={`ui-r-md ui-border ui-text-main ${s.input}`} />
          </label>
        </div>
        <div className={`ui-flex ${s.row}`}>
          <button type="submit" disabled={saving} className={`ui-r-md ui-fw-heavy ${s.btn} ${(saving) ? s.btnOn : s.btnOff}`}>
            {saving ? t('common.saving') : t('tips.btnRecord')}
          </button>
        </div>
      </form>

      <div className={`ui-r-xl ui-border ${s.boxAccrued}`}>
        <h3 className={`ui-text-main ${s.recordPayout}`}>{t('tips.ledger')}</h3>
        {events.length === 0 ? (
          <p className={`ui-text-muted ${s.noEvents}`}>{t('tips.noEvents')}</p>
        ) : (
          <div className="ui-stack ui-gap-3">
            {events.slice(0, 200).map((ev) => (
              <div key={ev.id} className={`ui-r-md ui-border ui-row ui-spread ${s.row2}`}>
                <div className="ui-row ui-gap-4">
                  <span className={`ui-r-round ${s.text}`} style={{ background: eventColor(ev.event_type) }} />
                  <div>
                    <div className="ui-text-main ui-fw-heavy">{eventLabel(ev.event_type)}</div>
                    <div className="ui-text-muted ui-fs-xs">
                      {new Date(ev.created_at).toLocaleString()} {ev.actor ? `· ${ev.actor}` : ''} {ev.reason ? `· ${ev.reason}` : ''}
                    </div>
                  </div>
                </div>
                <div className={`ui-fw-heavy ${(Number(ev.delta_cents) >= 0) ? s.boxOn2 : s.boxOff2}`}>
                  {Number(ev.delta_cents) >= 0 ? '+' : ''}{formatForDisplay(Number(ev.delta_cents))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TipsTab;
