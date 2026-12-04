import { Icon } from '@iconify/react';
import css from './OrdersFilters.module.css';

// Search box, time filter and the custom date range.
export default function OrdersFilters({ search, setSearch, timeFilter, setTimeFilter, dateRange, setDateRange, t, lang }) {
  return (
    <div className="ui-row ui-wrap ui-gap-4">
      <div className={css.box}>
        <Icon icon="lucide:search" className={css.Icon} />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'es' ? 'Buscar ticket, nombre o #id' : 'Search ticket, name or #id'}
          aria-label={lang === 'es' ? 'Buscar ticket' : 'Search ticket'}
          className={`ui-r-md ui-border ui-text-main ui-fw-bold ${css.input}`}
        />
      </div>
      <div className={css.box}>
        <Icon icon="lucide:calendar" className={css.Icon} />
        <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} className={`ui-r-md ui-border ui-text-main ui-fw-bold ui-clickable ${css.selectCustomRange}`}>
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
              className={`ui-r-sm ui-border ui-text-main ${css.input2}`}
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
              className={`ui-r-sm ui-border ui-text-main ${css.input2}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
