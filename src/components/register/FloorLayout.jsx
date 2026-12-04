import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { tablesOf, DEFAULT_FLOOR_SIZE } from '../../utils/floorDocument';
import RegisterActionBar from './RegisterActionBar';
import css from './FloorLayout.module.css';

// FloorLayout — the front screen of the "tables" register layout. Renders the
// saved floor plan(s) read-only with live, color-coded per-table status derived
// from the open tickets. Tapping a table hands control back to the Register
// parent (onSelectTable), which opens that table's scoped ticket flow.
//
// The map is laid out with PERCENTAGE positioning against the floor's authored
// canvas size, so it is resolution-independent without any JS scaling (same
// principle as the menu CanvasRenderer). One zone/floor shows at a time, with a
// tab strip when there are several. The shared RegisterActionBar rides in the
// header so the floor screen keeps the cashier pill + Lock/Admin/Corte/Gasto/
// sync controls (notably on mobile, where this IS the home screen).
//
// Status (derived, see docs/tables.md):
//   available — no open tickets           (light, outlined)
//   seated    — ticket(s) but no items    (amber)
//   ordered   — at least one item ordered (brand color)

function statusForTickets(list) {
  if (!list.length) return 'available';
  const anyItems = list.some(tk => (tk.items || []).length > 0);
  return anyItems ? 'ordered' : 'seated';
}

const STATUS_STYLE = {
  available: { bg: 'var(--bg-surface, #eef2f6)', border: '#94a3b8', text: 'var(--text-main)' },
  seated: { bg: '#f59e0b', border: '#b45309', text: '#fff' },
  ordered: { bg: 'var(--brand-color, #3498db)', border: 'rgba(0,0,0,0.35)', text: '#fff' },
};

export default function FloorLayout({
  floors,
  tickets,
  onSelectTable,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  setIsSyncModalOpen,
  setIsExpenseModalOpen,
  setIsCorteModalOpen,
}) {
  const { t } = useTranslation();
  const [zoneIdx, setZoneIdx] = useState(0);

  // Group open tickets by table id once per render.
  const ticketsByTable = useMemo(() => {
    const map = new Map();
    for (const tk of tickets || []) {
      if (tk.table_id == null) continue;
      if (!map.has(tk.table_id)) map.set(tk.table_id, []);
      map.get(tk.table_id).push(tk);
    }
    return map;
  }, [tickets]);

  const actionBar = (
    <RegisterActionBar
      isMobileMenuOpen={isMobileMenuOpen}
      setIsMobileMenuOpen={setIsMobileMenuOpen}
      setIsSyncModalOpen={setIsSyncModalOpen}
      setIsExpenseModalOpen={setIsExpenseModalOpen}
      setIsCorteModalOpen={setIsCorteModalOpen}
    />
  );

  const floor = floors && floors.length ? floors[Math.min(zoneIdx, floors.length - 1)] : null;
  const size = floor?.document?.size || DEFAULT_FLOOR_SIZE;
  const tables = tablesOf(floor?.document);

  // Measure the available area and compute the board's pixel size so it always
  // keeps the floor's TRUE aspect ratio (CSS aspect-ratio + max-width/height
  // fight each other and distort the percentage-positioned tables — stretching
  // them tall — so we size explicitly, the way the editor's Stage does).
  // Declared before any early return so hook order stays stable.
  const boardAreaRef = useRef(null);
  const [board, setBoard] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = boardAreaRef.current;
    if (!el) return;
    const recalc = () => {
      const availW = el.clientWidth, availH = el.clientHeight;
      if (!availW || !availH) return;
      const fit = Math.min(availW / size.w, availH / size.h);
      setBoard({ w: Math.floor(size.w * fit), h: Math.floor(size.h * fit) });
    };
    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size.w, size.h, zoneIdx]);

  if (!floor) {
    return (
      <main className={`floor-layout ui-stack ui-grow ${css.layout}`}>
        <div className={`ui-flex ${css.row}`}>{actionBar}</div>
        <div className="ui-center ui-flex-1">
          <div className={`ui-text-muted ${css.boxTableNoFloor}`}>
            <Icon icon="lucide:armchair" className={css.Icon} />
            <p>{t('reg.tableNoFloor')}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={`floor-layout ui-stack ui-grow ${css.layout}`}>
      {/* Header: zone tabs + legend + system toolbar */}
      <div className={`ui-sep-b ui-row ui-wrap ui-gap-4 ${css.rowTableAvailable}`}>
        {floors.length > 1 && (
          <div className="ui-flex ui-gap-2">
            {floors.map((f, i) => (
              <button key={f.id} onClick={() => setZoneIdx(i)}
                className={`ui-btn ui-btn--pill ${css.zoneTab}${i === zoneIdx ? ' ui-btn--solid' : ''}`}
                data-active={i === zoneIdx || undefined}>
                {f.name}
              </button>
            ))}
          </div>
        )}
        <div className="ui-flex ui-gap-4">
          <Legend label={t('reg.tableAvailable')} color={STATUS_STYLE.available.border} hollow />
          <Legend label={t('reg.tableSeated')} color={STATUS_STYLE.seated.bg} />
          <Legend label={t('reg.tableOrdered')} color={STATUS_STYLE.ordered.bg} />
        </div>
        <div className="ui-flex-1" />
        {actionBar}
      </div>

      {/* Floor canvas — percentage-positioned tables against the authored size.
          The board is sized in JS (board.w/h) to preserve the floor's aspect. */}
      <div ref={boardAreaRef} className={`ui-center ui-flex-1 ${css.center}`}>
        <div style={{ width: board.w, height: board.h }} className={`ui-r-lg ${css.box}`}>
          {tables.map(tb => {
            const list = ticketsByTable.get(tb.id) || [];
            const status = statusForTickets(list);
            const st = STATUS_STYLE[status];
            const itemCount = list.reduce((n, tk) => n + (tk.items || []).reduce((m, i) => m + (i.qty || 1), 0), 0);
            const isRound = tb.shape === 'round';
            return (
              <button key={tb.id} type="button" onClick={() => onSelectTable(tb)}
                title={tb.name || `#${tb.number}`}
                className={`ui-stack ui-gap-1 ui-fw-heavy ui-clickable ${css.stack}`} style={{ left: `${(tb.x / size.w) * 100}%`, top: `${(tb.y / size.h) * 100}%`, width: `${(tb.w / size.w) * 100}%`, height: `${(tb.h / size.h) * 100}%`, transform: tb.rotation ? `rotate(${tb.rotation}deg)` : undefined, background: st.bg, color: st.text, border: `1.5px solid ${st.border}`, borderRadius: isRound ? '50%' : 'var(--r-md)', boxShadow: status === 'available' ? 'none' : '0 2px 8px rgba(0,0,0,0.18)' }}>
                <span className={`ui-fw-heavy ${css.text}`}>{tb.number || '?'}</span>
                {tb.name && <span className={`ui-fw-bold ${css.text2}`}>{tb.name}</span>}
                {list.length > 0 ? (
                  <span className={`ui-row ui-gap-2 ui-fw-bold ${css.row2}`}>
                    <Icon icon="lucide:receipt-text" /> {list.length}
                    <Icon icon="lucide:shopping-cart" className={css.Icon2} /> {itemCount}
                  </span>
                ) : (
                  <span className={`ui-row ui-gap-2 ui-fw-bold ${css.row3}`}>
                    <Icon icon="lucide:users" /> {tb.seats}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}

function Legend({ label, color, hollow }) {
  return (
    <span className="ui-row ui-gap-2 ui-text-main ui-fs-xs ui-fw-bold">
      <span className={`ui-r-xs ${css.text3}`} style={{ background: hollow ? 'transparent' : color, border: `var(--stroke-strong) solid ${color}` }} />
      {label}
    </span>
  );
}
