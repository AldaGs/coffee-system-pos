import { isOpenNow, nextOpening, formatHours } from '../../utils/pickupSlots';
import css from './GateBanner.module.css';

// Read-only banner: why orders are off, when we open next, and the store hours by day.
export default function GateBanner({ s, gate, shop }) {
  const tz = shop?.timezone || 'America/Mexico_City';
  let text = gate === 'online_orders_paused' ? s.paused : gate === 'online_orders_closed' ? s.closed : s.notOpen;
  const lines = gate === 'online_orders_closed' ? formatHours(shop?.open_hours, s.dayNames, s.allDays) : [];
  if (gate === 'online_orders_closed' && !isOpenNow(shop?.open_hours, { tz })) {
    const n = nextOpening(shop?.open_hours, { tz });
    if (n) text += ' · ' + s.opensAt.replace('{when}', `${n.dayOffset === 0 ? s.today : n.dayOffset === 1 ? s.tomorrow : s.dayNames[n.dow]} ${n.time}`);
  }
  return (
    <div role="status" className={`ui-r-md ${css.box}`}>
      <div className="ui-fw-heavy">{text}</div>
      {lines.length > 0 && (
        <details open className={css.details}>
          <summary className="ui-fw-bold ui-clickable">{s.hoursTitle}</summary>
          <ul className={css.ul}>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
        </details>
      )}
    </div>
  );
}
