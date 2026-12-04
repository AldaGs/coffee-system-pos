import { useState } from 'react';
import { Icon } from '@iconify/react';
import { addSchedule, updateSchedule, deleteSchedule, DAY_ORDER, daysToBitmask, bitmaskToDays } from '../../../api/menus';
import { useTranslation } from '../../../hooks/useTranslation';
import Field from './Field';
import { dayLabel, inputStyle, btnSecondary, dangerBtn } from './menuShared';

export function ScheduleEditor({ menu, onChange, showAlert }) {
  const { t } = useTranslation();
  async function add() {
    try { await addSchedule(menu.id, { days_of_week: 0 }); onChange(); }
    catch (err) { showAlert?.('Error', err.message); }
  }
  async function patch(id, next) {
    try { await updateSchedule(id, next); onChange(); }
    catch (err) { showAlert?.('Error', err.message); }
  }
  async function remove(id) {
    try { await deleteSchedule(id); onChange(); }
    catch (err) { showAlert?.('Error', err.message); }
  }

  return (
    <div className="ui-sep-t" style={{ padding: 18, background: 'var(--bg-main)' }}>
      <div className="ui-row ui-spread" style={{ marginBottom: 12 }}>
        <p className="ui-text-muted ui-fs-sm" style={{ margin: 0 }}>
          {menu.schedules.length === 0
            ? t('menusTab.noSchedules')
            : t('menusTab.anySchedule')}
        </p>
        <button onClick={add} style={btnSecondary}>
          <Icon icon="lucide:plus" /> {t('menusTab.addSchedule')}
        </button>
      </div>
      <div className="ui-stack ui-gap-4">
        {menu.schedules.map(s => (
          <ScheduleRow key={s.id} schedule={s} onPatch={p => patch(s.id, p)} onRemove={() => remove(s.id)} />
        ))}
      </div>
    </div>
  );
}

function ScheduleRow({ schedule, onPatch, onRemove }) {
  const { t } = useTranslation();
  const [days, setDays] = useState(bitmaskToDays(schedule.days_of_week));
  const [startTime, setStartTime] = useState(schedule.start_time?.slice(0, 5) || '');
  const [endTime, setEndTime] = useState(schedule.end_time?.slice(0, 5) || '');
  const [startDate, setStartDate] = useState(schedule.start_date || '');
  const [endDate, setEndDate] = useState(schedule.end_date || '');

  function flush(next = {}) {
    onPatch({
      days_of_week: daysToBitmask(next.days ?? days),
      start_time: next.startTime ?? startTime,
      end_time: next.endTime ?? endTime,
      start_date: next.startDate ?? startDate,
      end_date: next.endDate ?? endDate
    });
  }

  function toggleDay(d) {
    const next = days.includes(d) ? days.filter(x => x !== d) : [...days, d];
    setDays(next);
    flush({ days: next });
  }

  return (
    <div className="ui-r-md ui-border ui-stack ui-gap-4" style={{ background: 'var(--bg-surface)', padding: 14 }}>
      <div className="ui-flex ui-wrap ui-gap-2">
        {DAY_ORDER.map(d => {
          const on = days.includes(d);
          return (
            <button
              key={d}
              onClick={() => toggleDay(d)}
              className="ui-r-pill ui-border ui-fs-xs ui-fw-heavy ui-clickable" style={{
                padding: '8px 14px',
                background: on ? 'var(--brand-color)' : 'var(--bg-main)',
                color: on ? 'white' : 'var(--text-main)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >{dayLabel(d, t)}</button>
          );
        })}
        <span className="ui-text-muted ui-fs-xs" style={{ alignSelf: 'center', marginLeft: 8 }}>
          {days.length === 0 ? t('menusTab.everyDay') : ''}
        </span>
      </div>

      <div className="ui-gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
        <Field label={t('menusTab.fromTime')}>
          <input type="time" value={startTime}
            onChange={e => setStartTime(e.target.value)}
            onBlur={() => flush({ startTime })}
            style={inputStyle} />
        </Field>
        <Field label={t('menusTab.toTime')}>
          <input type="time" value={endTime}
            onChange={e => setEndTime(e.target.value)}
            onBlur={() => flush({ endTime })}
            style={inputStyle} />
        </Field>
        <Field label={t('menusTab.fromDate')}>
          <input type="date" value={startDate}
            onChange={e => setStartDate(e.target.value)}
            onBlur={() => flush({ startDate })}
            style={inputStyle} />
        </Field>
        <Field label={t('menusTab.toDate')}>
          <input type="date" value={endDate}
            onChange={e => setEndDate(e.target.value)}
            onBlur={() => flush({ endDate })}
            style={inputStyle} />
        </Field>
      </div>

      <div className="ui-flex" style={{ justifyContent: 'flex-end' }}>
        <button onClick={onRemove} style={dangerBtn}>
          <Icon icon="lucide:trash-2" /> {t('menusTab.deleteSchedule')}
        </button>
      </div>
    </div>
  );
}
