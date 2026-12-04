import { Icon } from '@iconify/react';
import css from './EmailPanel.module.css';

// Resend settings, message template, preview and test send for emailed CFDIs.
export default function EmailPanel({ email, t }) {
  const { emailStatus, emailForm, setEmailForm, emailBusy, emailPreview, handleSaveEmail, handlePreviewEmail, handleTestEmail } = email;
  return (
    <div className={`ui-border ui-r-md ui-stack ui-gap-4 ${css.stackEmailTitle}`}>
      <h3 className={`ui-row ui-gap-3 ui-text-main ui-fs-lg ${css.emailTitle}`}>
        <Icon icon="lucide:mail" className={css.Icon} />
        {t('cfdiTab.emailTitle')}
      </h3>
      <p className={`ui-text-muted ${css.emailTitle}`}>
        {t('cfdiTab.emailDescBefore')} <a href="https://resend.com" target="_blank" rel="noreferrer" className="ui-text-brand">Resend</a> {t('cfdiTab.emailDescAfter')}
      </p>
      {emailStatus.configured && <strong className="ui-text-brand">{t('cfdiTab.apiKeySaved')}</strong>}
      <input
        type="password"
        autoComplete="new-password"
        placeholder={emailStatus.configured ? t('cfdiTab.apiKeyNew') : t('cfdiTab.apiKeyPlaceholder')}
        value={emailForm.apiKey}
        onChange={e => setEmailForm(prev => ({ ...prev, apiKey: e.target.value }))}
        className={`ui-r-sm ui-border ui-text-main ${css.input}`}
      />
      <input
        type="text"
        placeholder={t('cfdiTab.fromPlaceholder')}
        value={emailForm.from}
        onChange={e => setEmailForm(prev => ({ ...prev, from: e.target.value }))}
        className={`ui-r-sm ui-border ui-text-main ${css.input}`}
      />
      <input
        type="email"
        placeholder={t('cfdiTab.replyToPlaceholder')}
        value={emailForm.replyTo}
        onChange={e => setEmailForm(prev => ({ ...prev, replyTo: e.target.value }))}
        className={`ui-r-sm ui-border ui-text-main ${css.input}`}
      />
      <input
        type="email"
        multiple
        placeholder={t('cfdiTab.bccPlaceholder')}
        value={emailForm.bcc}
        onChange={e => setEmailForm(prev => ({ ...prev, bcc: e.target.value }))}
        className={`ui-r-sm ui-border ui-text-main ${css.input}`}
      />
      <strong className={`ui-text-main ${css.messageTitle}`}>{t('cfdiTab.messageTitle')}</strong>
      <small className="ui-text-muted">
        {t('cfdiTab.use')} {['{cliente}', '{negocio}', '{folio}', '{rfc}', '{ticket}'].map((p, i) => (
          <span key={p}>{i > 0 && ', '}<code className={`ui-r-xxs ${css.code}`}>{p}</code></span>
        ))}. {t('cfdiTab.messageHint')}
      </small>
      <textarea
        value={emailForm.message}
        onChange={e => setEmailForm(prev => ({ ...prev, message: e.target.value }))}
        placeholder={t('cfdiTab.messagePlaceholder')}
        maxLength={2000}
        rows={4}
        className={`ui-r-sm ui-border ui-text-main ${css.textareaMessagePlaceholder}`}
      />
      <textarea
        value={emailForm.footer}
        onChange={e => setEmailForm(prev => ({ ...prev, footer: e.target.value }))}
        placeholder={t('cfdiTab.footerPlaceholder')}
        maxLength={500}
        rows={2}
        className={`ui-r-sm ui-border ui-text-main ${css.textareaMessagePlaceholder}`}
      />
      {emailPreview && (
        <iframe
          title={t('cfdiTab.emailPreviewTitle')}
          sandbox=""
          // Links would navigate the iframe itself, wiping the preview.
          srcDoc={`<style>a{pointer-events:none}</style>${emailPreview}`}
          className={`ui-border ui-r-sm ${css.iframeEmailPreviewTitle}`}
        />
      )}
      <label className="ui-row ui-gap-4 ui-text-main ui-clickable">
        <input type="checkbox" className="switch" checked={emailForm.enabled} onChange={e => setEmailForm(prev => ({ ...prev, enabled: e.target.checked }))} />
        <span>{t('cfdiTab.autoSend')}</span>
      </label>
      <div className="ui-flex ui-wrap ui-gap-4">
        <button
          type="button"
          onClick={handleSaveEmail}
          disabled={!!emailBusy || !emailForm.from.trim() || (!emailStatus.configured && !emailForm.apiKey.trim())}
          className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.save} ${(emailBusy) ? css.saveOn : css.saveOff}`}
        >
          <Icon icon="lucide:save" /> {t('common.save')}
        </button>
        {emailStatus.configured && (
          <button
            type="button"
            onClick={handlePreviewEmail}
            disabled={!!emailBusy}
            className={`ui-border ui-r-sm ui-row ui-gap-3 ui-text-main ui-clickable ${css.preview}`}
          >
            <Icon icon={emailBusy === 'preview' ? 'lucide:loader' : 'lucide:eye'} className={emailBusy === 'preview' ? 'spin' : ''} /> {t('cfdiTab.preview')}
          </button>
        )}
        {emailStatus.configured && (
          <button
            type="button"
            onClick={handleTestEmail}
            disabled={!!emailBusy}
            className={`ui-border ui-r-sm ui-row ui-gap-3 ui-text-main ui-clickable ${css.preview}`}
          >
            <Icon icon={emailBusy === 'test' ? 'lucide:loader' : 'lucide:send'} className={emailBusy === 'test' ? 'spin' : ''} /> {t('cfdiTab.sendTest')}
          </button>
        )}
      </div>
    </div>
  );
}
