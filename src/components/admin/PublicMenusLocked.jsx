import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { beginCloudUpgrade } from '../../utils/appMode';

// Public Menus needs a Supabase project to serve /menu, so a local install
// can't use it. Show the tab anyway, locked, with the same upgrade entry point
// as General Settings: this is the moment the owner actually wants the cloud.
export default function PublicMenusLocked() {
  const { t } = useTranslation();
  return (
    <div className="admin-section fade-in">
      <div className="admin-section-header" style={{ marginBottom: '32px' }}>
        <h1 className="ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: 0 }}>{t('admin.publicMenus')}</h1>
      </div>
      <div className="ui-r-xl" style={{ maxWidth: '560px', border: '1px solid rgba(52, 152, 219, 0.25)', padding: '28px', backgroundColor: 'rgba(52, 152, 219, 0.06)' }}>
        <h3 className="ui-row ui-gap-3 ui-text-main" style={{ marginTop: 0 }}>
          <Icon icon="lucide:lock" style={{ color: '#3498db' }} />
          {t('publicMenusLocked.title')}
        </h3>
        <p className="ui-text-muted" style={{ lineHeight: '1.5', marginBottom: '20px' }}>
          {t('publicMenusLocked.body')}
        </p>
        <button
          onClick={beginCloudUpgrade}
          className="ui-r-md ui-center ui-gap-3 ui-fw-heavy ui-clickable" style={{ width: '100%', padding: '14px', background: '#099b46', color: 'white', border: 'none' }}
        >
          <Icon icon="lucide:globe" />
          {t('publicMenusLocked.cta')}
        </button>
      </div>
    </div>
  );
}
