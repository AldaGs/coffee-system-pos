import { Icon } from '@iconify/react';
import { beginCloudUpgrade } from '../utils/appMode';
import css from './UpgradeGuide.module.css';

// Static "how to upgrade to a free Supabase backup" page. Reached from the
// upgrade nudge (UpgradeNagModal) and the General Settings upgrade card in local
// mode. A web page for now; a recorded video walkthrough will replace/supplement
// the steps later. Rendered via a path short-circuit in App.jsx (like /calculator),
// so it needs no router context.
export default function UpgradeGuide() {
  const steps = [
    {
      icon: 'lucide:user-plus',
      title: 'Crea una cuenta en Supabase',
      body: (
        <>Entra a <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className={`ui-fw-bold ${css.a}`}>supabase.com</a> y regístrate gratis. Supabase es el servicio que guardará una copia de tus datos en la nube.</>
      ),
    },
    {
      icon: 'lucide:database',
      title: 'Crea un proyecto',
      body: 'Dentro de Supabase crea una organización y un proyecto nuevo. Anota la contraseña de la base de datos que te pida — la necesitarás una sola vez.',
    },
    {
      icon: 'lucide:link',
      title: 'Conéctalo a tinypos',
      body: 'Vuelve a tinypos y elige “Crear tu tienda con respaldo en la nube”. Sigue el asistente: instalará la base de datos y conectará tu proyecto.',
    },
    {
      icon: 'lucide:cloud-upload',
      title: 'Sube tus datos locales',
      body: 'Al conectar por primera vez, tinypos subirá automáticamente tu menú, ventas e inventario guardados en este dispositivo. Nada se pierde.',
    },
  ];

  return (
    <div className={css.box}>
      <nav className={`ui-row ui-gap-4 ${css.row}`}>
        <button
          onClick={() => { window.location.href = '/'; }}
          className={`ui-gap-3 ui-fs-md ui-fw-bold ui-clickable ${css.btn}`}
        >
          <Icon icon="lucide:arrow-left" /> Volver
        </button>
      </nav>

      <main className={css.main}>
        <div className={css.box2}>
          <div className={`ui-r-xl ui-center ui-fs-2xl ${css.center}`}>
            <Icon icon="lucide:cloud-upload" />
          </div>
          <h1 className={`ui-fw-heavy ${css.h1}`}>
            Respalda tus datos gratis
          </h1>
          <p className={`ui-fs-lg ${css.text}`}>
            Tu información vive solo en este dispositivo. En 4 pasos puedes crear una
            copia en la nube — sin costo y sin perder nada de lo que ya tienes.
          </p>
        </div>

        <ol className={`ui-gap-6 ${css.ol}`}>
          {steps.map((s, i) => (
            <li key={i} className={`ui-r-xl ui-flex ui-gap-6 ${css.row2}`}>
              <div className={`ui-r-lg ui-center ui-shrink-0 ui-fs-xl ${css.center2}`}>
                <Icon icon={s.icon} />
                <span className={`ui-r-round ui-center ui-fs-sm ui-fw-heavy ${css.center3}`}>{i + 1}</span>
              </div>
              <div>
                <h3 className={`ui-fs-lg ui-fw-heavy ${css.title}`}>{s.title}</h3>
                <p className={`ui-fs-md ${css.text2}`}>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className={`ui-stack ui-gap-5 ${css.stack}`}>
          <button
            onClick={beginCloudUpgrade}
            className={`ui-r-lg ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${css.btn2}`}
          >
            <Icon icon="lucide:cloud-upload" />
            Crear respaldo gratis ahora
          </button>
          <button
            onClick={() => { window.location.href = '/'; }}
            className={`ui-fs-md ui-fw-bold ui-clickable ${css.btn3}`}
          >
            Ahora no, seguir usando tinypos
          </button>
          <p className={`ui-fs-sm ${css.text3}`}>
            Puedes hacer el respaldo cuando quieras — tus datos seguirán aquí.
          </p>
        </div>
      </main>
    </div>
  );
}
