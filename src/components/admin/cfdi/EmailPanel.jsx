import { Icon } from '@iconify/react';

// Resend settings, message template, preview and test send for emailed CFDIs.
export default function EmailPanel({ email, t }) {
  const { emailStatus, emailForm, setEmailForm, emailBusy, emailPreview, handleSaveEmail, handlePreviewEmail, handleTestEmail } = email;
  return (
    <div className="ui-border ui-r-md ui-stack ui-gap-4" style={{ background: 'var(--bg-surface)', padding: '24px', marginBottom: '24px' }}>
      <h3 className="ui-row ui-gap-3 ui-text-main ui-fs-lg" style={{ margin: 0 }}>
        <Icon icon="lucide:mail" style={{ color: 'var(--brand-color)' }} />
        {t('cfdiTab.emailTitle')}
      </h3>
      <p className="ui-text-muted" style={{ margin: 0 }}>
        {t('cfdiTab.emailDescBefore')} <a href="https://resend.com" target="_blank" rel="noreferrer" className="ui-text-brand">Resend</a> {t('cfdiTab.emailDescAfter')}
      </p>
      {emailStatus.configured && <strong className="ui-text-brand">{t('cfdiTab.apiKeySaved')}</strong>}
      <input
        type="password"
        autoComplete="new-password"
        placeholder={emailStatus.configured ? t('cfdiTab.apiKeyNew') : t('cfdiTab.apiKeyPlaceholder')}
        value={emailForm.apiKey}
        onChange={e => setEmailForm(prev => ({ ...prev, apiKey: e.target.value }))}
        className="ui-r-sm ui-border ui-text-main" style={{ padding: '10px 14px', background: 'var(--bg-main)' }}
      />
      <input
        type="text"
        placeholder={t('cfdiTab.fromPlaceholder')}
        value={emailForm.from}
        onChange={e => setEmailForm(prev => ({ ...prev, from: e.target.value }))}
        className="ui-r-sm ui-border ui-text-main" style={{ padding: '10px 14px', background: 'var(--bg-main)' }}
      />
      <input
        type="email"
        placeholder={t('cfdiTab.replyToPlaceholder')}
        value={emailForm.replyTo}
        onChange={e => setEmailForm(prev => ({ ...prev, replyTo: e.target.value }))}
        className="ui-r-sm ui-border ui-text-main" style={{ padding: '10px 14px', background: 'var(--bg-main)' }}
      />
      <input
        type="email"
        multiple
        placeholder={t('cfdiTab.bccPlaceholder')}
        value={emailForm.bcc}
        onChange={e => setEmailForm(prev => ({ ...prev, bcc: e.target.value }))}
        className="ui-r-sm ui-border ui-text-main" style={{ padding: '10px 14px', background: 'var(--bg-main)' }}
      />
      <strong className="ui-text-main" style={{ marginTop: '4px' }}>{t('cfdiTab.messageTitle')}</strong>
      <small className="ui-text-muted">
        {t('cfdiTab.use')} {['{cliente}', '{negocio}', '{folio}', '{rfc}', '{ticket}'].map((p, i) => (
          <span key={p}>{i > 0 && ', '}<code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '1px 5px' }}>{p}</code></span>
        ))}. {t('cfdiTab.messageHint')}
      </small>
      <textarea
        value={emailForm.message}
        onChange={e => setEmailForm(prev => ({ ...prev, message: e.target.value }))}
        placeholder={t('cfdiTab.messagePlaceholder')}
        maxLength={2000}
        rows={4}
        className="ui-r-sm ui-border ui-text-main" style={{ padding: '10px 14px', background: 'var(--bg-main)', resize: 'vertical', fontFamily: 'inherit' }}
      />
      <textarea
        value={emailForm.footer}
        onChange={e => setEmailForm(prev => ({ ...prev, footer: e.target.value }))}
        placeholder={t('cfdiTab.footerPlaceholder')}
        maxLength={500}
        rows={2}
        className="ui-r-sm ui-border ui-text-main" style={{ padding: '10px 14px', background: 'var(--bg-main)', resize: 'vertical', fontFamily: 'inherit' }}
      />
      {emailPreview && (
        <iframe
          title={t('cfdiTab.emailPreviewTitle')}
          sandbox=""
          // Links would navigate the iframe itself, wiping the preview.
          srcDoc={`<style>a{pointer-events:none}</style>${emailPreview}`}
          className="ui-border ui-r-sm" style={{ width: '100%', height: '360px', background: 'white' }}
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
          className="ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable" style={{ background: 'var(--brand-color)', color: 'white', border: 'none', padding: '10px 20px', opacity: emailBusy ? 0.5 : 1 }}
        >
          <Icon icon="lucide:save" /> {t('common.save')}
        </button>
        {emailStatus.configured && (
          <button
            type="button"
            onClick={handlePreviewEmail}
            disabled={!!emailBusy}
            className="ui-border ui-r-sm ui-row ui-gap-3 ui-text-main ui-clickable" style={{ background: 'transparent', padding: '10px 20px' }}
          >
            <Icon icon={emailBusy === 'preview' ? 'lucide:loader' : 'lucide:eye'} className={emailBusy === 'preview' ? 'spin' : ''} /> {t('cfdiTab.preview')}
          </button>
        )}
        {emailStatus.configured && (
          <button
            type="button"
            onClick={handleTestEmail}
            disabled={!!emailBusy}
            className="ui-border ui-r-sm ui-row ui-gap-3 ui-text-main ui-clickable" style={{ background: 'transparent', padding: '10px 20px' }}
          >
            <Icon icon={emailBusy === 'test' ? 'lucide:loader' : 'lucide:send'} className={emailBusy === 'test' ? 'spin' : ''} /> {t('cfdiTab.sendTest')}
          </button>
        )}
      </div>
    </div>
  );
}
