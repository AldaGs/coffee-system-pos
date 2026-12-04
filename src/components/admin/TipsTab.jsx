import { useState, useMemo } from 'react';
import { Icon } from '@iconify/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { useTranslation } from '../../hooks/useTranslation';
import { useDialog } from '../../hooks/useDialog';
import { formatForDisplay, toCents } from '../../utils/moneyUtils';
import { recordTipPayout } from '../../services/tipsService';
import InfoTip from '../shared/InfoTip';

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
      <div className="admin-section-header" style={{ marginBottom: '24px' }}>
        <h1 className="ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: 0 }}>{t('tips.title')}{' '}<InfoTip text={t('pageInfo.tips')} section="tips" /></h1>
        <p className="ui-text-muted ui-fs-lg" style={{ margin: '4px 0 0 0' }}>{t('tips.subtitle')}</p>
      </div>

      <div className="ui-gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', marginBottom: '32px' }}>
        <div className="ui-r-xl ui-border" style={{ background: 'var(--bg-surface)', padding: '24px', borderTop: '2px solid #16a085' }}>
          <div className="ui-text-muted ui-fs-sm ui-fw-heavy" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{t('tips.balance')}</div>
          <div className="ui-fs-2xl ui-fw-heavy" style={{ color: balance.balance < 0 ? '#e74c3c' : '#16a085', marginTop: 6 }}>{formatForDisplay(balance.balance)}</div>
        </div>
        <div className="ui-r-xl ui-border" style={{ background: 'var(--bg-surface)', padding: '24px' }}>
          <div className="ui-text-muted ui-fs-sm ui-fw-heavy" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{t('tips.accrued')}</div>
          <div className="ui-text-main ui-fs-xl ui-fw-heavy" style={{ marginTop: 6 }}>{formatForDisplay(balance.accrued)}</div>
        </div>
        <div className="ui-r-xl ui-border" style={{ background: 'var(--bg-surface)', padding: '24px' }}>
          <div className="ui-text-muted ui-fs-sm ui-fw-heavy" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{t('tips.paidOut')}</div>
          <div className="ui-text-main ui-fs-xl ui-fw-heavy" style={{ marginTop: 6 }}>{formatForDisplay(balance.paid)}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="ui-r-xl ui-border" style={{ background: 'var(--bg-surface)', padding: '24px', marginBottom: '32px' }}>
        <h3 className="ui-text-main" style={{ marginTop: 0 }}>{t('tips.recordPayout')}</h3>
        <div className="ui-gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <label className="ui-stack ui-gap-2">
            <span className="ui-text-muted ui-fs-sm ui-fw-bold">{t('tips.amount')}</span>
            <input type="number" step="0.01" min="0" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ padding: '12px', background: 'var(--bg-main)' }} />
          </label>
          <label className="ui-stack ui-gap-2">
            <span className="ui-text-muted ui-fs-sm ui-fw-bold">{t('tips.method')}</span>
            <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ padding: '12px', background: 'var(--bg-main)' }}>
              <option value="cash">{t('tips.methodCash')}</option>
              <option value="payroll">{t('tips.methodPayroll')}</option>
              <option value="transfer">{t('tips.methodTransfer')}</option>
              <option value="other">{t('tips.methodOther')}</option>
            </select>
          </label>
          <label className="ui-stack ui-gap-2">
            <span className="ui-text-muted ui-fs-sm ui-fw-bold">{t('tips.recipient')}</span>
            <input type="text" value={form.recipient} onChange={(e) => setForm({ ...form, recipient: e.target.value })} placeholder={t('tips.recipientPlaceholder')} className="ui-r-md ui-border ui-text-main" style={{ padding: '12px', background: 'var(--bg-main)' }} />
          </label>
          <label className="ui-stack ui-gap-2">
            <span className="ui-text-muted ui-fs-sm ui-fw-bold">{t('tips.note')}</span>
            <input type="text" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className="ui-r-md ui-border ui-text-main" style={{ padding: '12px', background: 'var(--bg-main)' }} />
          </label>
        </div>
        <div className="ui-flex" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
          <button type="submit" disabled={saving} className="ui-r-md ui-fw-heavy" style={{ padding: '12px 24px', background: 'var(--brand-color)', color: 'white', border: 'none', cursor: saving ? 'wait' : 'pointer' }}>
            {saving ? t('common.saving') : t('tips.btnRecord')}
          </button>
        </div>
      </form>

      <div className="ui-r-xl ui-border" style={{ background: 'var(--bg-surface)', padding: '24px' }}>
        <h3 className="ui-text-main" style={{ marginTop: 0 }}>{t('tips.ledger')}</h3>
        {events.length === 0 ? (
          <p className="ui-text-muted" style={{ fontStyle: 'italic' }}>{t('tips.noEvents')}</p>
        ) : (
          <div className="ui-stack ui-gap-3">
            {events.slice(0, 200).map((ev) => (
              <div key={ev.id} className="ui-r-md ui-border ui-row ui-spread" style={{ padding: '12px 14px', background: 'var(--bg-main)' }}>
                <div className="ui-row ui-gap-4">
                  <span className="ui-r-round" style={{ width: 8, height: 8, background: eventColor(ev.event_type) }} />
                  <div>
                    <div className="ui-text-main ui-fw-heavy">{eventLabel(ev.event_type)}</div>
                    <div className="ui-text-muted ui-fs-xs">
                      {new Date(ev.created_at).toLocaleString()} {ev.actor ? `· ${ev.actor}` : ''} {ev.reason ? `· ${ev.reason}` : ''}
                    </div>
                  </div>
                </div>
                <div className="ui-fw-heavy" style={{ color: Number(ev.delta_cents) >= 0 ? '#27ae60' : '#e67e22' }}>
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
