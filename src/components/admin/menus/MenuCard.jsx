import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../../hooks/useTranslation';
import { LiveMenuOptions, DesignedEditor } from './DesignedEditor';
import { ScheduleEditor } from './ScheduleEditor';
import { MenuShareBlock } from './MenuShareBlock';
import { kindIcon, kindLabel } from './menuShared';
import ms from './menuShared.module.css';
import css from './MenuCard.module.css';

export function MenuCard({ menu, expanded, onExpand, onRename, onToggleActive, onPriority, onDelete, onScheduleChange, showAlert, categoryNames, menuCategories, onOpenCanvas }) {
  const { t } = useTranslation();
  const [name, setName] = useState(menu.name);
  useEffect(() => { setName(menu.name); }, [menu.name]);

  const isLive = menu.kind === 'live';

  return (
    <div className={`ui-r-card ui-border ${css.boxPriorityDown} ${(menu.is_active) ? css.boxPriorityDownOn : css.boxPriorityDownOff}`}>
      {/* Header reflows on narrow screens: the name group keeps a full row and
          the control cluster wraps beneath it instead of overflowing. */}
      <div className={`ui-row ui-wrap ui-gap-4 ${css.rowPriorityDown}`}>
        <div className={`ui-row ui-gap-4 ${css.row}`}>
          <Icon icon={kindIcon(menu.kind)} className={css.Icon} />
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            onBlur={() => { if (name !== menu.name && name.trim()) onRename(name.trim()); }}
            className={`ui-r-sm ui-grow ui-text-main ui-fs-md ui-fw-heavy ${css.input}`}
          />
          <span className={`${ms.kindBadge} ${css.text3}`}>{kindLabel(menu.kind, t)}</span>
        </div>

        <div className={`ui-row ui-wrap ui-gap-3 ${css.rowPriorityDown2}`}>
          <div className={`ui-r-sm ui-row ui-gap-1 ${css.rowPriorityDown3}`}>
            <button onClick={() => onPriority(-1)} disabled={isLive || menu.priority <= 0} className={ms.priBtn} title={t('menusTab.priorityDown')}>
              <Icon icon="lucide:chevron-down" />
            </button>
            <span className={`ui-text-main ui-fw-heavy ${css.text}`}>{menu.priority}</span>
            <button onClick={() => onPriority(+1)} disabled={isLive} className={ms.priBtn} title={t('menusTab.priorityUp')}>
              <Icon icon="lucide:chevron-up" />
            </button>
          </div>

          <button onClick={onToggleActive} className={`${menu.is_active ? ms.activeBtn : ms.inactiveBtn}`}>
            <Icon icon={menu.is_active ? 'lucide:eye' : 'lucide:eye-off'} />
            {menu.is_active ? t('menusTab.active') : t('menusTab.paused')}
          </button>

          <button onClick={onExpand} className={ms.iconBtn} title={t('menusTab.schedules')}>
            <Icon icon="lucide:calendar-clock" />
            <span className="ui-fw-bold">{t(menu.schedules.length === 1 ? 'menusTab.scheduleCountOne' : 'menusTab.scheduleCountMany').replace('{n}', menu.schedules.length)}</span>
          </button>

          <button onClick={onExpand} className={ms.iconBtn} title={expanded ? t('menusTab.close') : (menu.kind === 'designed' ? t('menusTab.designAndSchedules') : t('menusTab.schedules'))}>
            <Icon icon={expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'} />
          </button>

          {!isLive && (
            <button onClick={onDelete} className={ms.dangerBtn} title={t('menusTab.deleteTitle')}>
              <Icon icon="lucide:trash-2" />
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <>
          {menu.kind === 'designed' && (
            <DesignedEditor menu={menu} onChange={onScheduleChange} showAlert={showAlert} categoryNames={categoryNames} menuCategories={menuCategories} onOpenCanvas={onOpenCanvas} />
          )}
          {isLive && (
            <LiveMenuOptions menu={menu} onChange={onScheduleChange} showAlert={showAlert} />
          )}
          <ScheduleEditor
            menu={menu}
            onChange={onScheduleChange}
            showAlert={showAlert}
          />
          {!isLive && <MenuShareBlock menu={menu} />}
        </>
      )}
    </div>
  );
}

export function ConflictBanner({ conflicts }) {
  const { t } = useTranslation();
  if (!conflicts || conflicts.length === 0) return null;
  return (
    <div className={`ui-r-md ui-text-main ${css.boxConflictTitle}`}>
      <div className={`ui-row ui-gap-4 ${css.rowConflictTitle}`}>
        <Icon icon="lucide:triangle-alert" className={css.Icon2} />
        <strong>{t('menusTab.conflictTitle')}</strong>
      </div>
      <p className={`ui-text-muted ui-fs-sm ${css.conflictDesc}`}>
        {t('menusTab.conflictDesc')}
      </p>
      <ul className={`ui-stack ui-gap-1 ui-fs-sm ${css.stackWins}`}>
        {conflicts.map((c, i) => (
          <li key={i}>
            <strong>{c.a.name}</strong> (prio {c.a.priority}) ↔ <strong>{c.b.name}</strong> (prio {c.b.priority})
            {' — '}
            {c.sharedPriority
              ? <span className={`ui-fw-bold ${css.text2}`}>{t('menusTab.samePriority').replace('{name}', c.winner?.name || '')}</span>
              : <span>{t('menusTab.wins')} <strong>{c.winner?.name}</strong></span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
