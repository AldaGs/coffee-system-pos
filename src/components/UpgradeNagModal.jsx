import { Icon } from '@iconify/react';
import { useUpgradeNagStore } from '../store/useUpgradeNagStore';

// Local-mode upgrade nudge. Shown when the engagement milestones in upgradeNag.js
// fire. Leads with "back up your data" (the strongest argument, since local data
// is unrecoverable) and links to the tutorial page. Self-contained: reads the
// store, renders nothing when closed.
export default function UpgradeNagModal() {
  const isOpen = useUpgradeNagStore((s) => s.isOpen);
  const close = useUpgradeNagStore((s) => s.close);
  const dismissForever = useUpgradeNagStore((s) => s.dismissForever);

  if (!isOpen) return null;

  const goToGuide = () => {
    close();
    window.location.href = '/upgrade-guide';
  };

  return (
    <div
      onClick={close}
      className="ui-center" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 'var(--z-nag)', padding: '20px', animation: 'fadeIn 0.2s ease' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ui-r-xl ui-border ui-stack ui-gap-6" style={{ background: 'var(--bg-surface)', padding: '32px', maxWidth: '460px', width: '100%', boxShadow: '0 30px 80px rgba(0,0,0,0.3)' }}
      >
        <div className="ui-row ui-gap-5">
          <div className="ui-r-xl ui-center ui-shrink-0 ui-fs-2xl" style={{ width: '56px', height: '56px', background: 'rgba(52, 152, 219, 0.12)', color: '#3498db' }}>
            <Icon icon="lucide:cloud-upload" />
          </div>
          <div>
            <h2 className="ui-text-main ui-fs-xl ui-fw-heavy" style={{ margin: 0 }}>
              Respalda tu negocio
            </h2>
            <p className="ui-text-muted ui-fs-sm" style={{ margin: '4px 0 0 0' }}>
              ¡Vas muy bien! Pongamos tus datos a salvo.
            </p>
          </div>
        </div>

        <p className="ui-text-main ui-fs-md" style={{ margin: 0, lineHeight: 1.5 }}>
          Ahora mismo tus ventas, menú e inventario viven <strong>solo en este dispositivo</strong>.
          Si borras el navegador o lo cambias, se pierden. Crea una cuenta gratuita
          de Supabase para respaldarlos y verlos desde otros dispositivos — sin costo.
        </p>

        <div className="ui-stack ui-gap-4" style={{ marginTop: '4px' }}>
          <button
            onClick={goToGuide}
            className="ui-r-lg ui-center ui-gap-4 ui-fs-md ui-fw-heavy ui-clickable" style={{ padding: '16px', background: '#099b46', color: 'white', border: 'none' }}
          >
            <Icon icon="lucide:book-open" />
            Ver cómo (tutorial)
          </button>
          <button
            onClick={close}
            className="ui-border ui-r-md ui-text-main ui-fs-md ui-fw-bold ui-clickable" style={{ padding: '12px', background: 'var(--bg-main)' }}
          >
            Ahora no
          </button>
          <button
            onClick={dismissForever}
            className="ui-text-muted ui-fs-sm ui-clickable" style={{ padding: '6px', background: 'transparent', border: 'none', textDecoration: 'underline', textUnderlineOffset: '3px' }}
          >
            No volver a mostrar
          </button>
        </div>
      </div>
    </div>
  );
}
