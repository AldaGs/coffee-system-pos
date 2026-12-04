import { Icon } from '@iconify/react';
import s from './fields.module.css';

// Reusable toggle row for boolean settings. Used by the access-restrictions
// group; lifting it to a shared component is fine if other tabs need it.
export function SettingToggle({ icon, label, desc, checked, onChange }) {
  return (
    <div className={`ui-border ui-r-md ui-flex ui-gap-5 ${s.row}`}>
      <div className={`ui-r-md ui-center ui-shrink-0 ui-text-brand ${s.center}`}>
        <Icon icon={icon} />
      </div>
      <div className="ui-grow">
        <div className="ui-text-main ui-fs-md ui-fw-heavy">{label}</div>
        <div className={`ui-text-muted ui-fs-sm ${s.box}`}>{desc}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`ui-r-pill ui-shrink-0 ui-clickable ${s.btn} ${(checked) ? s.btnOn : s.btnOff}`}
      >
        <span
          aria-hidden="true"
          className={`ui-r-round ${s.text} ${(checked) ? s.textOn : s.textOff}`}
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
        className={`ui-r-md ui-border ui-text-main ui-fs-md ${s.input}`}
      />
      <datalist id="tinypos-tz-list">
        {zones.map(z => <option key={z} value={z} />)}
      </datalist>
    </>
  );
}
