import { Icon } from '@iconify/react';
import { useEffect, useRef, useState } from 'react';
import { migrateLocalToCloud } from '../services/localToCloudMigration';
import css from './MigrationScreen.module.css';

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
    <div className={`ui-center ${css.center}`}>
      <div className={`ui-r-xl ${css.box}`}>
        <div className={`ui-r-xl ui-center ui-fs-2xl ${css.center2}`}>
          <Icon icon="lucide:cloud-upload" />
        </div>
        <h2 className={`ui-fs-xl ui-fw-heavy ${css.title}`}>
          Respaldando tus datos
        </h2>

        {running && (
          <>
            <div className={`spinner ${css.box2}`}></div>
            <p className={css.text}>{PHASE_LABELS[phase] || 'Trabajando…'}</p>
            <p className={`ui-fs-sm ${css.text2}`}>
              No cierres la app. Esto puede tardar un momento.
            </p>
          </>
        )}

        {!running && result?.ok && (
          <div className={css.box3}>
            <p className={`ui-center ui-gap-3 ui-fs-md ui-fw-heavy ${css.center3}`}>
              <Icon icon="lucide:check-circle-2" /> ¡Respaldo completado!
            </p>

            {/* Post-upgrade note: the admin PIN set locally was preserved (seeded
                into the new project at connect time), and team management now
                lives in the cloud Team tab. */}
            <div className={`ui-r-lg ui-flex ui-gap-4 ${css.row}`}>
              <Icon icon="lucide:info" className={css.Icon} />
              <div className={`ui-fs-sm ${css.box4}`}>
                Tu <strong>PIN de administrador</strong> se conservó. Para agregar
                cajeros y gestionar tu equipo, ahora usa <strong>Admin → Equipo</strong>.
              </div>
            </div>

            <button
              onClick={() => onDone(result)}
              className={`ui-r-lg ui-center ui-gap-4 ui-fs-md ui-fw-heavy ui-clickable ${css.center4}`}
            >
              <Icon icon="lucide:arrow-right" />
              Entendido, entrar a mi tienda
            </button>
          </div>
        )}

        {!running && result && !result.ok && (
          <div className={css.box5}>
            <div className={`ui-r-md ui-fs-sm ${css.box6}`}>
              <strong>Algunos datos no se subieron:</strong>
              <ul className={css.ul}>
                {result.errors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
            <div className={`ui-flex ui-gap-4 ${css.row2}`}>
              <button onClick={run} className={`ui-r-md ui-flex-1 ui-fw-heavy ui-clickable ${css.row3}`}>
                Reintentar
              </button>
              <button onClick={() => onDone(result)} className={`ui-r-md ui-flex-1 ui-fw-heavy ui-clickable ${css.row4}`}>
                Continuar de todos modos
              </button>
            </div>
          </div>
        )}

        {!running && result?.notes?.length > 0 && (
          <div className={`ui-r-md ui-fs-sm ${css.box7}`}>
            {result.notes.map((n, i) => <div key={i}>{n}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}
