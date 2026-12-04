import { useState, useEffect, useCallback } from 'react';
import { Icon } from '@iconify/react';
import { supabase } from '../../supabaseClient';
import { useTranslation } from '../../hooks/useTranslation';
import { formatActivity } from '../../services/activityFormatter';
import InfoTip from '../shared/InfoTip';
import css from './ActivityTab.module.css';

function ActivityTab() {
  const { t } = useTranslation();
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('today');

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      let query = supabase.from('activity_logs').select('*').order('created_at', { ascending: false });

      if (timeFilter !== 'all') {
        const now = new Date();
        let startDate = new Date();

        if (timeFilter === 'today') {
          startDate.setHours(0, 0, 0, 0);
        } else if (timeFilter === 'week') {
          startDate.setDate(now.getDate() - 7);
        } else if (timeFilter === 'month') {
          startDate.setDate(now.getDate() - 30);
        }

        query = query.gte('created_at', startDate.toISOString());
      }

      // Limit to 500 to prevent browser crash on huge histories
      const { data, error } = await query.limit(500);

      if (error) throw error;
      setLogs(data || []);
    } catch (err) {
      console.error("Error fetching activity logs:", err);
    } finally {
      setIsLoading(false);
    }
  }, [timeFilter]);

  useEffect(() => {
    // Wrap in a microtask to avoid "cascading renders" lint error
    // which triggers when setState is called synchronously inside an effect.
    Promise.resolve().then(() => {
      fetchLogs();
    });
  }, [fetchLogs]);

  return (
    <div className="admin-section fade-in">
      <div className={`admin-section-header ui-row ui-spread ui-wrap ui-gap-6 ${css.rowTitle}`}>
        <div>
          <h2 className={`ui-row ui-gap-4 ui-text-main ui-fs-2xl ui-fw-heavy ${css.title}`}>
            <Icon icon="lucide:history" className={css.Icon} />
            {t('activity.title')}
          <InfoTip text={t('pageInfo.activity')} section="activity" />
          </h2>
          <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>
            {t('activity.subtitle')}
          </p>
        </div>
        <div className="ui-row ui-gap-4">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectFilterToday}`}
          >
            <option value="today">{t('activity.filterToday')}</option>
            <option value="week">{t('activity.filterWeek')}</option>
            <option value="month">{t('activity.filterMonth')}</option>
            <option value="all">{t('activity.filterAll')}</option>
          </select>
          <button onClick={fetchLogs} className={`ui-border ui-r-md ui-flex ui-text-main ui-clickable ${css.row}`}>
            <Icon icon="lucide:refresh-cw" className={isLoading ? "spin" : ""} />
          </button>
        </div>
      </div>

      <div className={`ui-r-card ui-border ${css.boxLoading}`}>
        {isLoading ? (
          <div className={`ui-text-muted ${css.loading}`}>{t('activity.loading')}</div>
        ) : logs.length === 0 ? (
          <div className={`ui-text-muted ${css.boxNoActivity}`}>
            <Icon icon="lucide:clipboard-list" className={css.Icon2} />
            <p>{t('activity.noActivity')}</p>
          </div>
        ) : (
          <div className="ui-stack">
            {logs.map((log, index) => {
              const dateObj = new Date(log.created_at);
              const dateStr = dateObj.toLocaleDateString();
              const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const view = formatActivity(log, t);

              return (
                <div key={log.id} className={`ui-flex ui-gap-5 ${css.row2} ${(index < logs.length - 1) ? css.rowOn : css.rowOff} ${(index % 2 === 0) ? css.rowOn2 : css.rowOff2}`}>
                  <div className={`ui-r-md ui-border ui-center ${css.center}`}>
                    <Icon icon={view.icon} className={css.Icon3} style={{ color: view.color }} />
                  </div>

                  <div className="ui-flex-1">
                    <div className={`ui-flex ui-spread ui-wrap ui-gap-3 ${css.row3}`}>
                      <span className="ui-text-main ui-fs-lg ui-fw-heavy">{view.label}</span>
                      <div className="ui-flex ui-gap-4 ui-text-muted ui-fs-sm ui-fw-bold">
                        <span className="ui-row ui-gap-1"><Icon icon="lucide:user" /> {log.cashier_name}</span>
                        <span className="ui-row ui-gap-1"><Icon icon="lucide:calendar" /> {dateStr} {timeStr}</span>
                      </div>
                    </div>
                    <p className={`ui-text-muted ${css.text}`}>{view.description}</p>
                    {log.metadata?.authorized_by?.name && (
                      <p className={`ui-row ui-gap-2 ui-text-main ui-fs-sm ui-fw-bold ${css.row4}`}>
                        <Icon icon="lucide:shield-check" className={css.Icon} />
                        {(log.metadata.authorized_by.role
                          ? t('activity.authorizedBy').replace('{role}', t(`team.role.${log.metadata.authorized_by.role}`))
                          : t('activity.authorizedByName')
                        ).replace('{name}', log.metadata.authorized_by.name)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default ActivityTab;
