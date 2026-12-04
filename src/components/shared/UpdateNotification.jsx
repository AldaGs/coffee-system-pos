import { useRegisterSW } from 'virtual:pwa-register/react';
import { Icon } from '@iconify/react';

export default function UpdateNotification() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered:', r);
    },
    onRegisterError(error) {
      console.error('SW Registration Error', error);
    },
  });

  // If there is no new update waiting, render absolutely nothing
  if (!needRefresh) return null;

  return (
    <div className="fade-in ui-r-xl ui-stack ui-gap-4" style={{
      position: 'fixed',
      bottom: '30px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: 'var(--bg-surface)',
      border: '1px solid var(--brand-color)',
      boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
      padding: '24px',
      zIndex: 'var(--z-update)',
      width: '90%',
      maxWidth: '380px',
      textAlign: 'center'
    }}>
      
      <div className="ui-center ui-gap-3 ui-text-main">
        <Icon icon="lucide:download-cloud" style={{ color: 'var(--brand-color)', fontSize: '1.8rem' }} />
        <h3 className="ui-fs-lg ui-fw-heavy" style={{ margin: 0 }}>¡Nueva Actualización!</h3>
      </div>
      
      <p className="ui-text-muted ui-fs-md" style={{ margin: 0, lineHeight: '1.4' }}>
        Se ha descargado una nueva versión de tinypos. Reinicia para aplicar los cambios y las nuevas funciones.
      </p>

      <div className="ui-flex ui-gap-4" style={{ marginTop: '12px' }}>
        <button 
          onClick={() => setNeedRefresh(false)}
          className="ui-border ui-r-md ui-flex-1 ui-text-main ui-fw-bold ui-clickable" style={{ padding: '14px', background: 'transparent' }}
        >
          Ignorar
        </button>
        <button 
          onClick={() => updateServiceWorker(true)}
          className="ui-r-md ui-flex-1 ui-fw-bold ui-clickable" style={{ padding: '14px', background: 'var(--brand-color)', border: 'none', color: 'white', boxShadow: '0 4px 12px rgba(52, 152, 219, 0.3)' }}
        >
          Reiniciar Ahora
        </button>
      </div>
    </div>
  );
}