import { Icon } from '@iconify/react';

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
      <div className="ui-border ui-r-lg ui-flex ui-gap-4" style={{ background: 'var(--bg-main)', padding: '14px 16px', alignItems: 'flex-start' }}>
        <Icon icon="lucide:shield-check" style={{ color: 'var(--color-success)', fontSize: '1.3rem', marginTop: '2px', flexShrink: 0 }} />
        <p className="ui-text-muted ui-fs-sm" style={{ margin: 0, lineHeight: 1.5 }}>
          {isConnecting
            ? 'Conexión segura. tinypos sólo leerá las llaves del proyecto que elijas — no modificará tu base de datos.'
            : 'Conexión segura. tinypos sólo solicitará los permisos mínimos para crear las tablas necesarias.'}
        </p>
      </div>

      <button
        type="button"
        onClick={startOAuth}
        className="setup-cta-supabase ui-r-lg ui-center ui-gap-4 ui-fs-md ui-fw-bold ui-clickable"
        style={{ padding: '18px', background: 'var(--brand-color)', color: '#fff', border: 'none', boxShadow: '0 10px 28px rgba(242, 139, 5, 0.4)', transition: 'box-shadow 0.2s ease' }}
      >
        <Icon icon="mdi:database-sync" width="22" />
        Conectar con Supabase
      </button>

      {onShowGuide && (
        <button type="button" onClick={onShowGuide} className="ui-text-muted ui-fs-sm ui-clickable" style={{ background: 'transparent', border: 'none', textDecoration: 'underline', padding: '4px' }}>
          ¿No tienes una cuenta de Supabase?
        </button>
      )}
    </div>
  );
}
