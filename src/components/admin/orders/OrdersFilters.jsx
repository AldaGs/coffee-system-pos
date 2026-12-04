import { Icon } from '@iconify/react';

// Search box, time filter and the custom date range.
export default function OrdersFilters({ search, setSearch, timeFilter, setTimeFilter, dateRange, setDateRange, t, lang }) {
  return (
    <div className="ui-row ui-wrap ui-gap-4">
      <div style={{ position: 'relative' }}>
        <Icon icon="lucide:search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'es' ? 'Buscar ticket, nombre o #id' : 'Search ticket, name or #id'}
          aria-label={lang === 'es' ? 'Buscar ticket' : 'Search ticket'}
          className="ui-r-md ui-border ui-text-main ui-fw-bold" style={{ padding: '12px 16px 12px 38px', background: 'var(--bg-surface)', outline: 'none', minWidth: '240px' }}
        />
      </div>
      <div style={{ position: 'relative' }}>
        <Icon icon="lucide:calendar" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
        <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} className="ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable" style={{ padding: '12px 16px 12px 38px', background: 'var(--bg-surface)', outline: 'none', appearance: 'none' }}>
          <option value="today">{t('analytics.filterToday') || 'Hoy'}</option>
          <option value="week">{t('analytics.filterWeek') || 'Semana'}</option>
          <option value="month">{t('analytics.filterMonth') || 'Mes'}</option>
          <option value="6months">{t('analytics.filter6Months') || '6 Meses'}</option>
          <option value="year">{t('analytics.filterYear') || 'Año'}</option>
          <option value="all">{t('analytics.filterAll') || 'Todo'}</option>
          <option value="custom">{t('analytics.customRange')}</option>
        </select>
      </div>

      {timeFilter === 'custom' && (
        <div className="fade-in ui-r-md ui-border ui-row ui-gap-4" style={{ background: 'var(--bg-main)', padding: '6px 12px' }}>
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
              className="ui-r-sm ui-border ui-text-main" style={{ padding: '6px 10px', background: 'var(--bg-surface)', outline: 'none' }}
            />
          </div>
          <span className="ui-text-muted ui-fw-bold" style={{ marginTop: '14px' }}>—</span>
          <div className="ui-stack ui-gap-1">
            <label className="ui-text-muted ui-fs-xs ui-fw-bold">{t('analytics.dateEnd')}</label>
            <input
              type="date"
              value={dateRange?.end || ''}
              min={dateRange?.start || ''} // BULLETPROOF: Native browser lock
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="ui-r-sm ui-border ui-text-main" style={{ padding: '6px 10px', background: 'var(--bg-surface)', outline: 'none' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
