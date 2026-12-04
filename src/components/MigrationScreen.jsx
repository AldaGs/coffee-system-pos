import { Icon } from '@iconify/react';
import { useEffect, useRef, useState } from 'react';
import { migrateLocalToCloud } from '../services/localToCloudMigration';

// Shown once, after the user has connected a Supabase project during a local→cloud
// upgrade and the page has reloaded with live keys. Runs the migration, then calls
// onDone() (which flips tinypos_mode to cloud, clears the upgrade flag, and reloads
// into a normal cloud install). On error it stops and lets the user retry or
// continue anyway, so a transient failure never strands them.
const PHASE_LABELS = {
  auth: 'Verificando tu cuenta…',
  inventory: 'Subiendo inventario…',
  customers: 'Subiendo clientes y lealtad…',
  menu: 'Subiendo el menú…',
  settings: 'Subiendo la configuración…',
  ledgers: 'Subiendo ventas y gastos…',
  done: 'Finalizando…',
};

export default function MigrationScreen({ onDone }) {
  const [phase, setPhase] = useState('inventory');
  const [result, setResult] = useState(null); // { ok, errors, notes }
  const [running, setRunning] = useState(true);
  const startedRef = useRef(false);

  const run = async () => {
    setRunning(true);
    setResult(null);
    try {
      const res = await migrateLocalToCloud(({ phase }) => setPhase(phase));
      setResult(res);
      // Note: we intentionally do NOT auto-continue on success. The user must
      // read the post-upgrade warning (create the admin + PIN in the Team tab)
      // and click through, so it isn't missed behind an instant reload.
    } catch (e) {
      setResult({ ok: false, errors: [e.message], notes: [] });
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    run();
  }, []);

  return (
    <div className="ui-center" style={{ height: '100dvh', background: 'var(--bg-app, #fdfdfd)', fontFamily: 'var(--font-main, system-ui)', padding: '20px' }}>
      <div className="ui-r-xl" style={{ background: 'var(--bg-surface, #fff)', padding: '40px', width: '100%', maxWidth: '440px', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', border: '1px solid var(--border, #eee)', textAlign: 'center' }}>
        <div className="ui-r-xl ui-center ui-fs-2xl" style={{ width: '72px', height: '72px', background: 'rgba(52, 152, 219, 0.12)', color: '#3498db', margin: '0 auto 20px' }}>
          <Icon icon="lucide:cloud-upload" />
        </div>
        <h2 className="ui-fs-xl ui-fw-heavy" style={{ margin: '0 0 10px', color: 'var(--text-main, #0d3a66)' }}>
          Respaldando tus datos
        </h2>

        {running && (
          <>
            <div className="spinner" style={{ margin: '20px auto' }}></div>
            <p style={{ color: 'var(--text-muted, #546e7a)', margin: 0 }}>{PHASE_LABELS[phase] || 'Trabajando…'}</p>
            <p className="ui-fs-sm" style={{ color: 'var(--text-muted, #94a3b8)', marginTop: '12px' }}>
              No cierres la app. Esto puede tardar un momento.
            </p>
          </>
        )}

        {!running && result?.ok && (
          <div style={{ marginTop: '12px' }}>
            <p className="ui-center ui-gap-3 ui-fs-md ui-fw-heavy" style={{ color: '#099b46', margin: '0 0 16px' }}>
              <Icon icon="lucide:check-circle-2" /> ¡Respaldo completado!
            </p>

            {/* Post-upgrade note: the admin PIN set locally was preserved (seeded
                into the new project at connect time), and team management now
                lives in the cloud Team tab. */}
            <div className="ui-r-lg ui-flex ui-gap-4" style={{ background: 'rgba(52, 152, 219, 0.08)', border: '1px solid rgba(52, 152, 219, 0.25)', padding: '16px', textAlign: 'left' }}>
              <Icon icon="lucide:info" style={{ color: '#3498db', fontSize: '1.4rem', flexShrink: 0, marginTop: '2px' }} />
              <div className="ui-fs-sm" style={{ color: 'var(--text-main, #0d3a66)', lineHeight: 1.5 }}>
                Tu <strong>PIN de administrador</strong> se conservó. Para agregar
                cajeros y gestionar tu equipo, ahora usa <strong>Admin → Equipo</strong>.
              </div>
            </div>

            <button
              onClick={() => onDone(result)}
              className="ui-r-lg ui-center ui-gap-4 ui-fs-md ui-fw-heavy ui-clickable" style={{ width: '100%', marginTop: '18px', padding: '16px', background: '#099b46', color: 'white', border: 'none' }}
            >
              <Icon icon="lucide:arrow-right" />
              Entendido, entrar a mi tienda
            </button>
          </div>
        )}

        {!running && result && !result.ok && (
          <div style={{ marginTop: '16px', textAlign: 'left' }}>
            <div className="ui-r-md ui-fs-sm" style={{ background: 'rgba(231,76,60,0.08)', border: '1px solid rgba(231,76,60,0.25)', color: '#c0392b', padding: '12px 14px' }}>
              <strong>Algunos datos no se subieron:</strong>
              <ul style={{ margin: '8px 0 0', paddingLeft: '18px' }}>
                {result.errors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
            <div className="ui-flex ui-gap-4" style={{ marginTop: '16px' }}>
              <button onClick={run} className="ui-r-md ui-flex-1 ui-fw-heavy ui-clickable" style={{ padding: '14px', background: '#3498db', color: 'white', border: 'none' }}>
                Reintentar
              </button>
              <button onClick={() => onDone(result)} className="ui-r-md ui-flex-1 ui-fw-heavy ui-clickable" style={{ padding: '14px', background: 'var(--bg-main, #f1f5f9)', color: 'var(--text-main, #0d3a66)', border: '1px solid var(--border, #e2e8f0)' }}>
                Continuar de todos modos
              </button>
            </div>
          </div>
        )}

        {!running && result?.notes?.length > 0 && (
          <div className="ui-r-md ui-fs-sm" style={{ marginTop: '16px', background: 'rgba(241, 196, 15, 0.08)', border: '1px solid rgba(241, 196, 15, 0.25)', color: '#b8860b', padding: '12px 14px', textAlign: 'left' }}>
            {result.notes.map((n, i) => <div key={i}>{n}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}
