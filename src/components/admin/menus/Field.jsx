
import s from './Field.module.css';
export default function Field({ label, children }) {
  return (
    <label className="ui-stack ui-gap-1">
      <span className={`ui-text-muted ui-fs-xs ui-fw-heavy ${s.text}`}>{label}</span>
      {children}
    </label>
  );
}
