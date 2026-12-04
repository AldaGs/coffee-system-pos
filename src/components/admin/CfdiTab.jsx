import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import InfoTip from '../shared/InfoTip';
import { cachedBusinessName } from './cfdi/cfdiShared';
import { useCfdiRequests } from './cfdi/useCfdiRequests';
import { useCfdiEmail } from './cfdi/useCfdiEmail';
import { useCustomDomain } from './cfdi/useCustomDomain';
import { useGlobalPeriods } from './cfdi/useGlobalPeriods';
import GlobalPeriodsPanel from './cfdi/GlobalPeriodsPanel';
import EmailPanel from './cfdi/EmailPanel';
import DomainPanel from './cfdi/DomainPanel';
import RequestCard from './cfdi/RequestCard';
import { ReopenModal, FolioModal } from './cfdi/CfdiModals';
import css from './CfdiTab.module.css';

function CfdiTab({ showAlert, showConfirm }) {
  const { t, lang } = useTranslation();
  const dateLocale = lang === 'en' ? 'en-US' : 'es-MX';
  const [showGlobalConfig, setShowGlobalConfig] = useState(false);
  const [showEmailConfig, setShowEmailConfig] = useState(false);
  const [showDomainConfig, setShowDomainConfig] = useState(false);

  const requestsApi = useCfdiRequests({ showAlert, showConfirm, t });
  const { loading, requests, filteredRequests, filter, setFilter, fetchRequests, reopenModal, folioModal } = requestsApi;
  const email = useCfdiEmail({ showAlert, t, onResent: fetchRequests });
  const { emailStatus } = email;
  const domain = useCustomDomain('cfdi', t);
  const periods = useGlobalPeriods({ open: showGlobalConfig, showAlert, showConfirm, t });

  return (
    <div className="admin-tab">
      <div className={`tab-header ui-row ui-spread ui-wrap ui-gap-4 ${css.rowCfdi}`}>
        <div>
          <h2 className={`ui-row ui-gap-4 ui-text-main ui-fs-2xl ${css.cfdi}`}>
            <Icon icon="lucide:file-text" className={css.Icon} />
            {t('admin.cfdi')}
          <InfoTip text={t('pageInfo.cfdi')} section="cfdi" />
          </h2>
          <p className={`ui-text-muted ${css.subtitle}`}>{t('cfdiTab.subtitle')}</p>
        </div>
        <div className={`ui-flex ui-wrap ui-gap-4 ${css.rowBtnGlobal}`}>
          <button onClick={() => setShowGlobalConfig(!showGlobalConfig)} className={`ui-border ui-r-sm ui-center ui-gap-3 ui-text-main ui-clickable ${css.btnGlobal}`}>
            <Icon icon="lucide:calendar-check" />
            {t('cfdiTab.btnGlobal')}
          </button>
          {emailStatus && (
            <button onClick={() => setShowEmailConfig(!showEmailConfig)} className={`ui-border ui-r-sm ui-center ui-gap-3 ui-text-main ui-clickable ${css.btnGlobal}`}>
              <Icon icon="lucide:mail" />
              {t('cfdiTab.btnEmail')}
            </button>
          )}
          <button onClick={() => setShowDomainConfig(!showDomainConfig)} className={`ui-border ui-r-sm ui-center ui-gap-3 ui-text-main ui-clickable ${css.btnGlobal}`}>
            <Icon icon="lucide:globe" />
            {t('cfdiTab.btnDomain')}
          </button>
          <button onClick={fetchRequests} disabled={loading} className={`ui-border ui-r-sm ui-center ui-gap-3 ui-shrink-0 ui-text-main ui-clickable ${css.center}`}>
            <Icon icon="lucide:refresh-cw" className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {showGlobalConfig && <GlobalPeriodsPanel periods={periods} businessName={cachedBusinessName()} dateLocale={dateLocale} t={t} />}
      {showEmailConfig && emailStatus && <EmailPanel email={email} t={t} />}
      {showDomainConfig && <DomainPanel domain={domain} t={t} />}

      <div className={`ui-flex ui-gap-4 ${css.rowTabPending}`}>
        <button 
          onClick={() => setFilter('pending')}
          className={`ui-r-sm ui-fw-bold ui-clickable ${css.tabPending} ${(filter === 'pending') ? css.tabPendingOn : css.tabPendingOff}`}
        >
          {t('cfdiTab.tabPending')}
        </button>
        <button 
          onClick={() => setFilter('issued')}
          className={`ui-r-sm ui-fw-bold ui-clickable ${css.tabPending} ${(filter === 'issued') ? css.tabPendingOn : css.tabPendingOff}`}
        >
          {t('cfdiTab.tabIssued')}
        </button>
      </div>

      {loading && requests.length === 0 ? (
        <div className={`ui-text-muted ${css.loading}`}>{t('cfdiTab.loading')}</div>
      ) : filteredRequests.length === 0 ? (
        <div className={`ui-r-md ui-text-muted ${css.boxEmpty}`}>
          <Icon icon="lucide:inbox" className={css.Icon2} />
          <p>{t('cfdiTab.empty')}</p>
        </div>
      ) : (
        <div className="ui-stack ui-gap-5">
          {filteredRequests.map(req => (
            <RequestCard key={`${req.sourceTable}-${req.id}`} req={req} requests={requestsApi} email={email} dateLocale={dateLocale} t={t} />
          ))}
        </div>
      )}

      {reopenModal && <ReopenModal requests={requestsApi} t={t} />}
      {folioModal.isOpen && <FolioModal requests={requestsApi} showAlert={showAlert} t={t} />}
    </div>
  );
}

export default CfdiTab;
