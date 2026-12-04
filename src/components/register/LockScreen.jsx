import { useTranslation } from '../../hooks/useTranslation';
import { useNavigate } from 'react-router-dom';
import s from './LockScreen.module.css';

function LockScreen({ posSettings, cashiers, selectedProfile, setSelectedProfile, pinAttempt, setPinAttempt, handlePinKeyDown, phoneError, handleUnlockSubmit }) {
  // In strict-admin mode there's no active cashier yet on this screen, so we
  // can't authorize entering /admin. Users must unlock as an admin first.
  const hideAdminBtn = !!posSettings?.strictAdminAccess;
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={`ui-stack ${s.stackWho}`}>
      <h1 className={`ui-text-brand ui-fs-md ${s.h1}`}>{posSettings?.name || "Register"}</h1>
      <h2 className={`ui-text-main ${s.who}`}>{t('lock.who')}</h2>

      {!selectedProfile ? (
        <div className={`ui-flex ui-wrap ui-gap-6 ${s.row}`}>
          {cashiers.map(cashier => (
            <button key={cashier.id} onClick={() => setSelectedProfile(cashier)} className={`ui-btn ui-r-lg ui-gap-4 ${s.btn}`} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'} onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}>
              <div className={`ui-r-pill ui-center ui-fs-xl ui-fw-bold ${s.center}`}>
                {cashier.name.charAt(0)}
              </div>
              <span className="ui-text-main ui-fs-lg ui-fw-bold">{cashier.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className={`ui-stack ui-gap-6 ${s.stackWelcome}`}>
          <h2 className={`ui-text-main ${s.welcome}`}>{t('lock.welcome')} {selectedProfile.name}</h2>
          <p className={`ui-text-muted ${s.welcome}`}>{t('lock.enterPin')}</p>
          <input type="password" maxLength="4" autoFocus value={pinAttempt} onChange={(e) => setPinAttempt(e.target.value)} onKeyDown={handlePinKeyDown} className={`ui-input ui-r-sm${phoneError ? ' input-error-shake' : ''} ui-fs-2xl ${s.input}`} />
          <div className={`ui-flex ui-gap-4 ${s.rowBtnBack}`}>
            <button onClick={() => { setSelectedProfile(null); setPinAttempt(''); }} className={`ui-btn ui-btn--outline ui-flex-1 ui-text-muted ui-fs-md ${s.btnBack}`}>{t('lock.btnBack')}</button>
            <button onClick={handleUnlockSubmit} className={`ui-btn ui-btn--solid ui-fs-md ${s.btnUnlock}`}>{t('lock.btnUnlock')}</button>
          </div>
        </div>
      )}

      {/* Centered Admin Button at the bottom */}
      {!hideAdminBtn && (
        <div className={s.boxAdmin}>
          <button
            onClick={() => navigate('/admin')}
            className={`ui-btn ui-btn--solid ui-btn--pill ${s.admin}`}

          >
            {t('menuArea.admin')}
          </button>
        </div>
      )}
    </div>
  );
}

export default LockScreen;