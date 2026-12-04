import { Fragment, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { useDialog } from '../../hooks/useDialog';
import { formatForDisplay, fromCents, toCents } from '../../utils/moneyUtils';
import { computeSettlement, normalizeSplitType, splitLabel } from '../../utils/vendorUtils';
import { recordVendorPayout, reverseVendorPayout } from '../../services/vendorPayoutsService';
import { writeExpense } from '../../services/expenseLedger';
import { shareElementAsPNG, shareBlob } from '../../utils/sharingUtils';
import { buildVendorStatementPdf } from '../../utils/vendorStatementPdf';
import VendorStatement from './VendorStatement';
import InfoTip from '../shared/InfoTip';
import css from './VendorsTab.module.css';

// The active cashier (for stamping who recorded a payout), best-effort.
function activeCashierName() {
  try {
    const raw = localStorage.getItem('tinypos_activeCashier');
    if (raw) return JSON.parse(raw)?.name || null;
  } catch { /* noop */ }
  return null;
}

// A recorded payout "covers" the report range if its settled period overlaps it.
// Falls back to the created_at date when a payout has no stored period.
function payoutInRange(p, from, to) {
  const pf = p.period_from || (p.created_at ? p.created_at.slice(0, 10) : null);
  const pt = p.period_to || pf;
  if (!pf || !pt) return true;
  if (from && pt < from) return false;
  if (to && pf > to) return false;
  return true;
}

// Default the report to the current calendar month (local time).
function defaultRange() {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const iso = (d) => d.toISOString().slice(0, 10);
  return { from: iso(first), to: iso(now) };
}


const EMPTY_FORM = { name: '', contact: '', commissionPercent: '0', splitType: 'percentage', commissionBase: 'gross', isActive: true };

function VendorsTab({ vendors = [], sales = [], menuData = null, payouts = [], taxRate = 16, branding = {}, brandColor = '#f28b05', onAddVendor, onUpdateVendor, onDeleteVendor }) {
  const { t } = useTranslation();
  const { showAlert, showConfirm } = useDialog();

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [range, setRange] = useState(defaultRange);
  const [expanded, setExpanded] = useState(null);
  const [useMenuFallback, setUseMenuFallback] = useState(false);
  const [payFor, setPayFor] = useState(null);   // settlement row being paid
  const [payForm, setPayForm] = useState({ amount: '', method: 'cash', note: '', postExpense: true });
  const [statementRow, setStatementRow] = useState(null); // row being rendered for share
  const [shareRow, setShareRow] = useState(null);         // row whose format chooser is open
  const [sharing, setSharing] = useState(false);

  // Map current menu item id -> its vendor assignment, for retroactively
  // attributing pre-tagging sale lines (those with no vendor snapshot).
  const itemVendorMap = useMemo(() => {
    const map = new Map();
    const cats = menuData?.categories || {};
    Object.values(cats).forEach((items) => {
      (items || []).forEach((it) => {
        if (it?.id != null && it.vendorId) {
          map.set(String(it.id), { vendorId: it.vendorId, vendorName: it.vendorName || '', vendorUnitCostCents: it.vendorUnitCostCents || 0, vendorSplitType: it.vendorSplitType || '' });
        }
      });
    });
    return map;
  }, [menuData]);

  const resetForm = () => { setForm(EMPTY_FORM); setEditingId(null); };

  const startEdit = (v) => {
    setEditingId(v.id);
    setForm({ name: v.name, contact: v.contact || '', commissionPercent: String(v.commissionPercent ?? 0), splitType: normalizeSplitType(v.splitType), commissionBase: v.commissionBase === 'base' ? 'base' : 'gross', isActive: v.isActive !== false });
  };

  const saveVendor = async () => {
    if (!form.name.trim()) return showAlert(t('vendors.title'), t('vendors.nameRequired'));
    setBusy(true);
    try {
      const payload = {
        name: form.name.trim(),
        contact: form.contact.trim(),
        commissionPercent: Math.max(0, Math.min(100, Number(form.commissionPercent) || 0)),
        splitType: normalizeSplitType(form.splitType),
        commissionBase: form.commissionBase === 'base' ? 'base' : 'gross',
        isActive: form.isActive,
      };
      if (editingId) await onUpdateVendor(editingId, payload);
      else await onAddVendor(payload);
      resetForm();
    } catch (e) {
      showAlert(t('vendors.title'), e.message);
    } finally {
      setBusy(false);
    }
  };

  const removeVendor = (v) => {
    showConfirm(t('vendors.deleteConfirmTitle'), t('vendors.deleteConfirmBody'), async () => {
      setBusy(true);
      try { await onDeleteVendor(v.id); if (editingId === v.id) resetForm(); }
      catch (e) { showAlert(t('vendors.title'), e.message); }
      finally { setBusy(false); }
    });
  };

  // --- Settlement report -----------------------------------------------------
  const settlement = useMemo(() => {
    const fromMs = range.from ? Date.parse(`${range.from}T00:00:00`) : null;
    const toMs = range.to ? Date.parse(`${range.to}T23:59:59.999`) : null;
    return computeSettlement(sales, vendors, { fromMs, toMs, taxRate, itemVendorMap: useMenuFallback ? itemVendorMap : null });
  }, [sales, vendors, range, taxRate, useMenuFallback, itemVendorMap]);

  // Payouts already recorded that overlap the report range, summed per vendor.
  // Keyed by vendor_id when present, else by name (so deleted vendors still match).
  const paidInRange = useMemo(() => {
    const map = new Map();
    (payouts || []).forEach((p) => {
      if (!payoutInRange(p, range.from, range.to)) return;
      const key = p.vendor_id ? `id:${p.vendor_id}` : `name:${p.vendor_name}`;
      map.set(key, (map.get(key) || 0) + (Number(p.amount) || 0));
    });
    return map;
  }, [payouts, range]);

  const paidFor = (row) => {
    const byId = row.vendorId ? paidInRange.get(`id:${row.vendorId}`) : 0;
    return byId || paidInRange.get(`name:${row.vendorName}`) || 0;
  };

  // --- Record a payment against a frozen statement ---------------------------
  const openPay = (row) => {
    const balance = row.payoutCents - paidFor(row);
    setPayFor(row);
    setPayForm({ amount: fromCents(Math.max(0, balance)).toFixed(2), method: 'cash', note: '', postExpense: true });
  };

  const submitPay = async () => {
    if (!payFor) return;
    const amountCents = toCents(payForm.amount || 0);
    if (!amountCents) return showAlert(t('vendors.payTitle'), t('vendors.payAmountRequired'));
    const cashier = activeCashierName();
    setBusy(true);
    try {
      await recordVendorPayout({
        vendorId: payFor.vendorId,
        vendorName: payFor.vendorName,
        periodFrom: range.from || null,
        periodTo: range.to || null,
        owedCents: payFor.payoutCents,
        amountCents,
        method: payForm.method,
        note: payForm.note?.trim() || null,
        cashierName: cashier,
        // Freeze the statement so this payment is anchored to a locked number.
        statement: {
          range: { from: range.from, to: range.to },
          menuFallback: useMenuFallback,
          splitType: payFor.splitType,
          commissionPercent: payFor.commissionPercent,
          postedToExpenses: !!payForm.postExpense,
          totals: {
            units: payFor.units, grossCents: payFor.grossCents, refundCents: payFor.refundCents,
            costCents: payFor.costCents, netCents: payFor.netCents,
            commissionCents: payFor.commissionCents, payoutCents: payFor.payoutCents,
          },
          items: payFor.items,
        },
      });
      // Post the disbursement to the expense/cash-out ledger so it reconciles
      // against revenue in Analytics. This is a cash-flow entry (settling the
      // vendor-payable liability), not a second P&L expense — see books summary.
      if (payForm.postExpense) {
        try {
          await writeExpense({
            amountCents,
            reason: `${t('vendors.expenseReason')}: ${payFor.vendorName}`,
            category: t('vendors.expenseCategory'),
            cashierName: cashier,
          });
        } catch (e) { console.warn('vendor payout expense post failed', e); }
      }
      setPayFor(null);
    } catch (e) {
      showAlert(t('vendors.payTitle'), e.message);
    } finally {
      setBusy(false);
    }
  };

  // Render a premium per-vendor statement off-screen, snapshot it, and open the
  // share sheet (falls back to download). format: 'png' (quick, for friends) or
  // 'pdf' (professional). Two RAFs let the off-screen node paint first.
  const shareStatement = async (row, format, download = false) => {
    if (sharing) return;
    setShareRow(null);
    setSharing(true);
    try {
      const safe = (row.vendorName || 'vendor').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      const base = `estado-${safe}_${range.from || ''}_${range.to || ''}`;
      const meta = { download, title: t('vendors.statementTitle'), text: `${row.vendorName} · ${range.from || ''} → ${range.to || ''}` };
      if (format === 'pdf') {
        // Vector PDF (selectable text) — built directly, no off-screen capture.
        const blob = await buildVendorStatementPdf(row, { paidCents: paidFor(row), range, branding, brandColor, t });
        await shareBlob(blob, `${base}.pdf`, meta);
      } else {
        // PNG snapshot of the premium card — render off-screen, then capture.
        setStatementRow(row);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await shareElementAsPNG('vendor-statement-capture', `${base}.png`, meta);
      }
    } catch (e) {
      showAlert(t('vendors.statementTitle'), e.message);
    } finally {
      setStatementRow(null);
      setSharing(false);
    }
  };

  const undoPayout = (p) => {
    showConfirm(t('vendors.reverseTitle'), t('vendors.reverseBody'), async () => {
      setBusy(true);
      try {
        await reverseVendorPayout(p);
        // Offset the linked cash-out entry so the drawer/books net back.
        if (p.data?.postedToExpenses) {
          try {
            await writeExpense({
              amountCents: -Math.round(Number(p.amount) || 0),
              reason: `${t('vendors.expenseReversalReason')}: ${p.vendor_name}`,
              category: t('vendors.expenseCategory'),
              cashierName: activeCashierName(),
            });
          } catch (e) { console.warn('vendor payout expense reversal failed', e); }
        }
      }
      catch (e) { showAlert(t('vendors.payTitle'), e.message); }
      finally { setBusy(false); }
    });
  };

  const exportCSV = () => {
    const head = [t('vendors.colVendor'), t('vendors.colUnits'), t('vendors.colGross'), t('vendors.colRefunds'), t('vendors.colNet'), t('vendors.colBase'), t('vendors.colTax'), t('vendors.colCommission'), t('vendors.colPayout')];
    const lines = [head.join(',')];
    const money = (c) => fromCents(c).toFixed(2);
    const esc = (s) => `"${String(s).replace(/"/g, '""')}"`;
    settlement.rows.forEach((r) => {
      lines.push([esc(r.vendorName), r.units, money(r.grossCents), money(r.refundCents), money(r.netCents), money(r.baseCents), money(r.taxCents), money(r.commissionCents), money(r.payoutCents)].join(','));
      r.items.forEach((it) => {
        lines.push([esc(`   ${it.name}`), it.units, money(it.grossCents), '', '', '', '', '', ''].join(','));
      });
    });
    const { totals } = settlement;
    lines.push([esc(t('vendors.totals')), totals.units, money(totals.grossCents), money(totals.refundCents), money(totals.netCents), money(totals.baseCents), money(totals.taxCents), money(totals.commissionCents), money(totals.payoutCents)].join(','));

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vendor-settlement_${range.from || 'all'}_${range.to || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const { rows, totals } = settlement;
  const totalPaid = [...paidInRange.values()].reduce((s, v) => s + v, 0);
  const totalVendorOwed = rows.filter((r) => !r.isHouse).reduce((s, r) => s + r.payoutCents, 0);
  const totalBalance = totalVendorOwed - totalPaid;

  return (
    <div>
      <h2 className={`ui-text-main ${css.title}`}>{t('vendors.title')}{' '}<InfoTip text={t('pageInfo.vendors')} section="vendors" /></h2>
      <p className={`ui-text-muted ${css.subtitle}`}>{t('vendors.subtitle')}</p>

      {/* --- REGISTRY --- */}
      <div className={css.card}>
        <h3 className={`ui-row ui-gap-3 ui-text-main ${css.registry}`}>
          <Icon icon="lucide:store" className={css.Icon} />
          {t('vendors.registry')}
        </h3>

        <div className={`ui-gap-4 ${css.boxName}`}>
          <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold">
            {t('vendors.name')}
            <input className={css.input_} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="AldaGs" />
          </label>
          <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold">
            {t('vendors.contact')}
            <input className={css.input_} value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="55…" />
          </label>
          <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold">
            {t('vendors.splitType')}
            <select className={`${css.input_} ${css.selectSplitPercentage}`} value={form.splitType} onChange={(e) => setForm({ ...form, splitType: e.target.value })}>
              <option value="percentage">{t('vendors.splitPercentage')}</option>
              <option value="cost">{t('vendors.splitCost')}</option>
              <option value="fixed">{t('vendors.splitFixed')}</option>
            </select>
          </label>
          {/* Commission % stays editable for cost-recovery vendors too: it
              applies to any product overridden to a commission split. */}
          {(
            <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold">
              {t('vendors.commission')}
              <input className={css.input_} type="number" min="0" max="100" step="0.5" value={form.commissionPercent} onChange={(e) => setForm({ ...form, commissionPercent: e.target.value })} />
            </label>
          )}
          <label className={`ui-row ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold ui-clickable ${css.active}`}>
            <input type="checkbox" className="switch" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            {t('vendors.active')}
          </label>
          <div className="ui-flex ui-gap-3">
            <button disabled={busy} onClick={saveVendor} className={`ui-r-md ui-row ui-gap-2 ui-fw-heavy ui-clickable ${css.row}`}>
              <Icon icon="lucide:save" />{editingId ? t('vendors.save') : t('vendors.addVendor')}
            </button>
            {editingId && (
              <button disabled={busy} onClick={resetForm} className={`ui-border ui-r-md ui-text-main ui-fw-bold ui-clickable ${css.cancel}`}>
                {t('vendors.cancel')}
              </button>
            )}
          </div>
        </div>
        {form.splitType !== 'percentage' && (
          <div className={`ui-text-muted ui-fs-xs ${css.box}`}>{t(form.splitType === 'fixed' ? 'vendors.fixedPerItemNote' : 'vendors.costPerItemNote')}</div>
        )}
        {(
          <label className={`ui-stack ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold ${css.commissionBaseLabel}`}>
            {t('vendors.commissionBaseLabel')}
            <select className={`${css.input_} ${css.selectSplitPercentage}`} value={form.commissionBase} onChange={(e) => setForm({ ...form, commissionBase: e.target.value })}>
              <option value="gross">{t('vendors.commissionBaseGross')}</option>
              <option value="base">{t('vendors.commissionBaseBase')}</option>
            </select>
          </label>
        )}
        <p className={`ui-text-muted ui-fs-xs ${css.commissionHint}`}>{t('vendors.commissionHint')}</p>

        {vendors.length === 0 ? (
          <p className="ui-text-muted">{t('vendors.noVendors')}</p>
        ) : (
          <div className="ui-stack ui-gap-3">
            {vendors.map((v) => (
              <div key={v.id} className={`ui-r-md ui-border ui-row ui-gap-4 ${css.cancel}`}>
                <div className="ui-grow">
                  <div className="ui-text-main ui-fw-bold">
                    {v.name}{v.isActive === false ? ' · ✕' : ''}
                  </div>
                  <div className="ui-text-muted ui-fs-xs">
                    {v.contact ? `${v.contact} · ` : ''}
                    {v.splitType === 'percentage'
                      ? `${t('vendors.commission')}: ${v.commissionPercent}%`
                      : `${splitLabel(v.splitType, v.commissionPercent, t)} · ${v.commissionPercent}%`}
                  </div>
                </div>
                <button onClick={() => startEdit(v)} title={t('vendors.edit')} className={`ui-border ui-r-md ui-text-brand ui-clickable ${css.btnEdit}`}>
                  <Icon icon="lucide:edit-3" />
                </button>
                <button onClick={() => removeVendor(v)} title={t('vendors.delete')} className={`ui-border ui-r-md ui-clickable ${css.btnDelete}`}>
                  <Icon icon="lucide:trash-2" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- SETTLEMENT REPORT --- */}
      <div className={css.card}>
        <div className={`ui-flex ui-spread ui-wrap ui-gap-4 ${css.rowReport}`}>
          <h3 className={`ui-row ui-gap-3 ui-text-main ${css.report}`}>
            <Icon icon="lucide:scale" className={css.Icon} />
            {t('vendors.report')}
          </h3>
          <div className={`ui-flex ui-wrap ui-gap-4 ${css.rowFrom}`}>
            <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-xs ui-fw-bold">
              {t('vendors.from')}
              <input className={css.input_} type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
            </label>
            <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-xs ui-fw-bold">
              {t('vendors.to')}
              <input className={css.input_} type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
            </label>
            <button onClick={exportCSV} className={`ui-r-md ui-row ui-gap-2 ui-fw-heavy ui-clickable ${css.exportCSV}`}>
              <Icon icon="lucide:download" />{t('vendors.exportCSV')}
            </button>
          </div>
        </div>

        {itemVendorMap.size > 0 && (
          <label className={`ui-r-md ui-border ui-flex ui-gap-3 ui-clickable ${css.rowMenuFallback}`}>
            <input type="checkbox" className={`switch ${css.input}`} checked={useMenuFallback} onChange={(e) => setUseMenuFallback(e.target.checked)} />
            <span>
              <span className="ui-text-main ui-fw-bold">{t('vendors.menuFallback')}</span>
              <span className={`ui-text-muted ui-fs-xs ${css.menuFallbackHint}`}>{t('vendors.menuFallbackHint')}{' '}<InfoTip text={t('vendors.menuFallbackInfo')} section="vendors" /></span>
            </span>
          </label>
        )}

        {rows.length === 0 ? (
          <p className="ui-text-muted">{t('vendors.noSales')}</p>
        ) : (
          <div className={css.boxColVendor}>
            <table className={css.tableColVendor}>
              <thead>
                <tr className="ui-sep-b">
                  <th className={`${css.th} ${css.colVendor}`}>{t('vendors.colVendor')}</th>
                  <th className={css.th}>{t('vendors.colUnits')}</th>
                  <th className={css.th}>{t('vendors.colGross')}</th>
                  <th className={css.th}>{t('vendors.colRefunds')}</th>
                  <th className={css.th}>{t('vendors.colNet')}</th>
                  <th className={css.th}>{t('vendors.colCommission')}</th>
                  <th className={css.th}>{t('vendors.colPayout')}</th>
                  <th className={css.th}>{t('vendors.colPaid')}</th>
                  <th className={css.th}>{t('vendors.colBalance')}</th>
                  <th className={css.th}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <Fragment key={r.key}>
                    <tr className="ui-sep-b ui-clickable" onClick={() => setExpanded(expanded === r.key ? null : r.key)}>
                      <td className={`${css.td} ${css.colVendor}`}>
                        <Icon icon={expanded === r.key ? 'lucide:chevron-down' : 'lucide:chevron-right'} className={css.Icon2} />
                        {r.vendorName}{r.isHouse ? ` · ${t('vendors.house')}` : ` · ${r.splitType === 'percentage' ? `${r.commissionPercent}%` : splitLabel(r.splitType, r.commissionPercent, t)}`}
                      </td>
                      <td className={css.td}>{r.units}</td>
                      <td className={css.td}>{formatForDisplay(r.grossCents)}</td>
                      <td className={css.td} style={{ color: r.refundCents ? '#e74c3c' : 'var(--text-muted)' }}>{r.refundCents ? `-${formatForDisplay(r.refundCents)}` : '—'}</td>
                      <td className={css.td}>{formatForDisplay(r.netCents)}</td>
                      <td className={css.td}>{r.isHouse ? '—' : formatForDisplay(r.commissionCents)}</td>
                      <td className={`${css.td} ${css.Icon}`}>{formatForDisplay(r.payoutCents)}</td>
                      {(() => {
                        if (r.isHouse) return (<><td className={`${css.td} ${css.td2}`}>—</td><td className={`${css.td} ${css.td2}`}>—</td><td className={css.td}></td></>);
                        const paid = paidFor(r);
                        const balance = r.payoutCents - paid;
                        return (
                          <>
                            <td className={css.td} style={{ color: paid ? 'var(--text-main)' : 'var(--text-muted)' }}>{paid ? formatForDisplay(paid) : '—'}</td>
                            <td className={css.td} style={{ color: balance > 0 ? '#e67e22' : (balance < 0 ? '#e74c3c' : '#27ae60') }}>{formatForDisplay(balance)}</td>
                            <td className={`${css.td} ${css.tdShareStatement}`} onClick={(e) => e.stopPropagation()}>
                              <button onClick={() => setShareRow(r)} disabled={sharing} title={t('vendors.shareStatement')} className={`ui-border ui-r-md ui-gap-1 ui-text-brand ui-fw-heavy ui-clickable ${css.btnShareStatement}`}>
                                <Icon icon="lucide:share-2" />
                              </button>
                              <button onClick={() => openPay(r)} title={t('vendors.recordPayment')} className={`ui-r-md ui-gap-1 ui-fw-heavy ui-clickable ${css.btnRecordPayment}`}>
                                <Icon icon="lucide:hand-coins" />
                              </button>
                            </td>
                          </>
                        );
                      })()}
                    </tr>
                    {expanded === r.key && r.items.map((it) => (
                      <tr key={`${r.key}::${it.name}`} className={css.tr}>
                        <td className={`${css.td} ${css.td3}`}>{it.name}</td>
                        <td className={`${css.td} ${css.td4}`}>{it.units}</td>
                        <td className={`${css.td} ${css.td4}`}>{formatForDisplay(it.grossCents)}</td>
                        <td className={css.td} colSpan={7}></td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
              <tfoot>
                <tr className={css.trTotals}>
                  <td className={`${css.td} ${css.colVendor}`}>{t('vendors.totals')}</td>
                  <td className={css.td}>{totals.units}</td>
                  <td className={css.td}>{formatForDisplay(totals.grossCents)}</td>
                  <td className={css.td}>{totals.refundCents ? `-${formatForDisplay(totals.refundCents)}` : '—'}</td>
                  <td className={css.td}>{formatForDisplay(totals.netCents)}</td>
                  <td className={css.td}>{formatForDisplay(totals.commissionCents)}</td>
                  <td className={`${css.td} ${css.Icon}`}>{formatForDisplay(totals.payoutCents)}</td>
                  <td className={css.td}>{totalPaid ? formatForDisplay(totalPaid) : '—'}</td>
                  <td className={css.td} style={{ color: totalBalance > 0 ? '#e67e22' : (totalBalance < 0 ? '#e74c3c' : '#27ae60') }}>{formatForDisplay(totalBalance)}</td>
                  <td className={css.td}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        {rows.length > 0 && (
          <p className={`ui-text-muted ui-fs-xs ${css.payHint}`}>{t('vendors.payHint')}</p>
        )}
      </div>

      {/* --- BOOKS SUMMARY (agent-accounting view) --- */}
      {rows.length > 0 && (() => {
        const houseRow = rows.find((r) => r.isHouse);
        const houseNet = houseRow?.netCents || 0;
        const commissionIncome = totals.commissionCents;       // house contributes 0
        const yourIncome = houseNet + commissionIncome;        // what's actually yours
        const tiles = [
          { label: t('vendors.booksHouseSales'), value: houseNet, color: 'var(--text-main)', hint: t('vendors.booksHouseSalesHint') },
          { label: t('vendors.booksCommissionIncome'), value: commissionIncome, color: '#27ae60', hint: t('vendors.booksCommissionHint') },
          { label: t('vendors.booksIvaCollected'), value: totals.taxCents, color: 'var(--text-main)', hint: t('vendors.booksIvaHint') },
          { label: t('vendors.booksYourIncome'), value: yourIncome, color: '#27ae60', strong: true, hint: t('vendors.booksYourIncomeHint') },
          { label: t('vendors.booksVendorPayable'), value: totalVendorOwed, color: 'var(--text-main)', hint: t('vendors.booksVendorPayableHint') },
          { label: t('vendors.booksPaid'), value: totalPaid, color: 'var(--text-muted)', hint: t('vendors.booksPaidHint') },
          { label: t('vendors.booksOutstanding'), value: totalBalance, color: totalBalance > 0 ? '#e67e22' : '#27ae60', strong: true, hint: t('vendors.booksOutstandingHint') },
        ];
        return (
          <div className={css.card}>
            <h3 className={`ui-row ui-gap-3 ui-text-main ${css.registry}`}>
              <Icon icon="lucide:book-open-check" className={css.Icon} />
              {t('vendors.booksTitle')}
              <InfoTip text={t('vendors.booksNote')} section="vendors" />
            </h3>
            <div className={`ui-gap-4 ${css.box2}`}>
              {tiles.map((tile) => (
                <div key={tile.label} className={`ui-border ui-r-lg ${css.box3}`}>
                  <div className={`ui-text-muted ui-fs-xs ui-fw-bold ${css.box4}`}>{tile.label}{' '}<InfoTip text={tile.hint} section="vendors" /></div>
                  <div className={`ui-fw-heavy ${css.box5} ${(tile.strong) ? css.boxOn : css.boxOff}`} style={{ color: tile.color }}>{formatForDisplay(tile.value)}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* --- PAYOUT HISTORY --- */}
      <div className={css.card}>
        <h3 className={`ui-row ui-gap-3 ui-text-main ${css.registry}`}>
          <Icon icon="lucide:history" className={css.Icon} />
          {t('vendors.history')}
        </h3>
        {(!payouts || payouts.length === 0) ? (
          <p className="ui-text-muted">{t('vendors.historyEmpty')}</p>
        ) : (
          <div className="ui-stack ui-gap-3">
            {payouts.map((p) => (
              <div key={p.local_id || p.id} className={`ui-r-md ui-border ui-row ui-gap-4 ${css.cancel}`}>
                <div className="ui-grow">
                  <div className="ui-text-main ui-fw-bold">
                    {p.vendor_name} · <span className={`${(p.amount < 0) ? css.textOn : css.Icon}`}>{formatForDisplay(Math.round(Number(p.amount) || 0))}</span>
                  </div>
                  <div className="ui-text-muted ui-fs-xs">
                    {new Date(p.created_at).toLocaleDateString()} · {p.method || 'cash'}
                    {p.period_from ? ` · ${p.period_from} → ${p.period_to || ''}` : ''}
                    {p.note ? ` · ${p.note}` : ''}
                  </div>
                </div>
                {p.amount >= 0 && (
                  <button onClick={() => undoPayout(p)} title={t('vendors.reverse')} className={`ui-border ui-r-md ui-clickable ${css.btnDelete}`}>
                    <Icon icon="lucide:undo-2" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- SHARE FORMAT CHOOSER --- */}
      {shareRow && (
        <div onClick={() => setShareRow(null)} className={`ui-center ${css.centerShareStatement}`}>
          <div onClick={(e) => e.stopPropagation()} className={`${css.card} ${css.boxShareStatement}`}>
            <h3 className={`ui-text-main ${css.registry}`}>{t('vendors.shareStatement')}</h3>
            <p className={`ui-text-muted ui-fs-sm ${css.registry}`}>{shareRow.vendorName} · {range.from || ''} → {range.to || ''}</p>
            <div className={`ui-stack ui-gap-4 ${css.stackSharePdf}`}>
              <div className="ui-flex ui-gap-3">
              <button disabled={sharing} onClick={() => shareStatement(shareRow, 'pdf')} className={`ui-r-lg ui-row ui-gap-4 ui-flex-1 ui-clickable ${css.rowSharePdf}`}>
                <Icon icon="lucide:file-text" width="24" />
                <span>
                  <span className={`ui-fs-md ui-fw-heavy ${css.menuFallbackHint}`}>{t('vendors.sharePdf')}</span>
                  <span className={`ui-fs-xs ${css.sharePdfHint}`}>{t('vendors.sharePdfHint')}</span>
                </span>
              </button>
              <button disabled={sharing} onClick={() => shareStatement(shareRow, 'pdf', true)} title={t('vendors.download')} aria-label={t('vendors.download')} className={`ui-border ui-r-lg ui-text-brand ui-clickable ${css.btnDownload}`}>
                  <Icon icon="lucide:download" width="22" />
                </button>
              </div>
              <div className="ui-flex ui-gap-3">
              <button disabled={sharing} onClick={() => shareStatement(shareRow, 'png')} className={`ui-border ui-r-lg ui-row ui-gap-4 ui-flex-1 ui-text-main ui-clickable ${css.rowSharePng}`}>
                <Icon icon="lucide:image" width="24" className={css.Icon} />
                <span>
                  <span className={`ui-fs-md ui-fw-heavy ${css.menuFallbackHint}`}>{t('vendors.sharePng')}</span>
                  <span className={`ui-text-muted ui-fs-xs ${css.menuFallbackHint}`}>{t('vendors.sharePngHint')}</span>
                </span>
              </button>
              <button disabled={sharing} onClick={() => shareStatement(shareRow, 'png', true)} title={t('vendors.download')} aria-label={t('vendors.download')} className={`ui-border ui-r-lg ui-text-brand ui-clickable ${css.btnDownload}`}>
                  <Icon icon="lucide:download" width="22" />
                </button>
              </div>
              <button disabled={sharing} onClick={() => setShareRow(null)} className={`ui-text-muted ui-fw-bold ui-clickable ${css.payCancel}`}>
                {t('vendors.payCancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- OFF-SCREEN STATEMENT (rendered only while sharing) --- */}
      {statementRow && (
        <div className={css.box6} aria-hidden="true">
          <VendorStatement
            id="vendor-statement-capture"
            row={statementRow}
            paidCents={paidFor(statementRow)}
            range={range}
            branding={branding}
            accent={brandColor}
            t={t}
          />
        </div>
      )}

      {/* --- RECORD PAYMENT MODAL --- */}
      {payFor && (
        <div onClick={() => setPayFor(null)} className={`ui-center ${css.centerShareStatement}`}>
          <div onClick={(e) => e.stopPropagation()} className={`${css.card} ${css.boxShareStatement}`}>
            <h3 className={`ui-text-main ${css.registry}`}>{t('vendors.payTitle')}</h3>
            <p className={`ui-text-muted ui-fs-sm ${css.registry}`}>
              {payFor.vendorName} · {t('vendors.colPayout')}: <strong>{formatForDisplay(payFor.payoutCents)}</strong>
              {' · '}{t('vendors.colBalance')}: <strong>{formatForDisplay(payFor.payoutCents - paidFor(payFor))}</strong>
            </p>
            <div className={`ui-stack ui-gap-4 ${css.stackSharePdf}`}>
              <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold">
                {t('vendors.payAmount')}
                <input className={css.input_} type="number" min="0" step="0.01" autoFocus value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
              </label>
              <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold">
                {t('vendors.payMethod')}
                <select className={`${css.input_} ${css.selectSplitPercentage}`} value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                  <option value="cash">{t('vendors.methodCash')}</option>
                  <option value="transfer">{t('vendors.methodTransfer')}</option>
                  <option value="other">{t('vendors.methodOther')}</option>
                </select>
              </label>
              <label className="ui-stack ui-gap-2 ui-text-muted ui-fs-sm ui-fw-bold">
                {t('vendors.payNote')}
                <input className={css.input_} value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} />
              </label>
              <label className={`ui-flex ui-gap-3 ui-text-muted ui-fs-sm ui-clickable ${css.rowPayPostExpense}`}>
                <input type="checkbox" checked={payForm.postExpense} onChange={(e) => setPayForm({ ...payForm, postExpense: e.target.checked })} className={css.input} />
                <span>
                  <span className="ui-text-main ui-fw-bold">{t('vendors.payPostExpense')}</span>
                  <span className={`ui-fs-xs ${css.menuFallbackHint}`}>{t('vendors.payPostExpenseHint')}</span>
                </span>
              </label>
              <div className={`ui-flex ui-gap-3 ${css.rowPayCancel}`}>
                <button disabled={busy} onClick={() => setPayFor(null)} className={`ui-border ui-r-md ui-text-main ui-fw-bold ui-clickable ${css.cancel}`}>
                  {t('vendors.payCancel')}
                </button>
                <button disabled={busy} onClick={submitPay} className={`ui-r-md ui-row ui-gap-2 ui-fw-heavy ui-clickable ${css.row}`}>
                  <Icon icon="lucide:hand-coins" />{t('vendors.payConfirm')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VendorsTab;
