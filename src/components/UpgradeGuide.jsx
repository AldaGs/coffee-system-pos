import { Icon } from '@iconify/react';
import { beginCloudUpgrade } from '../utils/appMode';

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
        <>Entra a <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="ui-fw-bold" style={{ color: '#f28b05' }}>supabase.com</a> y regístrate gratis. Supabase es el servicio que guardará una copia de tus datos en la nube.</>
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
    <div style={{ height: '100dvh', background: '#fdfdfd', color: '#0d3a66', fontFamily: 'var(--font-main, system-ui)', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <nav className="ui-row ui-gap-4" style={{ padding: '18px 5%', borderBottom: '1px solid #f0f0f0', background: 'white' }}>
        <button
          onClick={() => { window.location.href = '/'; }}
          className="ui-gap-3 ui-fs-md ui-fw-bold ui-clickable" style={{ display: 'inline-flex', alignItems: 'center', background: 'transparent', border: 'none', color: '#546e7a' }}
        >
          <Icon icon="lucide:arrow-left" /> Volver
        </button>
      </nav>

      <main style={{ maxWidth: '1040px', margin: '0 auto', padding: 'clamp(32px, 6vw, 64px) 5%' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div className="ui-r-xl ui-center ui-fs-2xl" style={{ width: '72px', height: '72px', background: 'rgba(242, 139, 5, 0.12)', color: '#f28b05', margin: '0 auto 20px' }}>
            <Icon icon="lucide:cloud-upload" />
          </div>
          <h1 className="ui-fw-heavy" style={{ fontSize: 'clamp(1.8rem, 5vw, 2.6rem)', margin: '0 0 12px', letterSpacing: '-0.5px' }}>
            Respalda tus datos gratis
          </h1>
          <p className="ui-fs-lg" style={{ color: '#546e7a', margin: 0, lineHeight: 1.5 }}>
            Tu información vive solo en este dispositivo. En 4 pasos puedes crear una
            copia en la nube — sin costo y sin perder nada de lo que ya tienes.
          </p>
        </div>

        <ol className="ui-gap-6" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }}>
          {steps.map((s, i) => (
            <li key={i} className="ui-r-xl ui-flex ui-gap-6" style={{ background: 'white', border: '1px solid #f0f0f0', padding: '24px', alignItems: 'flex-start' }}>
              <div className="ui-r-lg ui-center ui-shrink-0 ui-fs-xl" style={{ width: '48px', height: '48px', background: 'rgba(242, 139, 5, 0.1)', color: '#f28b05', position: 'relative' }}>
                <Icon icon={s.icon} />
                <span className="ui-r-round ui-center ui-fs-sm ui-fw-heavy" style={{ position: 'absolute', top: '-8px', left: '-8px', width: '24px', height: '24px', background: '#f28b05', color: 'white' }}>{i + 1}</span>
              </div>
              <div>
                <h3 className="ui-fs-lg ui-fw-heavy" style={{ margin: '0 0 6px' }}>{s.title}</h3>
                <p className="ui-fs-md" style={{ margin: 0, color: '#546e7a', lineHeight: 1.55 }}>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="ui-stack ui-gap-5" style={{ marginTop: '40px', textAlign: 'center', alignItems: 'center' }}>
          <button
            onClick={beginCloudUpgrade}
            className="ui-r-lg ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable" style={{ padding: '16px 40px', background: '#f28b05', color: 'white', border: 'none', boxShadow: '0 4px 12px rgba(242, 139, 5, 0.3)', display: 'inline-flex', alignItems: 'center' }}
          >
            <Icon icon="lucide:cloud-upload" />
            Crear respaldo gratis ahora
          </button>
          <button
            onClick={() => { window.location.href = '/'; }}
            className="ui-fs-md ui-fw-bold ui-clickable" style={{ padding: '10px 24px', background: 'transparent', color: '#546e7a', border: 'none', textDecoration: 'underline', textUnderlineOffset: '4px' }}
          >
            Ahora no, seguir usando tinypos
          </button>
          <p className="ui-fs-sm" style={{ marginTop: '4px', color: '#94a3b8' }}>
            Puedes hacer el respaldo cuando quieras — tus datos seguirán aquí.
          </p>
        </div>
      </main>
    </div>
  );
}
