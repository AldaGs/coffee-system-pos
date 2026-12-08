import { useMemo } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { formatForDisplay, millicentsToCents, normalizeUnitCostToMillicents } from '../../utils/moneyUtils';
import { computeCogsAndWastage } from '../../utils/cogsMath';
import SalesTrends from './SalesTrends';
import InfoTip from '../shared/InfoTip';
import css from './AnalyticsTab.module.css';

function AnalyticsTab({ timeFilter, setTimeFilter, dateRange, setDateRange, handleDownloadCSV, totalRevenue, totalExpenses, topItemsArray, filteredSales, inventoryLogs = [], inventoryItems = [], filteredExpenses = [], allSales = [], tipPayouts = [], salesByMethod = {} }) {
  const { t } = useTranslation();
  const tip = (key) => <InfoTip text={t(`analytics.info.${key}`)} section="analytics" />;

  // --- TRUE PROFIT MATH ENGINE ---
  const { totalCOGS, totalWastage, trueGrossProfit, trueNetProfit, totalTips } = useMemo(() => {
    // Tips are a custodial liability, not revenue. "Tips earned this period"
    // = tip_amount - tip_refunded for each sale. Legacy rows (pre-ledger) fall
    // back to a pro-rata heuristic against refund_amount.
    let tips = 0;
    filteredSales.forEach(sale => {
      const tip = Number(sale.tip_amount) || 0;
      if (!tip) return;
      const hasLedger = sale.tip_refunded !== undefined && sale.tip_refunded !== null;
      if (hasLedger) {
        tips += Math.max(0, tip - Number(sale.tip_refunded));
        return;
      }
      if (sale.status === 'refunded') return;
      if (sale.status === 'partial_refund') {
        const total = Number(sale.total_amount) || 0;
        const refund = Number(sale.refund_amount) || 0;
        const keptRatio = total > 0 ? Math.max(0, 1 - refund / total) : 0;
        tips += Math.round(tip * keptRatio);
      } else {
        tips += tip;
      }
    });

    const { totalCOGS: cogs, totalWastage: waste } = computeCogsAndWastage({
      filteredSales, inventoryLogs, inventoryItems, timeFilter, dateRange
    });

    const gross = totalRevenue - cogs;
    const net = gross - waste - totalExpenses;

    return {
      totalCOGS: cogs,
      totalWastage: waste,
      trueGrossProfit: gross,
      trueNetProfit: net,
      totalTips: tips
    };
  }, [filteredSales, inventoryLogs, inventoryItems, totalRevenue, totalExpenses, timeFilter, dateRange]);

  // Outstanding tip liability across ALL time (balance-sheet figure, period-independent).
  // Accrued = SUM(tip_amount - tip_refunded) on every sale ever.
  // Paid out = SUM(amount) on every tip_payouts row.
  // Payable = Accrued - Paid out. Should be >= 0; negative means the shop
  // paid out more than was collected (over-payment / data drift) — flag it.
  const tipsPayable = useMemo(() => {
    const accrued = (allSales || []).reduce((sum, s) => {
      const tip = Number(s.tip_amount) || 0;
      const refunded = Number(s.tip_refunded) || 0;
      return sum + Math.max(0, tip - refunded);
    }, 0);
    const paid = (tipPayouts || []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return { accrued, paid, balance: accrued - paid };
  }, [allSales, tipPayouts]);

  // COGS by sold product + count of items sold with no inventory tracking.
  // Allocation: each sale-type log is attributed to its ticket; the ticket's
  // total cost is then split across its line items proportionally to each
  // line's revenue (basePrice * qty). Items without inventoryMode/recipe
  // linkage are flagged separately so the user knows COGS is understated.
  const { cogsByProduct, untrackedItemCount } = useMemo(() => {
    // Join sales <-> logs on the strongest available key. Build a Set of valid
    // ticket_ids from sales, and a Set of timestamps. For each log, attribute
    // its cost to (a) the sale that shares its ticket_id, or failing that
    // (b) the sale that shares its created_at instant. This matches the
    // totalCOGS engine in cogsMath.js and rescues legacy sales whose row in
    // `sales` was written before ticket_id was populated.
    const relevantTicketIds = new Set(
      filteredSales
        .map(sale => sale.ticket_id)
        .filter(tid => tid !== undefined && tid !== null && tid !== '')
        .map(String)
    );
    const salesByTimestamp = new Map();
    filteredSales.forEach(sale => {
      if (sale.created_at) salesByTimestamp.set(sale.created_at, sale);
    });

    const saleJoinKey = (sale) => {
      const tid = sale.ticket_id ? String(sale.ticket_id) : null;
      return tid ? `t:${tid}` : `ts:${sale.created_at}`;
    };

    const costByJoinKey = new Map();
    inventoryLogs.forEach(log => {
      // 'refund_return' carries a negative qty and the refunded sale's
      // ticket_id, so it lands in the same bucket and nets the returned stock's
      // cost back out of that ticket's COGS (matches cogsMath.js).
      if (log.deduction_type !== 'sale' && log.deduction_type !== 'refund_return') return;
      const hasLogTicket = log.ticket_id !== undefined && log.ticket_id !== null && log.ticket_id !== '';
      let joinKey = null;
      if (hasLogTicket && relevantTicketIds.has(String(log.ticket_id))) {
        joinKey = `t:${String(log.ticket_id)}`;
      } else if (salesByTimestamp.has(log.created_at)) {
        joinKey = `ts:${log.created_at}`;
      }
      if (!joinKey) return;
      const matchedItem = inventoryItems.find(i => i.name === log.item_name);
      const fallbackCost = matchedItem ? matchedItem.unit_cost : 0;
      const rawCost = (log.unit_cost !== undefined && log.unit_cost !== null) ? log.unit_cost : fallbackCost;
      const unitCost = normalizeUnitCostToMillicents(rawCost);
      const impact = millicentsToCents(log.qty_deducted * unitCost);
      costByJoinKey.set(joinKey, (costByJoinKey.get(joinKey) || 0) + impact);
    });

    const byProduct = {};
    let untrackedQty = 0;

    filteredSales.forEach(sale => {
      const ticketCogs = costByJoinKey.get(saleJoinKey(sale)) || 0;
      const items = Array.isArray(sale.items) ? sale.items : [];
      if (items.length === 0) return;

      // Only inventory-backed items absorb COGS. Lines like "Envio" or other
      // fee items (inventoryMode: 'none') have no stock cost — allocating to
      // them inflates their "COGS" and starves real products.
      const trackedFlags = items.map(it =>
        (it.inventoryMode === 'standard' && it.linkedWarehouseId) ||
        (it.inventoryMode === 'recipe' && it.linkedRecipeId)
      );
      const lineValues = items.map((it, i) =>
        trackedFlags[i] ? (Number(it.basePrice ?? it.price) || 0) * (Number(it.qty) || 1) : 0
      );
      const totalLineValue = lineValues.reduce((s, v) => s + v, 0);

      items.forEach((it, idx) => {
        const name = it.name || 'Unknown';
        const qty = Number(it.qty) || 1;
        if (!trackedFlags[idx]) {
          untrackedQty += qty;
          return;
        }
        const share = totalLineValue > 0 ? lineValues[idx] / totalLineValue : 1;
        const itemCogs = ticketCogs * share;
        if (!byProduct[name]) byProduct[name] = { qty: 0, cogs: 0 };
        byProduct[name].qty += qty;
        byProduct[name].cogs += itemCogs;
      });
    });

    const sorted = Object.entries(byProduct)
      .filter(([, v]) => v.cogs > 0)
      .sort((a, b) => b[1].cogs - a[1].cogs);

    return { cogsByProduct: sorted, untrackedItemCount: untrackedQty };
  }, [filteredSales, inventoryLogs, inventoryItems]);

  const totalInventoryValue = useMemo(() => {
    return inventoryItems.reduce((sum, item) => {
      const unitCost = normalizeUnitCostToMillicents(item.unit_cost);
      return sum + millicentsToCents((item.current_stock || 0) * unitCost);
    }, 0);
  }, [inventoryItems]);

  const expensesByCategory = useMemo(() => {
    return filteredExpenses
      .filter(exp => {
        const r = exp.reason || '';
        return !r.startsWith('RESTOCK:') && !r.startsWith('Inventory Purchase:');
      })
      .reduce((acc, exp) => {
        const category = exp.category || 'General';
        acc[category] = (acc[category] || 0) + exp.amount;
        return acc;
      }, {});
  }, [filteredExpenses]);

  // Team Performance (extracted from JSX to fix Rules of Hooks violation)
  const teamPerformance = useMemo(() => {
    return Object.entries(
      filteredSales.reduce((acc, order) => {
        const name = order.cashier_name || t('analytics.unknownCashier');
        if (!acc[name]) acc[name] = { sales: 0, tickets: 0 };
        const netAmount = order.status === 'refunded'
          ? 0
          : (order.total_amount || 0) - (order.refund_amount || 0);
        acc[name].sales += netAmount;
        acc[name].tickets += 1;
        return acc;
      }, {})
    ).sort((a, b) => b[1].sales - a[1].sales);
  }, [filteredSales, t]);

  // Promo performance: how often each discount rule fired and how much money it
  // gave away, so promos can be judged on ROI. Auto discounts prefer the
  // per-rule autoBreakdown persisted at checkout; older sales fall back to the
  // rule name(s) + the single auto total. Manual discounts get their own bucket.
  const promoPerformance = useMemo(() => {
    const byRule = {};
    let manualTotal = 0;
    let manualCount = 0;
    filteredSales.forEach(sale => {
      if (sale.status === 'refunded') return;
      const d = sale.discount;
      if (!d) return;
      const breakdown = Array.isArray(d.autoBreakdown) ? d.autoBreakdown : null;
      if (breakdown && breakdown.length) {
        breakdown.forEach(r => {
          const name = r.name || t('analytics.promoUnnamed');
          if (!byRule[name]) byRule[name] = { count: 0, amount: 0 };
          byRule[name].count += 1;
          byRule[name].amount += r.amount || 0;
        });
      } else {
        const names = d.autoRuleNames || (d.autoRuleName ? [d.autoRuleName] : []);
        if (names.length) {
          const name = names.filter(Boolean).join(', ') || t('analytics.promoUnnamed');
          if (!byRule[name]) byRule[name] = { count: 0, amount: 0 };
          byRule[name].count += 1;
          byRule[name].amount += d.autoDiscountAmount || 0;
        }
      }
      if ((d.manualDiscountAmount || 0) > 0) { manualTotal += d.manualDiscountAmount; manualCount += 1; }
    });
    const rules = Object.entries(byRule).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.amount - a.amount);
    const totalGiven = rules.reduce((s, r) => s + r.amount, 0) + manualTotal;
    return { rules, manualTotal, manualCount, totalGiven };
  }, [filteredSales, t]);

  return (
    <div className="admin-section fade-in">
      <div className={`admin-section-header ui-row ui-spread ui-wrap ui-gap-6 ${css.rowTitle}`}>
        <div>
          <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.title}`}>{t('analytics.title')}{' '}<InfoTip text={t('pageInfo.analytics')} section="analytics" /></h1>
          <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>{t('analytics.subtitle')}</p>
        </div>
        <div className="ui-row ui-wrap ui-gap-4">
          <div className={css.boxFilterToday}>
            <Icon icon="lucide:calendar" className={css.Icon} />
            <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectFilterToday}`}>
              <option value="today">{t('analytics.filterToday')}</option>
              <option value="week">{t('analytics.filterWeek')}</option>
              <option value="month">{t('analytics.filterMonth')}</option>
              <option value="6months">{t('analytics.filter6Months')}</option>
              <option value="year">{t('analytics.filterYear')}</option>
              <option value="all">{t('analytics.filterAll')}</option>
              <option value="custom">{t('analytics.customRange')}</option>
            </select>
          </div>

          {timeFilter === 'custom' && (
            <div className={`fade-in ui-r-md ui-border ui-row ui-gap-4 ${css.rowDateStart}`}>
              <div className="ui-stack ui-gap-1">
                <label className="ui-text-muted ui-fs-xs ui-fw-bold">{t('analytics.dateStart')}</label>
                <input
                  type="date"
                  value={dateRange?.start || ''}
                  max={new Date().toISOString().split('T')[0]} // Prevents future dates
                  onChange={(e) => {
                    const newStart = e.target.value;
                    let newEnd = dateRange?.end || '';
                    // BULLETPROOF: If new start is after current end, push end date forward to match
                    if (newEnd && new Date(newEnd) < new Date(newStart)) {
                      newEnd = newStart;
                    }
                    setDateRange({ start: newStart, end: newEnd });
                  }}
                  className={`ui-r-sm ui-border ui-text-main ${css.input}`}
                />
              </div>
              <span className={`ui-text-muted ui-fw-bold ${css.text}`}>—</span>
              <div className="ui-stack ui-gap-1">
                <label className="ui-text-muted ui-fs-xs ui-fw-bold">{t('analytics.dateEnd')}</label>
                <input
                  type="date"
                  value={dateRange?.end || ''}
                  min={dateRange?.start || ''} // BULLETPROOF: Native browser lock
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className={`ui-r-sm ui-border ui-text-main ${css.input}`}
                />
              </div>
            </div>
          )}

          <button onClick={handleDownloadCSV} className={`ui-r-md ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.exportCSV}`}>
            <Icon icon="lucide:download" />
            {t('analytics.exportCSV')}
          </button>
        </div>
      </div>

      {/* --- SALES TRENDS (Arc charts) --- */}
      <SalesTrends filteredSales={filteredSales} allSales={allSales} />

      {/* --- ROW 1: MENU HEALTH --- */}
      <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.menuHealth}`}>
        <Icon icon="lucide:bar-chart-3" className={css.Icon2} />
        {t('analytics.menuHealth')}
      </h3>
      <div className={`admin-grid-responsive ui-gap-7 ${css.boxGrossRevenue2}`}>
        <div className={`ui-card ui-card--accent ${css.boxGrossRevenue}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.grossRevenue}`}>{t('analytics.grossRevenue')} {tip('grossRevenue')}</h3>
            <Icon icon="lucide:trending-up" className={css.Icon3} />
          </div>
          <p className={`ui-text-main ui-fw-heavy ${css.text2}`}>{formatForDisplay(totalRevenue)}</p>
        </div>

        <div className={`ui-card ui-card--accent ${css.boxCogs}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.grossRevenue}`}>{t('analytics.cogs')} {tip('cogs')}</h3>
            <Icon icon="lucide:shopping-bag" className={css.Icon4} />
          </div>
          <p className={`ui-fw-heavy ${css.text3}`}>-{formatForDisplay(totalCOGS)}</p>
          {untrackedItemCount > 0 && (
            <div className={`ui-r-sm ui-row ui-gap-3 ui-fs-xs ${css.row}`}>
              <Icon icon="lucide:alert-triangle" className={css.Icon5} />
              <span>{t('analytics.untrackedWarning').replace('{count}', untrackedItemCount)}</span>
            </div>
          )}
        </div>

        <div className={`ui-card ui-card--accent ${css.boxGrossProfit}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.grossRevenue}`}>{t('analytics.grossProfit')} {tip('grossProfit')}</h3>
            <Icon icon="lucide:badge-dollar-sign" className={css.Icon6} />
          </div>
          <p className={`ui-fw-heavy ${css.text4}`}>{formatForDisplay(trueGrossProfit)}</p>
        </div>
      </div>

      {/* --- ROW 2: BUSINESS HEALTHCARE --- */}
      <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.menuHealth}`}>
        <Icon icon="lucide:activity" className={css.Icon2} />
        {t('analytics.bizHealth')}
      </h3>
      <div className={`admin-grid-responsive ui-gap-7 ${css.boxGrossRevenue2}`}>
        <div className={`ui-card ui-card--accent ${css.boxWastage}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.grossRevenue}`}>{t('analytics.wastage')} {tip('wastage')}</h3>
            <Icon icon="lucide:trash-2" className={css.Icon7} />
          </div>
          <p className={`ui-fw-heavy ${css.text5}`}>-{formatForDisplay(totalWastage)}</p>
        </div>

        <div className={`ui-card ui-card--accent ${css.boxExpenses}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.grossRevenue}`}>{t('analytics.expenses')} {tip('expenses')}</h3>
            <Icon icon="lucide:receipt" className={css.Icon8} />
          </div>
          <p className={`ui-fw-heavy ${css.text6}`}>-{formatForDisplay(totalExpenses)}</p>
        </div>

        <div className={`ui-card ui-card--accent ${css.boxNetProfit}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.grossRevenue}`}>{t('analytics.netProfit')} {tip('netProfit')}</h3>
            <Icon icon="lucide:rocket" className={css.Icon9} />
          </div>
          <p className={`ui-fw-heavy ${css.text7}`}>{formatForDisplay(trueNetProfit)}</p>
        </div>

        {/* --- TIPS CARD --- */}
        <div className={`ui-card ui-card--accent ${css.boxTips}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.grossRevenue}`}>{t('analytics.tips')} {tip('tips')}</h3>
            <Icon icon="lucide:heart-handshake" className={css.Icon10} />
          </div>
          <p className={`ui-fw-heavy ${css.text8}`}>{formatForDisplay(totalTips)}</p>
        </div>

        {/* --- TIPS PAYABLE (LIABILITY) CARD --- */}
        <div className={`ui-card ui-card--accent ${css.boxTipsPayable}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <div>
              <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.tipsPayable}`}>{t('analytics.tipsPayable')} {tip('tipsPayable')}</h3>
              <span className="ui-text-muted ui-fs-xs">{t('analytics.tipsPayableDesc')}</span>
            </div>
            <Icon icon="lucide:wallet" className={css.Icon11} />
          </div>
          <p className={`ui-fw-heavy ${css.text9} ${(tipsPayable.balance < 0) ? css.text12 : css.Icon13}`}>{formatForDisplay(tipsPayable.balance)}</p>
          <div className={`ui-flex ui-gap-4 ui-text-muted ui-fs-xs ${css.rowTipsAccrued}`}>
            <span>{t('analytics.tipsAccrued')}: <b>{formatForDisplay(tipsPayable.accrued)}</b></span>
            <span>{t('analytics.tipsPaidOut')}: <b>{formatForDisplay(tipsPayable.paid)}</b></span>
          </div>
        </div>

        {/* --- INVENTORY ASSET VALUE CARD --- */}
        <div className={`ui-card ui-card--accent ${css.boxInvValue}`}>
          <div className={`ui-flex ui-spread ${css.rowGrossRevenue}`}>
            <div>
              <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.tipsPayable}`}>{t('analytics.invValue')} {tip('invValue')}</h3>
              <span className="ui-text-muted ui-fs-xs">{t('analytics.invValueDesc')}</span>
            </div>
            <Icon icon="lucide:boxes" className={css.Icon12} />
          </div>
          <p className={`ui-fw-heavy ${css.text10}`}>{formatForDisplay(totalInventoryValue)}</p>
        </div>
      </div>

      <div className={`admin-grid-responsive ui-gap-8 ${css.boxTopItems}`}>
        {/* TOP ITEMS */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.topItems}`}>
            <Icon icon="lucide:award" className={css.Icon2} />
            {t('analytics.topItems')}
          </h3>
          {topItemsArray.length === 0 ? (<p className={`ui-text-muted ${css.noSales}`}>{t('analytics.noSales')}</p>) : (
            <ul className={`ui-stack ui-gap-4 ${css.stackSold}`}>
              {topItemsArray.map(([itemName, count], index) => (
                <li key={itemName} className={`ui-r-lg ui-border ui-row ui-spread ${css.rowSold}`}>
                  <div className="ui-row ui-gap-4">
                    <span className={`ui-r-md ui-center ui-fs-sm ui-fw-bold ${css.center} ${(index === 0) ? css.centerOn : css.centerOff}`}>
                      {index + 1}
                    </span>
                    <span className="ui-text-main ui-fs-lg ui-fw-bold">{itemName}</span>
                  </div>
                  <span className={`ui-r-md ui-fs-sm ui-fw-heavy ${css.sold}`}>
                    {count} {t('analytics.sold')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* TEAM PERFORMANCE */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.topItems}`}>
            <Icon icon="lucide:users-2" className={css.Icon2} />
            {t('analytics.teamPerf')}
          </h3>
          {filteredSales.length === 0 ? (<p className={`ui-text-muted ${css.noSales}`}>{t('analytics.noCashier')}</p>) : (
            <div className="ui-stack ui-gap-5">
              {teamPerformance.map(([name, data]) => (
                <div key={name} className={`ui-r-lg ui-border ui-row ui-spread ${css.rowSold}`}>
                  <div className="ui-row ui-gap-5">
                    <div className={`ui-r-lg ui-center ui-fs-lg ui-fw-heavy ${css.center2}`}>
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="ui-text-main ui-fs-lg ui-fw-heavy">{name}</div>
                      <div className="ui-text-muted ui-fs-sm">{data.tickets} {t('analytics.tickets')}</div>
                    </div>
                  </div>
                  <div className={css.box}>
                    <div className={`ui-fs-lg ui-fw-heavy ${css.box2}`}>{formatForDisplay(data.sales)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SALES BY PAYMENT METHOD — reconciliation aid */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.topItems}`}>
            <Icon icon="lucide:wallet-cards" className={css.Icon13} />
            {t('analytics.salesByMethod')}
            {tip('salesByMethod')}
          </h3>
          {(() => {
            const rows = [
              { key: 'Cash', label: t('analytics.methodCash'), icon: 'lucide:banknote', color: '#27ae60' },
              { key: 'Card', label: t('analytics.methodCard'), icon: 'lucide:credit-card', color: '#2980b9' },
              { key: 'Transfer', label: t('analytics.methodTransfer'), icon: 'lucide:arrow-left-right', color: 'var(--color-purple)' },
              { key: 'Clip', label: 'Clip', icon: 'lucide:link', color: '#e67e22' }
            ];
            const total = rows.reduce((s, r) => s + (salesByMethod[r.key]?.amount || 0), 0);
            if (total === 0) {
              return <p className={`ui-text-muted ${css.noSales}`}>{t('analytics.noMethodData')}</p>;
            }
            return (
              <div className="ui-stack ui-gap-4">
                {rows.map(r => {
                  const amount = salesByMethod[r.key]?.amount || 0;
                  const count = salesByMethod[r.key]?.count || 0;
                  const pct = total > 0 ? (amount / total) * 100 : 0;
                  return (
                    <div key={r.key} className={`ui-r-lg ui-border ${css.rowSold}`}>
                      <div className={`ui-row ui-spread ${css.rowTickets}`}>
                        <div className="ui-row ui-gap-4">
                          <div className={`ui-r-md ui-center ${css.center3}`} style={{ background: r.color }}>
                            <Icon icon={r.icon} className={css.Icon14} />
                          </div>
                          <div>
                            <div className="ui-text-main ui-fw-heavy">{r.label}</div>
                            <div className="ui-text-muted ui-fs-sm">{count} {t('analytics.tickets')}</div>
                          </div>
                        </div>
                        <div className={css.box}>
                          <div className="ui-fs-lg ui-fw-heavy" style={{ color: r.color }}>{formatForDisplay(amount)}</div>
                          <div className="ui-text-muted ui-fs-sm">{pct.toFixed(1)}%</div>
                        </div>
                      </div>
                      <div className={`ui-r-pill ${css.box3}`}>
                        <div className={css.box4} style={{ width: `${pct}%`, background: r.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>

        {/* COGS BY PRODUCT */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.topItems}`}>
            <Icon icon="lucide:shopping-bag" className={css.Icon15} />
            {t('analytics.cogsByProduct')}
            {tip('cogsByProduct')}
          </h3>
          {cogsByProduct.length === 0 ? (
            <p className={`ui-text-muted ${css.noSales}`}>{t('analytics.noCogsData')}</p>
          ) : (
            <div className="ui-stack ui-gap-4">
              {cogsByProduct.map(([productName, data]) => (
                <div key={productName} className={`ui-r-lg ui-border ui-row ui-spread ${css.rowSold}`}>
                  <div className="ui-stack ui-gap-1">
                    <span className="ui-text-main ui-fw-bold">{productName}</span>
                    <span className="ui-text-muted ui-fs-sm">{data.qty} {t('analytics.sold')}</span>
                  </div>
                  <span className={`ui-fw-heavy ${css.Icon15}`}>-{formatForDisplay(data.cogs)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* EXPENSES BY CATEGORY */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.topItems}`}>
            <Icon icon="lucide:layers" className={css.Icon16} />
            {t('analytics.expensesByCategory')}
          </h3>
          {Object.keys(expensesByCategory).length === 0 ? (
            <p className={`ui-text-muted ${css.noSales}`}>{t('analytics.noExpenses')}</p>
          ) : (
            <div className="ui-stack ui-gap-4">
              {Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1]).map(([category, amount]) => (
                <div key={category} className={`ui-r-lg ui-border ui-row ui-spread ${css.rowSold}`}>
                  <span className="ui-text-main ui-fw-bold">{category}</span>
                  <span className={`ui-fw-heavy ${css.text11}`}>{formatForDisplay(amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PROMO PERFORMANCE */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.topItems}`}>
            <Icon icon="lucide:badge-percent" className={css.Icon17} />
            {t('analytics.promoTitle')}
            {tip('promo')}
          </h3>
          {(promoPerformance.rules.length === 0 && promoPerformance.manualTotal === 0) ? (
            <p className={`ui-text-muted ${css.noSales}`}>{t('analytics.noPromoData')}</p>
          ) : (
            <>
              <div className={`ui-r-lg ui-row ui-spread ${css.rowPromoTotalGiven}`}>
                <span className="ui-text-main ui-fw-heavy">{t('analytics.promoTotalGiven')}</span>
                <span className={`ui-fs-lg ui-fw-heavy ${css.Icon17}`}>-{formatForDisplay(promoPerformance.totalGiven)}</span>
              </div>
              <div className="ui-stack ui-gap-4">
                {promoPerformance.rules.map((r) => (
                  <div key={r.name} className={`ui-r-lg ui-border ui-row ui-spread ${css.rowSold}`}>
                    <div className="ui-stack ui-gap-1">
                      <span className="ui-text-main ui-fw-bold">{r.name}</span>
                      <span className="ui-text-muted ui-fs-sm">{r.count} {t('analytics.promoRedemptions')}</span>
                    </div>
                    <span className={`ui-fw-heavy ${css.Icon17}`}>-{formatForDisplay(r.amount)}</span>
                  </div>
                ))}
                {promoPerformance.manualTotal > 0 && (
                  <div className={`ui-r-lg ui-border ui-sep--dashed ui-row ui-spread ${css.rowSold}`}>
                    <div className="ui-stack ui-gap-1">
                      <span className="ui-text-main ui-fw-bold">{t('analytics.promoManual')}</span>
                      <span className="ui-text-muted ui-fs-sm">{promoPerformance.manualCount} {t('analytics.promoRedemptions')}</span>
                    </div>
                    <span className={`ui-fw-heavy ${css.text12}`}>-{formatForDisplay(promoPerformance.manualTotal)}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsTab;
