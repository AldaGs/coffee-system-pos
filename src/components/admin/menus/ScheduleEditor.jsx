import { useState } from 'react';
import { Icon } from '@iconify/react';
import { addSchedule, updateSchedule, deleteSchedule, DAY_ORDER, daysToBitmask, bitmaskToDays } from '../../../api/menus';
import { useTranslation } from '../../../hooks/useTranslation';
import Field from './Field';
import { dayLabel } from './menuShared';
import ms from './menuShared.module.css';
import css from './ScheduleEditor.module.css';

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
    <div className={`ui-sep-t ${css.boxAddSchedule}`}>
      <div className={`ui-row ui-spread ${css.rowAddSchedule}`}>
        <p className={`ui-text-muted ui-fs-sm ${css.text}`}>
          {menu.schedules.length === 0
            ? t('menusTab.noSchedules')
            : t('menusTab.anySchedule')}
        </p>
        <button onClick={add} className={ms.btnSecondary}>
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
    <div className={`ui-r-md ui-border ui-stack ui-gap-4 ${css.stackFromTime}`}>
      <div className="ui-flex ui-wrap ui-gap-2">
        {DAY_ORDER.map(d => {
          const on = days.includes(d);
          return (
            <button
              key={d}
              onClick={() => toggleDay(d)}
              className={`ui-r-pill ui-border ui-fs-xs ui-fw-heavy ui-clickable ${css.btn} ${(on) ? css.btnOn : css.btnOff}`}
            >{dayLabel(d, t)}</button>
          );
        })}
        <span className={`ui-text-muted ui-fs-xs ${css.text2}`}>
          {days.length === 0 ? t('menusTab.everyDay') : ''}
        </span>
      </div>

      <div className={`ui-gap-4 ${css.boxFromTime}`}>
        <Field label={t('menusTab.fromTime')}>
          <input type="time" value={startTime}
            onChange={e => setStartTime(e.target.value)}
            onBlur={() => flush({ startTime })}
 className={ms.inputStyle} />
        </Field>
        <Field label={t('menusTab.toTime')}>
          <input type="time" value={endTime}
            onChange={e => setEndTime(e.target.value)}
            onBlur={() => flush({ endTime })}
 className={ms.inputStyle} />
        </Field>
        <Field label={t('menusTab.fromDate')}>
          <input type="date" value={startDate}
            onChange={e => setStartDate(e.target.value)}
            onBlur={() => flush({ startDate })}
 className={ms.inputStyle} />
        </Field>
        <Field label={t('menusTab.toDate')}>
          <input type="date" value={endDate}
            onChange={e => setEndDate(e.target.value)}
            onBlur={() => flush({ endDate })}
 className={ms.inputStyle} />
        </Field>
      </div>

      <div className={`ui-flex ${css.rowDeleteSchedule}`}>
        <button onClick={onRemove} className={ms.dangerBtn}>
          <Icon icon="lucide:trash-2" /> {t('menusTab.deleteSchedule')}
        </button>
      </div>
    </div>
  );
}
