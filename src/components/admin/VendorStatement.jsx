import { formatForDisplay } from '../../utils/moneyUtils';
import { splitLabel as splitLabelFor, splitTerms } from '../../utils/vendorUtils';
import s from './VendorStatement.module.css';

// Premium, vendor-facing settlement statement. Rendered off-screen and snapshot
// to PNG for sharing, so it uses an explicit LIGHT palette (not theme vars) —
// the shared document should look clean and consistent even if the shop runs in
// dark mode. Fixed width for a crisp, predictable capture.

const INK = '#1f2937';
const MUTED = '#6b7280';
const HAIR = '#e5e7eb';
const DEFAULT_ACCENT = '#b45309';   // amber-700 fallback when no brand color
const PANEL = '#faf8f5';

// Brand color → translucent tint (for the split-type pill background).
const tint = (hex, alpha = 0.12) => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
  if (!m) return '#fdf3e7';
  return `rgba(${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)}, ${alpha})`;
};

const HEAD = { fontSize: '11px', color: MUTED, textTransform: 'uppercase', letterSpacing: '0.5px', padding: '0 0 10px', borderBottom: `1px solid ${HAIR}` };
const CELL = { padding: '10px 0', borderBottom: `1px solid ${HAIR}`, fontSize: '14px', fontVariantNumeric: 'tabular-nums' };
const perUnit = (totalCents, units) => Math.round((totalCents || 0) / (units || 1));

function Row({ label, value, strong, color, big }) {
  return (
    <div className={`ui-flex ui-spread ${s.row} ${(big) ? s.rowOn : s.rowOff}`}>
      <span className={`${(big) ? s.textOn : s.textOff} ${(strong) ? s.textOn2 : s.textOff2}`} style={{ color: strong ? INK : MUTED }}>{label}</span>
      <span className={s.text} style={{ color: color || INK, fontSize: big ? '22px' : '14px', fontWeight: strong || big ? 800 : 600 }}>{value}</span>
    </div>
  );
}

export default function VendorStatement({ id, row, paidCents = 0, range = {}, branding = {}, accent, t }) {
  if (!row) return null;
  const ACCENT = accent || DEFAULT_ACCENT;
  const balance = row.payoutCents - paidCents;
  const hasTax = row.taxCents > 0;
  // Any non-% split uses the per-unit layout; % items show their rate.
  const isCost = row.splitType !== 'percentage';
  const shopName = branding.header || 'TinyPOS';
  const generated = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const splitLabel = splitLabelFor(row.splitType, row.commissionPercent, t);

  return (
    <div id={id} className={`ui-r-xl ${s.boxStatementFor}`} style={{ color: INK }}>
      {/* Header band */}
      <div className={`ui-row ui-spread ${s.row2}`} style={{ background: INK }}>
        <div className="ui-row ui-gap-5">
          {branding.logo
            ? <img src={branding.logo} alt="" className={`ui-r-md ${s.image}`} />
            : null}
          <div>
            <div className={`ui-fs-lg ui-fw-heavy ${s.box}`}>{shopName}</div>
            {branding.subheader ? <div className={`ui-fs-xs ${s.box2}`}>{branding.subheader}</div> : null}
          </div>
        </div>
        <div className={s.box3}>
          <div className={`ui-fs-xs ui-fw-bold ${s.box4}`}>{t('vendors.statementTitle').toUpperCase()}</div>
          <div className={`ui-fs-xs ${s.box5}`}>{generated}</div>
        </div>
      </div>

      {/* Accent rule */}
      <div className={s.box6} style={{ background: ACCENT }} />

      <div className={s.boxStatementFor2}>
        {/* Vendor + period */}
        <div className={`ui-flex ui-spread ${s.rowStatementFor}`}>
          <div>
            <div className={`ui-fs-xs ui-fw-bold ${s.statementFor}`} style={{ color: MUTED }}>{t('vendors.statementFor')}</div>
            <div className={`ui-fs-xl ui-fw-heavy ${s.box7}`}>{row.vendorName}</div>
            <div className={`ui-r-pill ui-fs-xs ui-fw-bold ${s.box8}`} style={{ color: ACCENT, background: tint(ACCENT) }}>{splitLabel}</div>
          </div>
          <div className={s.box3}>
            <div className={`ui-fs-xs ui-fw-bold ${s.statementFor}`} style={{ color: MUTED }}>{t('vendors.statementPeriod')}</div>
            <div className={`ui-fs-md ui-fw-bold ${s.box9}`}>{range.from || '—'}</div>
            <div className="ui-fs-xs" style={{ color: MUTED }}>{t('vendors.to').toLowerCase()}</div>
            <div className="ui-fs-md ui-fw-bold">{range.to || '—'}</div>
          </div>
        </div>

        {/* Items — split-type aware breakdown */}
        <table className={s.tableColVendor}>
          <thead>
            <tr>
              <th style={{ ...HEAD, textAlign: 'left' }}>{t('vendors.colVendor')}</th>
              <th style={{ ...HEAD, textAlign: 'right' }}>{t('vendors.colUnits')}</th>
              <th style={{ ...HEAD, textAlign: 'right' }}>{t('vendors.colUnitPrice')}</th>
              {isCost ? <th style={{ ...HEAD, textAlign: 'right' }}>{t('vendors.colUnitCost')}</th> : null}
              {isCost
                ? <th style={{ ...HEAD, textAlign: 'right' }}>{t('vendors.colProfit')}</th>
                : <th style={{ ...HEAD, textAlign: 'right' }}>{t('vendors.colGross')}</th>}
            </tr>
          </thead>
          <tbody>
            {row.items.map((it) => (
              <tr key={it.name}>
                <td style={{ ...CELL, fontWeight: 600 }}>{it.name}</td>
                <td style={{ ...CELL, textAlign: 'right', color: MUTED }}>{it.units}</td>
                <td style={{ ...CELL, textAlign: 'right' }}>{formatForDisplay(perUnit(it.grossCents, it.units))}</td>
                {isCost ? <td style={{ ...CELL, textAlign: 'right', color: MUTED }}>{it.splitType !== 'percentage' ? formatForDisplay(perUnit(it.costCents, it.units)) : `${row.commissionPercent}%`}</td> : null}
                {isCost
                  ? <td style={{ ...CELL, textAlign: 'right', fontWeight: 700, color: '#15803d' }}>{formatForDisplay(it.takeCents)}</td>
                  : <td style={{ ...CELL, textAlign: 'right', fontWeight: 600 }}>{formatForDisplay(it.grossCents)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {/* Deal terms line — reinforces the split applied to this statement */}
        <div className={`ui-fs-xs ${s.box10}`} style={{ color: MUTED }}>
          {splitTerms(row, t)}
        </div>

        {/* Summary panel */}
        <div className={`ui-r-lg ${s.boxColGross}`} style={{ background: PANEL, border: `1px solid ${HAIR}` }}>
          <Row label={t('vendors.colGross')} value={formatForDisplay(row.grossCents)} />
          {row.refundCents ? <Row label={t('vendors.colRefunds')} value={`- ${formatForDisplay(row.refundCents)}`} color="#dc2626" /> : null}
          {hasTax ? <Row label={t('vendors.colBase')} value={formatForDisplay(row.baseCents)} /> : null}
          {hasTax ? <Row label={t('vendors.colTax')} value={formatForDisplay(row.taxCents)} /> : null}
          <Row label={splitLabel} value={`- ${formatForDisplay(row.commissionCents)}`} color="#dc2626" />
          <div className={s.box11} style={{ borderTop: `1px solid ${HAIR}` }} />
          <Row label={t('vendors.colPayout')} value={formatForDisplay(row.payoutCents)} strong big color={ACCENT} />
          {paidCents ? <Row label={t('vendors.colPaid')} value={`- ${formatForDisplay(paidCents)}`} color={MUTED} /> : null}
          <div className={`ui-r-md ui-row ui-spread ${s.rowColBalance} ${(balance > 0) ? s.rowColBalanceOn : s.rowColBalanceOff}`}>
            <span className="ui-fs-sm ui-fw-heavy" style={{ color: INK }}>{t('vendors.colBalance')}</span>
            <span className={`ui-fs-xl ui-fw-heavy ${s.text} ${(balance > 0) ? s.textOn3 : s.textOff3}`}>{formatForDisplay(balance)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className={s.boxStatementThanks} style={{ color: MUTED }}>
          <div className="ui-fs-sm ui-fw-bold" style={{ color: INK }}>{t('vendors.statementThanks')}</div>
          {branding.footer ? <div className={`ui-fs-xs ${s.box7}`}>{branding.footer}</div> : null}
          <div className={`ui-fs-xs ${s.box12}`}>{shopName} · {generated}</div>
        </div>
      </div>
    </div>
  );
}
