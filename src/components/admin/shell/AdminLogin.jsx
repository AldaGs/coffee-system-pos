import { Icon } from '@iconify/react';
import { useTranslation } from '../../../hooks/useTranslation';
import s from './AdminLogin.module.css';


export default function AdminLogin({ loginForm, setLoginForm, onSubmit, onBack }) {
  const { t } = useTranslation();
  return (
    <div className={`ui-center ${s.centerLoginTitle}`}>
      <div className={`fade-in ui-r-2xl ui-border ${s.boxLoginTitle2}`}>
        <div className={s.boxLoginTitle}>
          <div className={`ui-r-xl ui-center ${s.center}`}>
            <Icon icon="lucide:shield-lock" className={s.Icon} />
          </div>
          <h2 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${s.loginTitle}`}>{t('admin.loginTitle')}</h2>
          <p className={`ui-text-muted ${s.loginSubtitle}`}>{t('admin.loginSubtitle') || 'Access the administrative dashboard'}</p>
        </div>

        <form onSubmit={onSubmit} className="ui-stack ui-gap-7">
          <div className="ui-stack ui-gap-3">
            <label className={s.label}><Icon icon="lucide:mail" />{t('admin.email')}</label>
            <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} className={s.field} required />
          </div>
          <div className="ui-stack ui-gap-3">
            <label className={s.label}><Icon icon="lucide:key-round" />{t('admin.password')}</label>
            <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} className={s.field} required />
          </div>
          <button type="submit" className={`ui-r-xl ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${s.accessBtn}`}>
            <Icon icon="lucide:log-in" />
            {t('admin.accessBtn')}
          </button>
          <button type="button" onClick={onBack} className={`ui-center ui-gap-3 ui-text-muted ui-fs-md ui-fw-bold ui-clickable ${s.backToRegister}`}>
            <Icon icon="lucide:arrow-left" />
            {t('admin.backToRegister') || 'Back to Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
