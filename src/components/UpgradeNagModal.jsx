import { Icon } from '@iconify/react';
import { useUpgradeNagStore } from '../store/useUpgradeNagStore';
import css from './UpgradeNagModal.module.css';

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
      className={`ui-center ${css.center}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`ui-r-xl ui-border ui-stack ui-gap-6 ${css.stack}`}
      >
        <div className="ui-row ui-gap-5">
          <div className={`ui-r-xl ui-center ui-shrink-0 ui-fs-2xl ${css.center2}`}>
            <Icon icon="lucide:cloud-upload" />
          </div>
          <div>
            <h2 className={`ui-text-main ui-fs-xl ui-fw-heavy ${css.title}`}>
              Respalda tu negocio
            </h2>
            <p className={`ui-text-muted ui-fs-sm ${css.text}`}>
              ¡Vas muy bien! Pongamos tus datos a salvo.
            </p>
          </div>
        </div>

        <p className={`ui-text-main ui-fs-md ${css.text2}`}>
          Ahora mismo tus ventas, menú e inventario viven <strong>solo en este dispositivo</strong>.
          Si borras el navegador o lo cambias, se pierden. Crea una cuenta gratuita
          de Supabase para respaldarlos y verlos desde otros dispositivos — sin costo.
        </p>

        <div className={`ui-stack ui-gap-4 ${css.stack2}`}>
          <button
            onClick={goToGuide}
            className={`ui-r-lg ui-center ui-gap-4 ui-fs-md ui-fw-heavy ui-clickable ${css.center3}`}
          >
            <Icon icon="lucide:book-open" />
            Ver cómo (tutorial)
          </button>
          <button
            onClick={close}
            className={`ui-border ui-r-md ui-text-main ui-fs-md ui-fw-bold ui-clickable ${css.btn}`}
          >
            Ahora no
          </button>
          <button
            onClick={dismissForever}
            className={`ui-text-muted ui-fs-sm ui-clickable ${css.btn2}`}
          >
            No volver a mostrar
          </button>
        </div>
      </div>
    </div>
  );
}
