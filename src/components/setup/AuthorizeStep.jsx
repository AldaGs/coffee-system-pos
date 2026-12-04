import { Icon } from '@iconify/react';
import css from './AuthorizeStep.module.css';

// Before OAuth: both flows need a Supabase Management token.
export default function AuthorizeStep({ initialMode, isConnecting, onShowGuide }) {
  const startOAuth = () => {
    // App.jsx restores 'connect' vs 'new' from this after the OAuth round trip.
    try { sessionStorage.setItem('tinypos_setup_mode', initialMode); } catch { /* noop */ }
    // /api/auth/start sets the state and PKCE cookies and picks the scopes. The
    // state stops a crafted callback from installing into someone else's project.
    window.location.href = '/api/auth/start?flow=install';
  };

  return (
    <div className="ui-stack ui-gap-6">
      <div className={`ui-border ui-r-lg ui-flex ui-gap-4 ${css.row}`}>
        <Icon icon="lucide:shield-check" className={css.Icon} />
        <p className={`ui-text-muted ui-fs-sm ${css.text}`}>
          {isConnecting
            ? 'Conexión segura. tinypos sólo leerá las llaves del proyecto que elijas — no modificará tu base de datos.'
            : 'Conexión segura. tinypos sólo solicitará los permisos mínimos para crear las tablas necesarias.'}
        </p>
      </div>

      <button
        type="button"
        onClick={startOAuth}
        className={`setup-cta-supabase ui-r-lg ui-center ui-gap-4 ui-fs-md ui-fw-bold ui-clickable ${css.center}`}

      >
        <Icon icon="mdi:database-sync" width="22" />
        Conectar con Supabase
      </button>

      {onShowGuide && (
        <button type="button" onClick={onShowGuide} className={`ui-text-muted ui-fs-sm ui-clickable ${css.btn}`}>
          ¿No tienes una cuenta de Supabase?
        </button>
      )}
    </div>
  );
}
