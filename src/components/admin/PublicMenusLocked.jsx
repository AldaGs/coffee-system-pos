import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { beginCloudUpgrade } from '../../utils/appMode';
import css from './PublicMenusLocked.module.css';

// Public Menus needs a Supabase project to serve /menu, so a local install
// can't use it. Show the tab anyway, locked, with the same upgrade entry point
// as General Settings: this is the moment the owner actually wants the cloud.
export default function PublicMenusLocked() {
  const { t } = useTranslation();
  return (
    <div className="admin-section fade-in">
      <div className={`admin-section-header ${css.boxPublicMenus}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.publicMenus}`}>{t('admin.publicMenus')}</h1>
      </div>
      <div className={`ui-r-xl ${css.boxTitle}`}>
        <h3 className={`ui-row ui-gap-3 ui-text-main ${css.title}`}>
          <Icon icon="lucide:lock" className={css.Icon} />
          {t('publicMenusLocked.title')}
        </h3>
        <p className={`ui-text-muted ${css.body}`}>
          {t('publicMenusLocked.body')}
        </p>
        <button
          onClick={beginCloudUpgrade}
          className={`ui-r-md ui-center ui-gap-3 ui-fw-heavy ui-clickable ${css.cta}`}
        >
          <Icon icon="lucide:globe" />
          {t('publicMenusLocked.cta')}
        </button>
      </div>
    </div>
  );
}
