import { useState } from 'react';
import { Icon } from '@iconify/react';
import InfoTip from '../../shared/InfoTip';
import { fmtCents } from './cfdiShared';
import css from './GlobalPeriodsPanel.module.css';

// Reconciliation breakdown for a period summary object.
function PeriodSummary({ s, frozen = false, t }) {
  if (!s) return null;
  const rows = [
    { label: t('cfdiTab.sumTickets').replace('{n}', s.ticketCount), value: fmtCents(s.grossCents) },
    ...(s.refundCents ? [{ label: t('cfdiTab.sumRefunds'), value: `- ${fmtCents(s.refundCents)}` }] : []),
    { label: t('cfdiTab.sumNet'), value: fmtCents(s.netCents), strong: true },
    { label: t('cfdiTab.sumInvoiced').replace('{n}', s.invoicedCount), value: `- ${fmtCents(s.invoicedCents)}` },
    ...(s.pendingCount > 0 ? [{ label: t('cfdiTab.sumPending').replace('{n}', s.pendingCount), value: '⚠' }] : []),
  ];
  return (
    <div className={`ui-border ui-r-sm ${css.box}`}>
      {rows.map((r, i) => (
        <div key={i} className={`ui-flex ui-spread ui-gap-4 ui-text-main ui-fs-sm ${css.row} ${(r.strong) ? css.rowOn : css.rowOff}`}>
          <span className={`${(r.strong) ? css.textOn : css.textOff}`}>{r.label}</span>
          <span>{r.value}</span>
        </div>
      ))}
      <div className={`ui-sep-t ui-flex ui-spread ui-gap-4 ${css.row2}`}>
        <span className="ui-row ui-gap-2 ui-text-main ui-fw-bold">
          <Icon icon="lucide:receipt-text" className={css.Icon} />
          {t('cfdiTab.globalCount').replace('{n}', s.globalCount)}
        </span>
        <span className="ui-text-main ui-fs-lg ui-fw-heavy">{fmtCents(s.globalCents)}</span>
      </div>
      <p className={`ui-text-muted ui-fs-xs ${css.text}`}>
        {frozen
          ? t('cfdiTab.frozenHint')
          : t('cfdiTab.previewHint')}
      </p>
    </div>
  );
}

// Factura Global: preview a month, close it (freezing its totals), or reopen a closed one.
export default function GlobalPeriodsPanel({ periods, businessName, dateLocale, t }) {
  const { globalPeriods, newPeriod, setNewPeriod, isSavingPeriod, periodPreview, isLoadingPreview, handleCloseGlobalPeriod, handleReopenGlobalPeriod } = periods;
  const [expandedPeriod, setExpandedPeriod] = useState(null); // which closed row is expanded
  return (
    <div className={`ui-border ui-r-md ${css.boxGlobalTitle}`}>
      <h3 className={`ui-row ui-gap-3 ui-text-main ui-fs-lg ${css.globalTitle}`}>
        <Icon icon="lucide:calendar-check" className={css.Icon} />
        {t('cfdiTab.globalTitle')}
        <InfoTip text={businessName ? t('cfdiTab.globalInfoBusiness').replace('{name}', businessName) : t('cfdiTab.globalInfo')} section="cfdi" />
      </h3>
      <p className={`ui-text-muted ${css.globalDesc}`}>
        {t('cfdiTab.globalDesc')}
      </p>
      <div className={`ui-row ui-gap-4 ${(globalPeriods.length) ? css.box2 : css.rowClosePeriodOff}`}>
        <input
          type="month"
          value={newPeriod}
          onChange={e => setNewPeriod(e.target.value)}
          className={`ui-r-sm ui-border ui-flex-1 ui-text-main ${css.row3}`}
        />
        <button
          type="button"
          onClick={handleCloseGlobalPeriod}
          disabled={isSavingPeriod || !newPeriod}
          className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ${css.closePeriod} ${(isSavingPeriod || !newPeriod) ? css.closePeriodOn : css.closePeriodOff}`}
        >
          <Icon icon="lucide:lock" />
          {t('cfdiTab.closePeriod')}
        </button>
      </div>

      {newPeriod && (
        isLoadingPreview
          ? <p className={`ui-text-muted ui-fs-sm ${css.text2}`}>{t('cfdiTab.calculating').replace('{period}', newPeriod)}</p>
          : periodPreview
            ? <div className={css.box2}>{<PeriodSummary s={periodPreview} t={t} />}</div>
            : null
      )}

      {globalPeriods.length > 0 && (
        <div className="ui-stack ui-gap-3">
          {globalPeriods.map(p => {
            const isExpanded = expandedPeriod === p.period;
            return (
            <div key={p.period} className={`ui-border ui-r-sm ${css.boxSummary}`}>
              <div className="ui-row ui-spread ui-gap-4">
                <span className="ui-row ui-wrap ui-gap-3 ui-text-main ui-fw-bold">
                  <Icon icon="lucide:lock" className={css.Icon2} /> {p.period}
                  {p.summary && <span className="ui-text-muted ui-fs-sm ui-fw-regular">· Global {fmtCents(p.summary.globalCents)}</span>}
                  {p.closed_at && <span className="ui-text-muted ui-fs-sm ui-fw-regular">· {t('cfdiTab.closedOn').replace('{date}', new Date(p.closed_at).toLocaleDateString(dateLocale))}</span>}
                </span>
                <div className="ui-flex ui-gap-3 ui-shrink-0">
                  {p.summary && (
                    <button
                      type="button"
                      onClick={() => setExpandedPeriod(isExpanded ? null : p.period)}
                      className={`ui-border ui-r-sm ui-row ui-gap-2 ui-text-main ui-fs-sm ui-clickable ${css.summary}`}
                    >
                      <Icon icon={isExpanded ? 'lucide:chevron-up' : 'lucide:chevron-down'} /> {t('cfdiTab.summary')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleReopenGlobalPeriod(p.period)}
                    disabled={isSavingPeriod}
                    className={`ui-border ui-r-sm ui-row ui-gap-2 ui-text-main ui-fs-sm ui-clickable ${css.summary}`}
                  >
                    <Icon icon="lucide:unlock" /> {t('cfdiTab.reopen')}
                  </button>
                </div>
              </div>
              {isExpanded && <PeriodSummary s={p.summary} frozen t={t} />}
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
