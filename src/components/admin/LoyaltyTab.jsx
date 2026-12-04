import { useMemo, useState, useEffect} from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { supabase } from '../../supabaseClient';
import { formatForDisplay } from '../../utils/moneyUtils';
import InfoTip from '../shared/InfoTip';
import css from './LoyaltyTab.module.css';

const RANGE_DAYS = { today: 1, week: 7, month: 30, all: null };

function LoyaltyTab({ loyaltyForm, setLoyaltyForm, menuData, saveSettingsToCloud, handleSaveLoyalty, handleResetLoyaltyData }) {
  const { t } = useTranslation();

  const [customers, setCustomers] = useState([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(true);

  const [loyaltyEvents, setLoyaltyEvents] = useState([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [auditRange, setAuditRange] = useState('week');

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        // Fetch and sort by visits (highest first)
        const { data, error } = await supabase
          .from('customers')
          .select('*')
          .order('visits', { ascending: false });

        if (data && !error) setCustomers(data);
      } catch (err) {
        console.error("Could not load customers:", err);
      } finally {
        setIsLoadingCustomers(false);
      }
    };
    fetchCustomers();
  }, []);

  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoadingEvents(true);
      try {
        // A stamp event is a sale that actually moved stars — not merely one
        // with a phone attached. Since members can now be identified for a
        // discount with stamps paused (loyalty_phone set, zero stars), filter
        // on the star columns so those attributions don't read as visits here.
        let query = supabase
          .from('sales')
          .select('id, created_at, total_amount, loyalty_phone, loyalty_stars_awarded, loyalty_stars_redeemed, cashier_name')
          .not('loyalty_phone', 'is', null)
          .or('loyalty_stars_awarded.gt.0,loyalty_stars_redeemed.gt.0')
          .order('created_at', { ascending: false })
          .limit(500);

        const days = RANGE_DAYS[auditRange];
        if (days !== null) {
          const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
          query = query.gte('created_at', since);
        }

        const { data, error } = await query;
        if (data && !error) setLoyaltyEvents(data);
      } catch (err) {
        console.error("Could not load loyalty events:", err);
      } finally {
        setIsLoadingEvents(false);
      }
    };
    fetchEvents();
  }, [auditRange]);

  const auditStats = useMemo(() => {
    let awarded = 0, redeemed = 0, redeemCount = 0, freeValue = 0;
    const distinctPhones = new Set();
    loyaltyEvents.forEach(ev => {
      awarded += ev.loyalty_stars_awarded || 0;
      redeemed += ev.loyalty_stars_redeemed || 0;
      if ((ev.loyalty_stars_redeemed || 0) > 0) redeemCount++;
      if (ev.loyalty_phone) distinctPhones.add(ev.loyalty_phone);
    });
    return {
      awarded,
      redeemed,
      net: awarded - redeemed,
      redeemCount,
      members: distinctPhones.size,
      freeValue
    };
  }, [loyaltyEvents]);

  const formatPhone = (p) => (p || '').replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');
  const formatDate = (iso) => {
    try { return new Date(iso).toLocaleString(); } catch { return iso; }
  };

  // Flatten all menu items into a single alphabetical list for the dropdown
  const allMenuItems = useMemo(() => {
    if (!menuData || !menuData.categories) return [];
    let items = [];
    Object.values(menuData.categories).forEach(categoryArray => {
      items = [...items, ...categoryArray.map(drink => drink.name)];
    });
    return items.sort();
  }, [menuData]);

  return (
    <div className="admin-section fade-in">
      <div className={`admin-section-header ${css.boxTitle}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.title}`}>{t('loyalty.title')}{' '}<InfoTip text={t('pageInfo.loyalty')} section="loyalty" /></h1>
        <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>{t('loyalty.subtitle')}</p>
      </div>

      <div className="ui-stack ui-gap-8">
        <div className={`admin-grid-responsive ui-gap-8 ${css.boxEnableTracking2}`}>
        
        <div className={`ui-card ${css.boxEnableTracking}`}>
          
          {/* MASTER SWITCH */}
          <div className={`ui-sep-b ui-row ui-wrap ui-gap-5 ${css.rowEnableTracking}`}>
            <div className={`ui-shrink-0 ${css.box}`}>
              <input 
                type="checkbox" 
                checked={loyaltyForm.isActive || false}
                onChange={async (e) => {
                  const val = e.target.checked;
                  const updatedForm = { ...loyaltyForm, isActive: val };
                  setLoyaltyForm(updatedForm);
                  // Instant save for toggle
                  await saveSettingsToCloud({ ...menuData, loyaltySettings: updatedForm });
                }}
 className={css.input}
                id="loyalty-toggle"
              />
              <label 
                htmlFor="loyalty-toggle" 
                className={`ui-r-2xl ui-clickable ${css.label} ${(loyaltyForm.isActive) ? css.labelOn : css.labelOff}`}
              >
                <span className={`ui-r-round ${css.text} ${(loyaltyForm.isActive) ? css.textOn : css.textOff}`}></span>
              </label>
            </div>
            <div className={`ui-flex-1 ${css.rowEnableTracking2}`}>
              <h3 className={`ui-text-main ui-fs-lg ui-fw-heavy ${css.title}`}>{t('loyalty.enableTracking')}</h3>
              <p className={`ui-text-muted ui-fs-sm ${css.title}`}>{t('loyalty.enableDesc')}</p>
            </div>
          </div>

          <div className={`ui-stack ui-gap-7 ${css.stackEarnQuestion} ${(loyaltyForm.isActive) ? css.stackEarnQuestionOn : css.stackEarnQuestionOff}`}>

            {/* PROGRAM TYPE (recurring vs one-time) */}
            <div className="ui-stack ui-gap-3">
              <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                <Icon icon="lucide:repeat" className={css.Icon} />
                {t('loyalty.programType') || 'Program type'}
              </label>
              <div className="ui-stack ui-gap-3">
                {['multiple', 'single'].map(mode => {
                  const active = (loyaltyForm.programType || 'multiple') === mode;
                  return (
                    <label
                      key={mode}
                      className={`ui-r-md ui-flex ui-gap-4 ui-clickable ${css.row} ${(active) ? css.rowOn : css.rowOff}`}
                    >
                      <input
                        type="radio"
                        name="programType"
                        value={mode}
                        checked={active}
                        onChange={() => setLoyaltyForm({ ...loyaltyForm, programType: mode })}
 className={css.input2}
                      />
                      <div>
                        <div className="ui-text-main ui-fw-bold">
                          {mode === 'multiple'
                            ? (t('loyalty.programMultiple') || 'Recurring')
                            : (t('loyalty.programSingle') || 'One-time')}
                        </div>
                        <div className={`ui-text-muted ui-fs-sm ${css.box2}`}>
                          {mode === 'multiple'
                            ? (t('loyalty.programMultipleDesc') || 'Customers earn the reward every {N} visits, indefinitely.').replace('{N}', loyaltyForm.visitsRequired || 10)
                            : (t('loyalty.programSingleDesc') || 'Customers earn the reward once. After redeeming, they stop accumulating stars.')}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* TARGET ITEM DROPDOWN */}
            <div className="ui-stack ui-gap-3">
              <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                <Icon icon="lucide:target" className={css.Icon} />
                {t('loyalty.earnQuestion')}
              </label>
              <select 
                value={loyaltyForm.targetItem || 'any'} 
                onChange={(e) => setLoyaltyForm({ ...loyaltyForm, targetItem: e.target.value })}
                className={`ui-r-md ui-border ui-text-main ui-fs-lg ui-fw-bold ui-clickable ${css.selectAnyVisit}`}
              >
                <option value="any">{t('loyalty.anyVisit')}</option>
                <optgroup label={t('loyalty.specificItems')}>
                  {allMenuItems.map((itemName, idx) => (
                    <option key={idx} value={itemName}>{itemName}</option>
                  ))}
                </optgroup>
              </select>
              <p className={`ui-text-muted ui-fs-sm ${css.text2}`}>
                {(!loyaltyForm.targetItem || loyaltyForm.targetItem === 'any') 
                  ? t('loyalty.anyVisitDesc')
                  : t('loyalty.specificItemDesc')}
              </p>
            </div>

            {/* EARNING RULE DROPDOWN */}
            {loyaltyForm.targetItem !== 'any' && loyaltyForm.targetItem !== undefined && (
              <div className={`fade-in ui-r-lg ui-stack ui-gap-3 ${css.stackEarningRule}`}>
                <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                  <Icon icon="lucide:settings-2" className={css.Icon} />
                  {t('loyalty.earningRule')}
                </label>
                <select 
                  value={loyaltyForm.countMode || 'per_item'} 
                  onChange={(e) => setLoyaltyForm({ ...loyaltyForm, countMode: e.target.value })}
                  className={`ui-r-md ui-border ui-text-main ui-fs-md ui-fw-bold ${css.selectRuleAccelerated}`}
                >
                  <option value="per_item">{t('loyalty.ruleAccelerated')}</option>
                  <option value="per_ticket">{t('loyalty.ruleCapped')}</option>
                </select>
              </div>
            )}

            <div className="ui-stack ui-gap-3">
              <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                <Icon icon="lucide:star" className={css.Icon2} />
                {t('loyalty.starsRequired')}
              </label>
              <input 
                type="number" 
                min="1"
                value={loyaltyForm.visitsRequired} 
                onChange={(e) => setLoyaltyForm({ ...loyaltyForm, visitsRequired: parseInt(e.target.value) || 1 })}
                className={`ui-r-md ui-border ui-text-main ui-fs-lg ui-fw-heavy ${css.selectAnyVisit}`}
              />
            </div>

            <div className="ui-stack ui-gap-3">
              <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                <Icon icon="lucide:gift" className={css.Icon3} />
                {t('loyalty.rewardQuestion')}
              </label>
              <input
                type="text"
                placeholder={t('loyalty.rewardPlaceholder')}
                value={loyaltyForm.rewardDescription}
                onChange={(e) => setLoyaltyForm({ ...loyaltyForm, rewardDescription: e.target.value })}
                className={`ui-r-md ui-border ui-text-main ui-fs-lg ui-fw-bold ${css.selectAnyVisit}`}
              />
              <p className={`ui-text-muted ui-fs-sm ${css.text2}`}>{t('loyalty.rewardDesc')}</p>
            </div>

            {/* OPTIONAL: link reward to a specific menu item for auto-redeem */}
            <div className={`ui-r-lg ui-stack ui-gap-3 ${css.stackSpecificItems}`}>
              <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
                <Icon icon="lucide:link-2" className={css.Icon4} />
                {t('loyalty.rewardItemQuestion') || 'Link reward to a menu item (optional)'}
              </label>
              <select
                value={loyaltyForm.rewardMenuItem || ''}
                onChange={(e) => setLoyaltyForm({ ...loyaltyForm, rewardMenuItem: e.target.value || null })}
                className={`ui-r-md ui-border ui-text-main ui-fs-md ui-fw-bold ${css.selectRuleAccelerated}`}
              >
                <option value="">{t('loyalty.rewardItemOffMenu') || 'Off-menu reward (cashier handles manually)'}</option>
                <optgroup label={t('loyalty.specificItems')}>
                  {allMenuItems.map((itemName, idx) => (
                    <option key={idx} value={itemName}>{itemName}</option>
                  ))}
                </optgroup>
              </select>
              <p className={`ui-text-muted ui-fs-sm ${css.text2}`}>
                {loyaltyForm.rewardMenuItem
                  ? (t('loyalty.rewardItemLinkedDesc') || 'When redeemed, the matching item in the cart is automatically set to free.')
                  : (t('loyalty.rewardItemUnlinkedDesc') || 'Reward is descriptive only; the cashier comps the item or hands over an off-menu gift.')}
              </p>
            </div>

            <button onClick={handleSaveLoyalty} className={`ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${css.save}`}>
              <Icon icon="lucide:save" />
              {t('settings.save')}
            </button>
          </div>
        </div>

        {/* --- CUSTOMER LEADERBOARD (paired with Settings on desktop) --- */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-3 ui-text-main ui-fs-xl ${css.customerList}`}>
            <Icon icon="lucide:users" className={css.Icon} />
            {t('loyalty.customerList')}
          </h3>

          {isLoadingCustomers ? (
            <div className={`ui-text-muted ${css.loading}`}>{t('loyalty.loading')}</div>
          ) : customers.length === 0 ? (
            <div className={`ui-text-muted ${css.loading}`}>{t('loyalty.noCustomers')}</div>
          ) : (
            <div className={css.boxThPhone}>
              <table className={`card-table ${css.tableThPhone}`}>
                <thead className={css.theadThPhone}>
                  <tr>
                    <th className={`ui-text-muted ui-fs-sm ${css.thPhone}`}>{t('loyalty.thPhone')}</th>
                    <th className={`ui-text-muted ui-fs-sm ${css.thPhone}`}>{t('loyalty.thStars')}</th>
                    <th className={`ui-text-muted ui-fs-sm ${css.thPhone}`}>{t('loyalty.thStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((cust) => {
                    const target = loyaltyForm.visitsRequired || 1;
                    const isReady = cust.visits > 0 && (cust.visits % target === 0);
                    const progress = cust.visits % target;

                    return (
                      <tr key={cust.id} className={`ui-sep-b ${css.trThPhone}`}>
                        <td data-label={t('loyalty.thPhone')} className={`ui-text-main ui-fs-lg ui-fw-bold ${css.tdThPhone}`}>
                          {cust.phone.replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3')}
                        </td>
                        <td data-label={t('loyalty.thStars')} className={`ui-row ui-gap-1 ui-fs-lg ui-fw-heavy ${css.rowThStars}`}>
                          <Icon icon="lucide:star" /> {cust.visits}
                        </td>
                        <td data-label={t('loyalty.thStatus')} className={css.tdThPhone}>
                          {isReady ? (
                            <span className={`ui-r-xl ui-row ui-gap-2 ui-fs-sm ui-fw-bold ${css.rewardReadyBadge}`}>
                              <Icon icon="lucide:party-popper" /> {t('loyalty.rewardReadyBadge')}
                            </span>
                          ) : (
                            <span className="ui-text-muted ui-fs-sm">
                              {target - progress} {t('loyalty.moreToGo')}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        </div>{/* end top sub-grid */}

        {/* --- LOYALTY ACTIVITY / AUDIT (full width) --- */}
        <div className="ui-card">
          <div className={`ui-row ui-spread ui-wrap ui-gap-4 ${css.row2}`}>
            <h3 className={`ui-row ui-gap-3 ui-text-main ui-fs-xl ${css.title}`}>
              <Icon icon="lucide:activity" className={css.Icon} />
              {t('loyalty.auditTitle') || 'Loyalty Activity'}
            </h3>
            <div className="ui-flex ui-wrap ui-gap-3">
              {['today', 'week', 'month', 'all'].map(r => (
                <button
                  key={r}
                  onClick={() => setAuditRange(r)}
                  className={`ui-r-sm ui-fs-sm ui-fw-bold ui-clickable ${css.btn} ${(auditRange === r) ? css.btnOn : css.btnOff}`}
                >
                  {t(`loyalty.range_${r}`) || r}
                </button>
              ))}
            </div>
          </div>

          {/* KPI ROW */}
          <div className={`ui-gap-5 ${css.box3}`}>
            <div className={`ui-r-md ui-border ${css.box4}`}>
              <div className={`ui-text-muted ui-fs-sm ${css.kpiAwarded}`}>{t('loyalty.kpiAwarded') || 'Stars Awarded'}</div>
              <div className={`ui-row ui-gap-1 ui-fs-2xl ui-fw-heavy ${css.Icon2}`}>
                <Icon icon="lucide:star" /> +{auditStats.awarded}
              </div>
            </div>
            <div className={`ui-r-md ui-border ${css.box4}`}>
              <div className={`ui-text-muted ui-fs-sm ${css.kpiAwarded}`}>{t('loyalty.kpiRedeemed') || 'Stars Redeemed'}</div>
              <div className={`ui-row ui-gap-1 ui-fs-2xl ui-fw-heavy ${css.row3}`}>
                <Icon icon="lucide:gift" /> −{auditStats.redeemed}
              </div>
            </div>
            <div className={`ui-r-md ui-border ${css.box4}`}>
              <div className={`ui-text-muted ui-fs-sm ${css.kpiAwarded}`}>{t('loyalty.kpiNet') || 'Net Change'}</div>
              <div className={`ui-fs-2xl ui-fw-heavy ${(auditStats.net >= 0) ? css.Icon4 : css.Icon3}`}>
                {auditStats.net >= 0 ? '+' : ''}{auditStats.net}
              </div>
            </div>
            <div className={`ui-r-md ui-border ${css.box4}`}>
              <div className={`ui-text-muted ui-fs-sm ${css.kpiAwarded}`}>{t('loyalty.kpiRedeemCount') || 'Rewards Given'}</div>
              <div className="ui-text-main ui-fs-2xl ui-fw-heavy">{auditStats.redeemCount}</div>
            </div>
            <div className={`ui-r-md ui-border ${css.box4}`}>
              <div className={`ui-text-muted ui-fs-sm ${css.kpiAwarded}`}>{t('loyalty.kpiMembers') || 'Active Members' }</div>
              <div className="ui-text-main ui-fs-2xl ui-fw-heavy">{auditStats.members}</div>
            </div>
          </div>

          {/* RECENT EVENTS LIST */}
          {isLoadingEvents ? (
            <div className={`ui-text-muted ${css.loading}`}>{t('loyalty.loading')}</div>
          ) : loyaltyEvents.length === 0 ? (
            <div className={`ui-text-muted ${css.loading}`}>{t('loyalty.auditEmpty') || 'No loyalty activity in this range.'}</div>
          ) : (
            <div className={css.boxThPhone2}>
              <table className={`card-table ${css.tableThPhone}`}>
                <thead className={css.theadThPhone}>
                  <tr>
                    <th className={`ui-text-muted ui-fs-sm ${css.thWhen}`}>{t('loyalty.thWhen') || 'When'}</th>
                    <th className={`ui-text-muted ui-fs-sm ${css.thWhen}`}>{t('loyalty.thPhone')}</th>
                    <th className={`ui-text-muted ui-fs-sm ${css.thWhen}`}>{t('loyalty.thChange') || 'Change'}</th>
                    <th className={`ui-text-muted ui-fs-sm ${css.thWhen}`}>{t('loyalty.thSaleTotal') || 'Sale'}</th>
                    <th className={`ui-text-muted ui-fs-sm ${css.thWhen}`}>{t('loyalty.thCashier') || 'Cashier'}</th>
                  </tr>
                </thead>
                <tbody>
                  {loyaltyEvents.map(ev => {
                    const awarded = ev.loyalty_stars_awarded || 0;
                    const redeemed = ev.loyalty_stars_redeemed || 0;
                    return (
                      <tr key={ev.id} className="ui-sep-b">
                        <td data-label={t('loyalty.thWhen') || 'When'} className={`ui-text-muted ui-fs-sm ${css.td}`}>{formatDate(ev.created_at)}</td>
                        <td data-label={t('loyalty.thPhone')} className={`ui-text-main ui-fw-bold ${css.td}`}>{formatPhone(ev.loyalty_phone)}</td>
                        <td data-label={t('loyalty.thChange') || 'Change'} className={css.td}>
                          {awarded > 0 && (
                            <span className={`ui-fw-bold ${css.text3}`}>
                              <Icon icon="lucide:star" /> +{awarded}
                            </span>
                          )}
                          {redeemed > 0 && (
                            <span className={`ui-fw-bold ${css.row3}`}>
                              <Icon icon="lucide:gift" /> −{redeemed}
                            </span>
                          )}
                        </td>
                        <td data-label={t('loyalty.thSaleTotal') || 'Sale'} className={`ui-text-main ${css.td}`}>{formatForDisplay(ev.total_amount || 0)}</td>
                        <td data-label={t('loyalty.thCashier') || 'Cashier'} className={`ui-text-muted ${css.td}`}>{ev.cashier_name || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* DANGER ZONE (full width, bottom) */}
        <div className={`ui-r-card ui-flex ui-wrap ui-gap-7 ${css.rowDangerZone}`}>
          <div className={`ui-row ui-gap-4 ui-shrink-0 ${css.Icon3}`}>
            <Icon icon="lucide:alert-triangle" className={css.Icon5} />
            <h3 className={`ui-fw-heavy ${css.dangerZone}`}>{t('loyalty.dangerZone')}</h3>
          </div>
          <p className={`ui-flex-1 ui-text-muted ui-fs-md ${css.resetDesc}`}>
            {t('loyalty.resetDesc')}
          </p>
          <button onClick={handleResetLoyaltyData} className={`ui-r-md ui-center ui-gap-4 ui-shrink-0 ui-fs-md ui-fw-heavy ui-clickable ${css.resetButton}`}>
            <Icon icon="lucide:trash-2" />
            {t('loyalty.resetButton')}
          </button>
        </div>

      </div>
    </div>
  );
}

export default LoyaltyTab;