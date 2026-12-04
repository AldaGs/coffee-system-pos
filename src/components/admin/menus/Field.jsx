
export default function Field({ label, children }) {
  return (
    <label className="ui-stack ui-gap-1">
      <span className="ui-text-muted ui-fs-xs ui-fw-heavy" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
      {children}
    </label>
  );
}
