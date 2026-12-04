import { useRegisterSW } from 'virtual:pwa-register/react';
import { Icon } from '@iconify/react';
import css from './UpdateNotification.module.css';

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
    <div className={`fade-in ui-r-xl ui-stack ui-gap-4 ${css.stack}`}>
      
      <div className="ui-center ui-gap-3 ui-text-main">
        <Icon icon="lucide:download-cloud" className={css.Icon} />
        <h3 className={`ui-fs-lg ui-fw-heavy ${css.title}`}>¡Nueva Actualización!</h3>
      </div>
      
      <p className={`ui-text-muted ui-fs-md ${css.text}`}>
        Se ha descargado una nueva versión de tinypos. Reinicia para aplicar los cambios y las nuevas funciones.
      </p>

      <div className={`ui-flex ui-gap-4 ${css.row}`}>
        <button 
          onClick={() => setNeedRefresh(false)}
          className={`ui-border ui-r-md ui-flex-1 ui-text-main ui-fw-bold ui-clickable ${css.row2}`}
        >
          Ignorar
        </button>
        <button 
          onClick={() => updateServiceWorker(true)}
          className={`ui-r-md ui-flex-1 ui-fw-bold ui-clickable ${css.row3}`}
        >
          Reiniciar Ahora
        </button>
      </div>
    </div>
  );
}