import { useState } from 'react';
import { Icon } from '@iconify/react';
import { isUpgradePending } from '../../utils/appMode';
import css from './AdminStep.module.css';
import setupCss from './setupStyles.module.css';

// Step 2 of a new install: the owner's login and the admin PIN.
export default function AdminStep({ p }) {
  const [showPin, setShowPin] = useState(false);
  return (
    <div className={`${setupCss.stepCard}`}>
      <div className={`${setupCss.stepHeader}`}>
        <div className={`${setupCss.stepBadge}`}>2</div>
        <label className={`${setupCss.label}`} style={{ marginBottom: 0 }}>Crea tu cuenta de Administrador</label>
      </div>
      <p className={`${setupCss.helperText}`}>Esta será tu llave maestra (RLS) para entrar al sistema.</p>

      <div className="ui-stack ui-gap-4">
        <div className={`${setupCss.inputWrap}`}>
          <Icon icon="lucide:mail" className={`${setupCss.inputIcon}`} />
          <input className={`setup-input ${setupCss.input}`} type="email" placeholder="Correo electrónico" value={p.adminEmail} onChange={(e) => p.setAdminEmail(e.target.value)} required />
        </div>
        <div className={`${setupCss.inputWrap}`}>
          <Icon icon="lucide:lock" className={`${setupCss.inputIcon}`} />
          <input className={`setup-input ${setupCss.input}`} type="password" placeholder="Contraseña segura" value={p.adminPassword} onChange={(e) => p.setAdminPassword(e.target.value)} required />
        </div>
        <div className={`${setupCss.inputWrap}`}>
          <Icon icon="lucide:shield" className={`${setupCss.inputIcon}`} />
          <input
            className={`setup-input ${setupCss.input}`}
            type={showPin ? 'text' : 'password'}
            inputMode="numeric"
            autoComplete="off"
            placeholder="PIN de administrador (4-6 dígitos)"
            value={p.adminPin}
            onChange={(e) => p.setAdminPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            required
            style={{ paddingRight: '44px' }}
          />
          <button
            type="button"
            onClick={() => setShowPin((v) => !v)}
            aria-label={showPin ? 'Ocultar PIN' : 'Mostrar PIN'}
            className={`ui-flex ui-text-muted ui-clickable ${css.row}`}
          >
            <Icon icon={showPin ? 'lucide:eye-off' : 'lucide:eye'} />
          </button>
        </div>
      </div>
      <p className={`${setupCss.helperText}`}>
        El PIN desbloquea la caja y el panel. {isUpgradePending() ? 'Se rellenó con tu PIN local para que conserves el mismo.' : ''}
      </p>
    </div>
  );
}
