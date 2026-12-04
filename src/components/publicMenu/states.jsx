import menuCss from './shared.module.css';
import css from './states.module.css';

export function LoadingState() {
  return <div className={`${menuCss.centerStyle}`}>Cargando…</div>;
}

export function EmptyState() {
  return <div className={`${menuCss.centerStyle}`}>Menú vacío.</div>;
}

export function ErrorState({ message }) {
  return (
    <div className={`${menuCss.centerStyle}`}>
      <div>
        <p className={`ui-fw-bold ${css.text}`}>No se pudo cargar el menú.</p>
        <p className={`ui-fs-sm ${css.text2}`}>{message}</p>
      </div>
    </div>
  );
}

export function ConfigMissing() {
  return (
    <div className={`${menuCss.centerStyle}`}>
      <div>
        <p className={`ui-fw-bold ${css.text}`}>Enlace inválido.</p>
        <p className={`ui-fs-sm ${css.text2}`}>
          Faltan los parámetros del menú. Pide al negocio un enlace o QR actualizado.
        </p>
      </div>
    </div>
  );
}
