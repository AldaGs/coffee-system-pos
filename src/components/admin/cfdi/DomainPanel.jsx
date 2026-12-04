import { useState } from 'react';
import { Icon } from '@iconify/react';
import { projectRef } from './cfdiShared';
import css from './DomainPanel.module.css';

// Custom portal domain plus the DNS records to point it here.
export default function DomainPanel({ domain, t }) {
  const { customDomain, setCustomDomain, linkedDomain, domainStatus, isAddingDomain, isRemovingDomain, handleAddDomain, handleRemoveDomain } = domain;
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const ref = projectRef();
  return (
    <div className={`ui-border ui-r-md ${css.boxDomainTitle}`}>
      <h3 className={`ui-row ui-gap-3 ui-text-main ui-fs-lg ${css.domainTitle}`}>
        <Icon icon="lucide:globe" className={css.Icon} />
        {t('cfdiTab.domainTitle')}
      </h3>
      <p className={`ui-text-muted ${css.domainDesc}`}>
        {t('cfdiTab.domainDesc')}
      </p>
      <div className="ui-row ui-gap-4">
        <input
          type="text"
          placeholder={t('cfdiTab.domainPlaceholder')}
          value={customDomain}
          onChange={e => setCustomDomain(e.target.value)}
          readOnly={!!linkedDomain}
          className={`ui-r-sm ui-border ui-flex-1 ui-text-main ${css.rowDomainPlaceholder} ${(linkedDomain) ? css.rowDomainPlaceholderOn : css.rowDomainPlaceholderOff}`}
        />
        {linkedDomain ? (
          <button
            type="button"
            onClick={handleRemoveDomain}
            disabled={isRemovingDomain}
            className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.unlink} ${(isRemovingDomain) ? css.unlinkOn : css.rowDomainPlaceholderOff}`}
          >
            {isRemovingDomain ? <Icon icon="lucide:loader" className={css.Icon2} /> : <Icon icon="lucide:trash" />}
            {t('cfdiTab.unlink')}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleAddDomain}
            disabled={isAddingDomain || !customDomain}
            className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.link} ${(isAddingDomain || !customDomain) ? css.unlinkOn : css.rowDomainPlaceholderOff}`}
          >
            {isAddingDomain ? <Icon icon="lucide:loader" className={css.Icon2} /> : <Icon icon="lucide:plus" />}
            {t('cfdiTab.link')}
          </button>
        )}
      </div>
      {domainStatus && (
        <p className={`ui-fs-sm ${css.text} ${(domainStatus.success) ? css.textOn : css.textOff}`}>
          {domainStatus.message}
        </p>
      )}

      <button 
         type="button" 
         onClick={() => setIsHelpOpen(!isHelpOpen)}
         className={`ui-row ui-gap-2 ui-text-muted ui-fs-sm ui-clickable ${css.row}`}
      >
        <Icon icon={isHelpOpen ? "lucide:chevron-up" : "lucide:chevron-down"} />
        {isHelpOpen ? t('cfdiTab.hideDns') : t('cfdiTab.showDns')}
      </button>

      {isHelpOpen && (
        <div className={`ui-r-md ui-border ${css.boxDnsTitle}`}>
          <p className={`ui-text-main ui-fs-sm ui-fw-bold ${css.dnsTitle}`}>{t('cfdiTab.dnsTitle')}</p>
          <p className={`ui-text-muted ui-fs-sm ${css.dnsDesc}`}>
            {t('cfdiTab.dnsDesc')}
          </p>

          <div className={css.boxDnsOptionA}>
            <strong className={`ui-text-main ui-fs-sm ${css.dnsOptionA}`}>{t('cfdiTab.dnsOptionA')}</strong>
            <div className={`ui-r-sm ui-border ui-fs-sm ${css.boxDnsType}`}>
              <strong className="ui-text-muted">{t('cfdiTab.dnsType')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsName')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsValue')}</strong>
              
              <code className={`ui-r-xxs ${css.code}`}>CNAME</code>
              <code className={`ui-r-xxs ${css.code}`}>facturacion</code>
              <code className={`ui-r-xxs ${css.code}`}>cname.vercel-dns.com.</code>

              <code className={`ui-r-xxs ${css.code}`}>TXT</code>
              <code className={`ui-r-xxs ${css.code}`}>_tinypos.facturacion</code>
              <code className={`ui-r-xxs ${css.code}`}>tinypos-ref={ref}</code>
            </div>
          </div>

          <div>
            <strong className={`ui-text-main ui-fs-sm ${css.dnsOptionA}`}>{t('cfdiTab.dnsOptionB')}</strong>
            <div className={`ui-r-sm ui-border ui-fs-sm ${css.boxDnsType}`}>
              <strong className="ui-text-muted">{t('cfdiTab.dnsType')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsName')}</strong>
              <strong className="ui-text-muted">{t('cfdiTab.dnsValue')}</strong>
              
              <code className={`ui-r-xxs ${css.code}`}>A</code>
              <code className={`ui-r-xxs ${css.code}`}>@</code>
              <code className={`ui-r-xxs ${css.code}`}>76.76.21.21</code>

              <code className={`ui-r-xxs ${css.code}`}>TXT</code>
              <code className={`ui-r-xxs ${css.code}`}>_tinypos</code>
              <code className={`ui-r-xxs ${css.code}`}>tinypos-ref={ref}</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
