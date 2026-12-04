import { Icon } from '@iconify/react';
import { REOPEN_FIELDS, fmtCents, reopenFieldLabel } from './cfdiShared';
import css from './RequestCard.module.css';

// Same fields, labels and order as the reopen chips.
const FISCAL_FIELDS = REOPEN_FIELDS;

export default function RequestCard({ req, requests, email, dateLocale, t }) {
  const { isSubmitting, handleCopy, handleShareCFDI, handleCancel, handleDecline, setReopenModal, setFolioModal } = requests;
  const pending = req.cfdi_status === 'requested' || req.cfdi_status === 'reopened';
  const closed = req.cfdi_status === 'canceled' || req.cfdi_status === 'declined';
  const { emailStatus, emailBusy, handleResendEmail } = email;
  return (
    <div key={`${req.sourceTable}-${req.id}`} className={`ui-border ui-r-md ui-stack ui-gap-5 ${css.stackStatusRequested}`}>
      
      {/* Header Info */}
      <div className={`ui-sep-b ui-flex ui-spread ui-wrap ui-gap-4 ${css.rowStatusRequested}`}>
        <div className={css.box}>
          <h3 className={`ui-text-main ui-fs-lg ${css.title}`}>
            {req.order_name || req.name || `Ticket #${req.ticket_id || req.id}`}
          </h3>
          <div className={`ui-flex ui-wrap ui-text-muted ui-fs-sm ${css.row}`}>
            <span className="ui-row ui-gap-2">
              <Icon icon="lucide:calendar" /> {new Date(req.created_at).toLocaleString()}
            </span>
            <span className={`ui-row ui-gap-2 ${(req.isPaid) ? css.rowOn : css.rowOff}`}>
              <Icon icon="lucide:dollar-sign" /> {fmtCents(req.total_amount)} ({req.isPaid ? t('cfdiTab.paid') : t('cfdiTab.unpaid')})
            </span>
          </div>
        </div>
        <div className={`ui-row ui-gap-3 ${css.rowStatusRequested2}`}>
          {req.cfdi_status === 'requested' && <span className={`ui-r-xl ui-fs-sm ui-fw-bold ${css.statusRequested}`}>{t('cfdiTab.statusRequested')}</span>}
          {req.cfdi_status === 'reopened' && <span className={`ui-r-xl ui-fs-sm ui-fw-bold ${css.statusReopened}`}>{t('cfdiTab.statusReopened')}</span>}
          {req.cfdi_status === 'issued' && (
            <span className={`ui-r-xl ui-gap-2 ui-fs-sm ui-fw-bold ${css.text}`}>
              {t('cfdiTab.statusIssued').replace('{folio}', req.cfdi_folio || '')}
              <button onClick={(e) => { e.stopPropagation(); handleCopy(req.cfdi_folio, 'Folio Fiscal'); }} className={`ui-flex ui-clickable ${css.row2}`}>
                <Icon icon="lucide:copy" />
              </button>
            </span>
          )}
          {req.cfdi_status === 'canceled' && <span className={`ui-r-xl ui-fs-sm ui-fw-bold ${css.statusCanceled}`}>{t('cfdiTab.statusCanceled')}</span>}
          {req.cfdi_status === 'declined' && <span className={`ui-r-xl ui-fs-sm ui-fw-bold ${css.statusDeclined}`}>{t('cfdiTab.statusDeclined')}</span>}

          <button onClick={() => handleShareCFDI(req)} title={t('cfdiTab.copyLink')} className={`ui-border ui-r-round ui-flex ui-shrink-0 ui-text-main ui-clickable ${css.rowCopyLink}`}>
            <Icon icon="lucide:link" />
          </button>
        </div>
      </div>

      {/* Fiscal Profile Data */}
      {req.fiscal_profiles && (
        <div className={`ui-gap-4 ${css.box2}`}>
          
        {FISCAL_FIELDS.map(([key, label]) => (
          <div key={key} className={`fiscal-field ${css.box}`}>
            <span className={`ui-text-muted ui-fs-sm ${css.text2}`}>{label}</span>
            <div className="ui-row ui-gap-3">
              <strong className={`ui-text-main ${css.strong}`}>{req.fiscal_profiles[key]}</strong>
              <button onClick={() => handleCopy(req.fiscal_profiles[key], label)} className={`ui-text-brand ui-clickable ${css.btn}`}><Icon icon="lucide:copy" /></button>
            </div>
          </div>
        ))}

        </div>
      )}

      {req.cfdi_status === 'reopened' && req.cfdi_reopen_note && (
        <p className={`ui-flex ui-gap-2 ui-fs-sm ${css.row3}`}>
          <Icon icon="lucide:message-square-warning" className={css.Icon} />
          <span>
            {req.cfdi_reopen_note.fields?.length > 0 && <strong>{t('cfdiTab.review').replace('{fields}', req.cfdi_reopen_note.fields.map(reopenFieldLabel).join(', '))} </strong>}
            {req.cfdi_reopen_note.note}
          </span>
        </p>
      )}

      {/* Actions */}
      <div className={`ui-sep-t ui-flex ui-wrap ui-gap-4 ${css.rowDeclineTitle}`}>
        {pending && (
          <button
            disabled={isSubmitting}
            onClick={() => handleDecline(req)}
            className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.declineTitle}`}
          >
            <Icon icon="lucide:ban" /> {t('cfdiTab.declineTitle')}
          </button>
        )}

        {(pending || closed) && (
          <button
            disabled={isSubmitting}
            onClick={() => setReopenModal({ item: req, fields: [], note: '' })}
            className={`ui-border ui-r-sm ui-text-main ui-fw-bold ui-clickable ${css.btn2}`}
          >
            {closed ? t('cfdiTab.newRequest') : t('cfdiTab.reopenRequest')}
          </button>
        )}

        {pending && (
            <button 
              disabled={isSubmitting || !req.isPaid}
              title={!req.isPaid ? t('cfdiTab.mustBePaid') : ''}
              onClick={() => setFolioModal({ isOpen: true, item: req, folio: '' })} 
              className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ${css.markIssued} ${(req.isPaid) ? css.markIssuedOn : css.markIssuedOff}`}
            >
              <Icon icon="lucide:check" /> {t('cfdiTab.markIssued')}
            </button>
        )}
        
        {req.cfdi_status === 'issued' && req.sourceTable === 'sales' && (
          <button
            disabled={isSubmitting}
            onClick={() => setFolioModal({ isOpen: true, item: req, folio: req.cfdi_folio || '' })}
            className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.row4}`}
          >
            <Icon icon="lucide:paperclip" /> {req.cfdi_zip_path ? t('cfdiTab.replaceZip') : t('cfdiTab.attachZip')}
          </button>
        )}
        {req.cfdi_status === 'issued' && req.sourceTable === 'sales' && emailStatus?.configured && req.fiscal_profiles?.email && (
          <button
            disabled={isSubmitting || !!emailBusy}
            onClick={() => handleResendEmail(req)}
            title={req.cfdi_email_error ? t('cfdiTab.lastFailed').replace('{err}', req.cfdi_email_error) : req.cfdi_emailed_at ? t('cfdiTab.sentOn').replace('{date}', new Date(req.cfdi_emailed_at).toLocaleString(dateLocale)) : t('cfdiTab.notSent')}
            className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.btn2} ${(req.cfdi_email_error) ? css.rowOn2 : css.rowOff2} ${(req.cfdi_email_error) ? css.rowOn3 : css.rowOff3}`}
          >
            <Icon icon={emailBusy === `resend-${req.id}` ? 'lucide:loader' : 'lucide:mail'} className={emailBusy === `resend-${req.id}` ? 'spin' : ''} />
            {req.cfdi_emailed_at || req.cfdi_email_error ? t('cfdiTab.resend') : t('cfdiTab.send')}
          </button>
        )}
        {req.cfdi_status === 'issued' && (
          <button
            disabled={isSubmitting}
            onClick={() => handleCancel(req)}
            className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.cancelTitle}`}
          >
            <Icon icon="lucide:x-circle" /> {t('cfdiTab.cancelTitle')}
          </button>
        )}
      </div>

    </div>
  );
}
