import { Icon } from '@iconify/react';
import { useConnectionStatus } from '../../hooks/useConnectionStatus';
import { useTranslation } from '../../hooks/useTranslation';
import css from './ConnectionStatusPill.module.css';

// Compact, always-available connectivity indicator for the register. It answers
// the cashier's real question on a bad in-store link — "did that sale save?" — so
// they stop retrying (and stop creating duplicates). By default it stays out of
// the way when everything is healthy and synced, and only appears when the link
// is offline/degraded or there's a backlog draining.

const VARIANTS = {
  offline:  { fg: '#e74c3c', bg: 'rgba(231,76,60,0.14)',  border: 'rgba(231,76,60,0.35)',  icon: 'lucide:cloud-off',   spin: false },
  degraded: { fg: '#e67e22', bg: 'rgba(230,126,34,0.14)', border: 'rgba(230,126,34,0.35)', icon: 'lucide:wifi-off',    spin: false },
  syncing:  { fg: '#2980b9', bg: 'rgba(41,128,185,0.14)', border: 'rgba(41,128,185,0.35)', icon: 'lucide:refresh-cw',  spin: true  },
  online:   { fg: '#27ae60', bg: 'rgba(39,174,96,0.12)',  border: 'rgba(39,174,96,0.30)',  icon: 'lucide:cloud',       spin: false },
};

// `iconOnly` renders a compact circular chip (just the status icon) instead of
// the full text pill. The wording still reaches the cashier via the tooltip,
// the aria-label, and the sync modal that opens on tap — it just no longer
// overlaps the register's top section on narrow layouts.
export default function ConnectionStatusPill({ onClick, hideWhenHealthy = true, iconOnly = false, style }) {
  const { t } = useTranslation();
  const { state, pending } = useConnectionStatus();

  if (hideWhenHealthy && state === 'online') return null;

  const v = VARIANTS[state] || VARIANTS.online;

  let label;
  if (state === 'syncing') {
    label = t('conn.syncing').replace('{count}', pending);
  } else if (state === 'online') {
    label = t('conn.online');
  } else {
    // offline / degraded — append the backlog count when there is one.
    label = t(state === 'offline' ? 'conn.offline' : 'conn.degraded');
    if (pending > 0) label += t('conn.pendingSuffix').replace('{count}', pending);
  }

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-live="polite"
        aria-label={label}
        title={label}
        className={`ui-r-pill ${css.btn}`} style={{ background: v.bg, color: v.fg, border: `1px solid ${v.border}`, cursor: onClick ? 'pointer' : 'default', ...style }}
      >
        <Icon icon={v.icon} className={`${(v.spin ? 'spin' : '') || ''} ${css.Icon}`} />
        {pending > 0 && state !== 'online' && (
          <span
            aria-hidden="true"
            className={`ui-r-pill ui-fw-heavy ${css.text}`} style={{ background: v.fg }}
          >
            {pending > 99 ? '99+' : pending}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-live="polite"
      aria-label={label}
      title={label}
      className={`ui-r-pill ${css.btn2}`} style={{ background: v.bg, color: v.fg, border: `1px solid ${v.border}`, cursor: onClick ? 'pointer' : 'default', ...style }}
    >
      <Icon icon={v.icon} className={`${(v.spin ? 'spin' : '') || ''} ${css.Icon2}`} />
      <span className={css.text2}>{label}</span>
    </button>
  );
}
