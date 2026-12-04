import { Icon } from '@iconify/react';

// Reusable toggle row for boolean settings. Used by the access-restrictions
// group; lifting it to a shared component is fine if other tabs need it.
export function SettingToggle({ icon, label, desc, checked, onChange }) {
  return (
    <div className="ui-border ui-r-md ui-flex ui-gap-5" style={{ alignItems: 'flex-start', padding: '12px 14px', background: 'var(--bg-main)', marginBottom: '10px' }}>
      <div className="ui-r-md ui-center ui-shrink-0 ui-text-brand" style={{ width: '36px', height: '36px', background: 'var(--bg-surface)' }}>
        <Icon icon={icon} />
      </div>
      <div className="ui-grow">
        <div className="ui-text-main ui-fs-md ui-fw-heavy">{label}</div>
        <div className="ui-text-muted ui-fs-sm" style={{ marginTop: '2px', lineHeight: 1.4 }}>{desc}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="ui-r-pill ui-shrink-0 ui-clickable" style={{
          width: '44px',
          height: '26px',
          background: checked
            ? 'var(--brand-color)'
            : 'color-mix(in srgb, var(--text-muted) 55%, transparent)',
          border: 'none',
          position: 'relative',
          padding: 0,
          transition: 'background 0.2s ease',
          marginTop: '4px',
          boxSizing: 'border-box'
        }}
      >
        <span
          aria-hidden="true"
          className="ui-r-round" style={{
            position: 'absolute',
            top: '2px',
            left: checked ? '20px' : '2px',
            width: '20px',
            height: '20px',
            background: 'white',
            transition: 'left 0.2s ease',
            boxShadow: '0 2px 4px rgba(0,0,0,0.25)',
            display: 'block'
          }}
        />
      </button>
    </div>
  );
}

// Native datalist-backed combo. Lists IANA zones from Intl.supportedValuesOf
// where available (Node 18+/modern browsers), with a small fallback for older
// runtimes. Free typing is allowed so unusual zones still work.
export function TimezonePicker({ value, onChange }) {
  const zones = (typeof Intl.supportedValuesOf === 'function')
    ? Intl.supportedValuesOf('timeZone')
    : ['UTC','America/Mexico_City','America/Tijuana','America/Cancun','America/Monterrey','America/Chicago','America/New_York','America/Los_Angeles','America/Bogota','America/Lima','America/Santiago','America/Argentina/Buenos_Aires','Europe/Madrid','Europe/London'];
  return (
    <>
      <input
        list="tinypos-tz-list"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="America/Mexico_City"
        className="ui-r-md ui-border ui-text-main ui-fs-md" style={{ width: '100%', boxSizing: 'border-box', padding: '12px', background: 'var(--bg-main)', outline: 'none' }}
      />
      <datalist id="tinypos-tz-list">
        {zones.map(z => <option key={z} value={z} />)}
      </datalist>
    </>
  );
}
