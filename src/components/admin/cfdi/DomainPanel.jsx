import { useState } from 'react';
import { Icon } from '@iconify/react';
import { projectRef } from './cfdiShared';

// Custom portal domain plus the DNS records to point it here.
export default function DomainPanel({ domain, t }) {
  const { customDomain, setCustomDomain, linkedDomain, domainStatus, isAddingDomain, isRemovingDomain, handleAddDomain, handleRemoveDomain } = domain;
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const ref = projectRef();
  return (
    <div className="ui-border ui-r-md" style={{ background: 'var(--bg-surface)', padding: '24px', marginBottom: '24px' }}>
      <h3 className="ui-row ui-gap-3 ui-text-main ui-fs-lg" style={{ margin: '0 0 10px 0' }}>
        <Icon icon="lucide:globe" style={{ color: 'var(--brand-color)' }} />
        {t('cfdiTab.domainTitle')}
      </h3>
      <p className="ui-text-muted" style={{ margin: '0 0 16px 0' }}>
        {t('cfdiTab.domainDesc')}
      </p>
      <div className="ui-row ui-gap-4">
        <input
          type="text"
          placeholder={t('cfdiTab.domainPlaceholder')}
          value={customDomain}
          onChange={e => setCustomDomain(e.target.value)}
          readOnly={!!linkedDomain}
          className="ui-r-sm ui-border ui-flex-1 ui-text-main" style={{ padding: '10px 14px', background: 'var(--bg-main)', opacity: linkedDomain ? 0.7 : 1 }}
        />
        {linkedDomain ? (
          <button
            type="button"
            onClick={handleRemoveDomain}
            disabled={isRemovingDomain}
            className="ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable" style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '10px 20px', opacity: isRemovingDomain ? 0.5 : 1 }}
          >
            {isRemovingDomain ? <Icon icon="lucide:loader" style={{ animation: 'spin 1s linear infinite' }} /> : <Icon icon="lucide:trash" />}
            {t('cfdiTab.unlink')}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleAddDomain}
            disabled={isAddingDomain || !customDomain}
            className="ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable" style={{ background: 'var(--brand-color)', color: 'white', border: 'none', padding: '10px 20px', opacity: (isAddingDomain || !customDomain) ? 0.5 : 1 }}
          >
            {isAddingDomain ? <Icon icon="lucide:loader" style={{ animation: 'spin 1s linear infinite' }} /> : <Icon icon="lucide:plus" />}
            {t('cfdiTab.link')}
          </button>
        )}
      </div>
      {domainStatus && (
        <p className="ui-fs-sm" style={{ marginTop: '12px', color: domainStatus.success ? '#27ae60' : '#e74c3c' }}>
          {domainStatus.message}
        </p>
      )}

      <button 
         type="button" 
         onClick={() => setIsHelpOpen(!isHelpOpen)}
         className="ui-row ui-gap-2 ui-text-muted ui-fs-sm ui-clickable" style={{ background: 'none', border: 'none', padding: 0, marginTop: 16 }}
      >
        <Icon icon={isHelpOpen ? "lucide:chevron-up" : "lucide:chevron-down"} />
        {isHelpOpen ? t('cfdiTab.hideDns') : t('cfdiTab.showDns')}
      </button>

      {isHelpOpen && (
        <div className="ui-r-md ui-border" style={{ marginTop: 12, padding: 16, background: 'var(--bg-main)' }}>
          <p className="ui-text-main ui-fs-sm ui-fw-bold" style={{ margin: '0 0 8px' }}>{t('cfdiTab.dnsTitle')}</p>
          <p className="ui-text-muted ui-fs-sm" style={{ margin: '0 0 12px' }}>
            {t('cfdiTab.dnsDesc')}
          </p>

          <div style={{ marginBottom: 16 }}>
            <strong className="ui-text-main ui-fs-sm" style={{ display: 'block', marginBottom: 6 }}>{t('cfdiTab.dnsOptionA')}</strong>
            <div className="ui-r-sm ui-border ui-fs-sm" style={{ display: 'grid', gridTemplateColumns: 'auto auto 1fr', gap: '6px 12px', alignItems: 'center', background: 'var(--bg-surface)', padding: 8 }}>
              <strong className="ui-text-muted">{t('cfdiTab.dnsType')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsName')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsValue')}</strong>
              
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>CNAME</code>
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>facturacion</code>
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>cname.vercel-dns.com.</code>

              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>TXT</code>
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>_tinypos.facturacion</code>
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>tinypos-ref={ref}</code>
            </div>
          </div>

          <div>
            <strong className="ui-text-main ui-fs-sm" style={{ display: 'block', marginBottom: 6 }}>{t('cfdiTab.dnsOptionB')}</strong>
            <div className="ui-r-sm ui-border ui-fs-sm" style={{ display: 'grid', gridTemplateColumns: 'auto auto 1fr', gap: '6px 12px', alignItems: 'center', background: 'var(--bg-surface)', padding: 8 }}>
              <strong className="ui-text-muted">{t('cfdiTab.dnsType')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsName')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsValue')}</strong>
              
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>A</code>
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>@</code>
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>76.76.21.21</code>

              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>TXT</code>
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>_tinypos</code>
              <code className="ui-r-xxs" style={{ background: 'var(--bg-main)', padding: '2px 6px', fontFamily: 'monospace' }}>tinypos-ref={ref}</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
