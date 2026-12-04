import { Icon } from '@iconify/react';
import { useTranslation } from '../../../hooks/useTranslation';

const fieldStyle = { padding: '16px', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', background: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '1rem', outline: 'none' };
const labelStyle = { fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' };

export default function AdminLogin({ loginForm, setLoginForm, onSubmit, onBack }) {
  const { t } = useTranslation();
  return (
    <div className="ui-center" style={{ height: '100dvh', width: '100vw', backgroundColor: 'var(--bg-main)', fontFamily: 'system-ui', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <div className="fade-in ui-r-2xl ui-border" style={{ background: 'var(--bg-surface)', padding: '48px', width: '100%', maxWidth: '450px', boxShadow: '0 20px 60px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div className="ui-r-xl ui-center" style={{ width: '80px', height: '80px', background: 'var(--brand-color)', margin: '0 auto 24px auto', boxShadow: '0 10px 20px rgba(52, 152, 219, 0.3)' }}>
            <Icon icon="lucide:shield-lock" style={{ fontSize: '2.5rem', color: 'white' }} />
          </div>
          <h2 className="ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: 0 }}>{t('admin.loginTitle')}</h2>
          <p className="ui-text-muted" style={{ marginTop: '8px' }}>{t('admin.loginSubtitle') || 'Access the administrative dashboard'}</p>
        </div>

        <form onSubmit={onSubmit} className="ui-stack ui-gap-7">
          <div className="ui-stack ui-gap-3">
            <label style={labelStyle}><Icon icon="lucide:mail" />{t('admin.email')}</label>
            <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} style={fieldStyle} required />
          </div>
          <div className="ui-stack ui-gap-3">
            <label style={labelStyle}><Icon icon="lucide:key-round" />{t('admin.password')}</label>
            <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} style={fieldStyle} required />
          </div>
          <button type="submit" className="ui-r-xl ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable" style={{ padding: '18px', background: 'var(--brand-color)', color: 'white', border: 'none', marginTop: '8px', boxShadow: '0 10px 25px rgba(52, 152, 219, 0.3)' }}>
            <Icon icon="lucide:log-in" />
            {t('admin.accessBtn')}
          </button>
          <button type="button" onClick={onBack} className="ui-center ui-gap-3 ui-text-muted ui-fs-md ui-fw-bold ui-clickable" style={{ background: 'none', border: 'none' }}>
            <Icon icon="lucide:arrow-left" />
            {t('admin.backToRegister') || 'Back to Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
