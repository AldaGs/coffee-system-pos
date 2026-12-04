import { Icon } from '@iconify/react';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './AdminLogin.module.css';


export default function AdminLogin({ loginForm, setLoginForm, onSubmit, onBack }) {
  const { t } = useTranslation();
  return (
    <div className={`ui-center ${css.centerLoginTitle}`}>
      <div className={`fade-in ui-r-2xl ui-border ${css.boxLoginTitle2}`}>
        <div className={css.boxLoginTitle}>
          <div className={`ui-r-xl ui-center ${css.center}`}>
            <Icon icon="lucide:shield-lock" className={css.Icon} />
          </div>
          <h2 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.loginTitle}`}>{t('admin.loginTitle')}</h2>
          <p className={`ui-text-muted ${css.loginSubtitle}`}>{t('admin.loginSubtitle') || 'Access the administrative dashboard'}</p>
        </div>

        <form onSubmit={onSubmit} className="ui-stack ui-gap-7">
          <div className="ui-stack ui-gap-3">
            <label className={css.label}><Icon icon="lucide:mail" />{t('admin.email')}</label>
            <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} className={css.field} required />
          </div>
          <div className="ui-stack ui-gap-3">
            <label className={css.label}><Icon icon="lucide:key-round" />{t('admin.password')}</label>
            <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} className={css.field} required />
          </div>
          <button type="submit" className={`ui-r-xl ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${css.accessBtn}`}>
            <Icon icon="lucide:log-in" />
            {t('admin.accessBtn')}
          </button>
          <button type="button" onClick={onBack} className={`ui-center ui-gap-3 ui-text-muted ui-fs-md ui-fw-bold ui-clickable ${css.backToRegister}`}>
            <Icon icon="lucide:arrow-left" />
            {t('admin.backToRegister') || 'Back to Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
