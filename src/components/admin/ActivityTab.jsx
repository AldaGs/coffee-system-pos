import { useState, useEffect, useCallback } from 'react';
import { Icon } from '@iconify/react';
import { supabase } from '../../supabaseClient';
import { useTranslation } from '../../hooks/useTranslation';
import { formatActivity } from '../../services/activityFormatter';
import InfoTip from '../shared/InfoTip';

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
      <div className="admin-section-header ui-row ui-spread ui-wrap ui-gap-6" style={{ marginBottom: '24px' }}>
        <div>
          <h2 className="ui-row ui-gap-4 ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: 0 }}>
            <Icon icon="lucide:history" style={{ color: 'var(--brand-color)' }} />
            {t('activity.title')}
          <InfoTip text={t('pageInfo.activity')} section="activity" />
          </h2>
          <p className="ui-text-muted ui-fs-lg" style={{ margin: '4px 0 0 0' }}>
            {t('activity.subtitle')}
          </p>
        </div>
        <div className="ui-row ui-gap-4">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable" style={{ padding: '12px 16px', background: 'var(--bg-surface)', outline: 'none' }}
          >
            <option value="today">{t('activity.filterToday')}</option>
            <option value="week">{t('activity.filterWeek')}</option>
            <option value="month">{t('activity.filterMonth')}</option>
            <option value="all">{t('activity.filterAll')}</option>
          </select>
          <button onClick={fetchLogs} className="ui-border ui-r-md ui-flex ui-text-main ui-clickable" style={{ padding: '12px', background: 'var(--bg-surface)' }}>
            <Icon icon="lucide:refresh-cw" className={isLoading ? "spin" : ""} />
          </button>
        </div>
      </div>

      <div className="ui-r-card ui-border" style={{ background: 'var(--bg-surface)', overflow: 'hidden' }}>
        {isLoading ? (
          <div className="ui-text-muted" style={{ padding: '40px', textAlign: 'center' }}>{t('activity.loading')}</div>
        ) : logs.length === 0 ? (
          <div className="ui-text-muted" style={{ padding: '60px 20px', textAlign: 'center' }}>
            <Icon icon="lucide:clipboard-list" style={{ fontSize: '3rem', opacity: 0.3, marginBottom: '12px' }} />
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
                <div key={log.id} className="ui-flex ui-gap-5" style={{
                  alignItems: 'flex-start',
                  padding: '20px',
                  borderBottom: index < logs.length - 1 ? '1px solid var(--border)' : 'none',
                  background: index % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.02)'
                }}>
                  <div className="ui-r-md ui-border ui-center" style={{
                    minWidth: '48px',
                    height: '48px',
                    background: 'var(--bg-main)'
                  }}>
                    <Icon icon={view.icon} style={{ fontSize: '1.4rem', color: view.color }} />
                  </div>

                  <div className="ui-flex-1">
                    <div className="ui-flex ui-spread ui-wrap ui-gap-3" style={{ alignItems: 'flex-start', marginBottom: '4px' }}>
                      <span className="ui-text-main ui-fs-lg ui-fw-heavy">{view.label}</span>
                      <div className="ui-flex ui-gap-4 ui-text-muted ui-fs-sm ui-fw-bold">
                        <span className="ui-row ui-gap-1"><Icon icon="lucide:user" /> {log.cashier_name}</span>
                        <span className="ui-row ui-gap-1"><Icon icon="lucide:calendar" /> {dateStr} {timeStr}</span>
                      </div>
                    </div>
                    <p className="ui-text-muted" style={{ margin: 0, lineHeight: '1.5' }}>{view.description}</p>
                    {log.metadata?.authorized_by?.name && (
                      <p className="ui-row ui-gap-2 ui-text-main ui-fs-sm ui-fw-bold" style={{ margin: '6px 0 0' }}>
                        <Icon icon="lucide:shield-check" style={{ color: 'var(--brand-color)' }} />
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
