import { useState } from 'react';
import { Icon } from '@iconify/react';
import { projectRef } from './cfdiShared';
import s from './DomainPanel.module.css';

// Custom portal domain plus the DNS records to point it here.
export default function DomainPanel({ domain, t }) {
  const { customDomain, setCustomDomain, linkedDomain, domainStatus, isAddingDomain, isRemovingDomain, handleAddDomain, handleRemoveDomain } = domain;
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const ref = projectRef();
  return (
    <div className={`ui-border ui-r-md ${s.boxDomainTitle}`}>
      <h3 className={`ui-row ui-gap-3 ui-text-main ui-fs-lg ${s.domainTitle}`}>
        <Icon icon="lucide:globe" className={s.Icon} />
        {t('cfdiTab.domainTitle')}
      </h3>
      <p className={`ui-text-muted ${s.domainDesc}`}>
        {t('cfdiTab.domainDesc')}
      </p>
      <div className="ui-row ui-gap-4">
        <input
          type="text"
          placeholder={t('cfdiTab.domainPlaceholder')}
          value={customDomain}
          onChange={e => setCustomDomain(e.target.value)}
          readOnly={!!linkedDomain}
          className={`ui-r-sm ui-border ui-flex-1 ui-text-main ${s.rowDomainPlaceholder} ${(linkedDomain) ? s.rowDomainPlaceholderOn : s.rowDomainPlaceholderOff}`}
        />
        {linkedDomain ? (
          <button
            type="button"
            onClick={handleRemoveDomain}
            disabled={isRemovingDomain}
            className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${s.unlink} ${(isRemovingDomain) ? s.unlinkOn : s.rowDomainPlaceholderOff}`}
          >
            {isRemovingDomain ? <Icon icon="lucide:loader" className={s.Icon2} /> : <Icon icon="lucide:trash" />}
            {t('cfdiTab.unlink')}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleAddDomain}
            disabled={isAddingDomain || !customDomain}
            className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${s.link} ${(isAddingDomain || !customDomain) ? s.unlinkOn : s.rowDomainPlaceholderOff}`}
          >
            {isAddingDomain ? <Icon icon="lucide:loader" className={s.Icon2} /> : <Icon icon="lucide:plus" />}
            {t('cfdiTab.link')}
          </button>
        )}
      </div>
      {domainStatus && (
        <p className={`ui-fs-sm ${s.text} ${(domainStatus.success) ? s.textOn : s.textOff}`}>
          {domainStatus.message}
        </p>
      )}

      <button 
         type="button" 
         onClick={() => setIsHelpOpen(!isHelpOpen)}
         className={`ui-row ui-gap-2 ui-text-muted ui-fs-sm ui-clickable ${s.row}`}
      >
        <Icon icon={isHelpOpen ? "lucide:chevron-up" : "lucide:chevron-down"} />
        {isHelpOpen ? t('cfdiTab.hideDns') : t('cfdiTab.showDns')}
      </button>

      {isHelpOpen && (
        <div className={`ui-r-md ui-border ${s.boxDnsTitle}`}>
          <p className={`ui-text-main ui-fs-sm ui-fw-bold ${s.dnsTitle}`}>{t('cfdiTab.dnsTitle')}</p>
          <p className={`ui-text-muted ui-fs-sm ${s.dnsDesc}`}>
            {t('cfdiTab.dnsDesc')}
          </p>

          <div className={s.boxDnsOptionA}>
            <strong className={`ui-text-main ui-fs-sm ${s.dnsOptionA}`}>{t('cfdiTab.dnsOptionA')}</strong>
            <div className={`ui-r-sm ui-border ui-fs-sm ${s.boxDnsType}`}>
              <strong className="ui-text-muted">{t('cfdiTab.dnsType')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsName')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsValue')}</strong>
              
              <code className={`ui-r-xxs ${s.code}`}>CNAME</code>
              <code className={`ui-r-xxs ${s.code}`}>facturacion</code>
              <code className={`ui-r-xxs ${s.code}`}>cname.vercel-dns.com.</code>

              <code className={`ui-r-xxs ${s.code}`}>TXT</code>
              <code className={`ui-r-xxs ${s.code}`}>_tinypos.facturacion</code>
              <code className={`ui-r-xxs ${s.code}`}>tinypos-ref={ref}</code>
            </div>
          </div>

          <div>
            <strong className={`ui-text-main ui-fs-sm ${s.dnsOptionA}`}>{t('cfdiTab.dnsOptionB')}</strong>
            <div className={`ui-r-sm ui-border ui-fs-sm ${s.boxDnsType}`}>
              <strong className="ui-text-muted">{t('cfdiTab.dnsType')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsName')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsValue')}</strong>
              
              <code className={`ui-r-xxs ${s.code}`}>A</code>
              <code className={`ui-r-xxs ${s.code}`}>@</code>
              <code className={`ui-r-xxs ${s.code}`}>76.76.21.21</code>

              <code className={`ui-r-xxs ${s.code}`}>TXT</code>
              <code className={`ui-r-xxs ${s.code}`}>_tinypos</code>
              <code className={`ui-r-xxs ${s.code}`}>tinypos-ref={ref}</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
