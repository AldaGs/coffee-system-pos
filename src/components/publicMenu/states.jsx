import { centerStyle } from './shared';

export function LoadingState() {
  return <div style={centerStyle}>Cargando…</div>;
}

export function EmptyState() {
  return <div style={centerStyle}>Menú vacío.</div>;
}

export function ErrorState({ message }) {
  return (
    <div style={centerStyle}>
      <div>
        <p className="ui-fw-bold" style={{ margin: 0 }}>No se pudo cargar el menú.</p>
        <p className="ui-fs-sm" style={{ marginTop: 8, color: '#888' }}>{message}</p>
      </div>
    </div>
  );
}

export function ConfigMissing() {
  return (
    <div style={centerStyle}>
      <div>
        <p className="ui-fw-bold" style={{ margin: 0 }}>Enlace inválido.</p>
        <p className="ui-fs-sm" style={{ marginTop: 8, color: '#888' }}>
          Faltan los parámetros del menú. Pide al negocio un enlace o QR actualizado.
        </p>
      </div>
    </div>
  );
}
