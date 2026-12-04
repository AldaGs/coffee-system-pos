import { useTranslation } from '../../hooks/useTranslation';
import { useNavigate } from 'react-router-dom';
import css from './LockScreen.module.css';

function LockScreen({ posSettings, cashiers, selectedProfile, setSelectedProfile, pinAttempt, setPinAttempt, handlePinKeyDown, phoneError, handleUnlockSubmit }) {
  // In strict-admin mode there's no active cashier yet on this screen, so we
  // can't authorize entering /admin. Users must unlock as an admin first.
  const hideAdminBtn = !!posSettings?.strictAdminAccess;
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={`ui-stack ${css.stackWho}`}>
      <h1 className={`ui-text-brand ui-fs-md ${css.h1}`}>{posSettings?.name || "Register"}</h1>
      <h2 className={`ui-text-main ${css.who}`}>{t('lock.who')}</h2>

      {!selectedProfile ? (
        <div className={`ui-flex ui-wrap ui-gap-6 ${css.row}`}>
          {cashiers.map(cashier => (
            <button key={cashier.id} onClick={() => setSelectedProfile(cashier)} className={`ui-btn ui-r-lg ui-gap-4 ${css.btn}`} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'} onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}>
              <div className={`ui-r-pill ui-center ui-fs-xl ui-fw-bold ${css.center}`}>
                {cashier.name.charAt(0)}
              </div>
              <span className="ui-text-main ui-fs-lg ui-fw-bold">{cashier.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className={`ui-stack ui-gap-6 ${css.stackWelcome}`}>
          <h2 className={`ui-text-main ${css.welcome}`}>{t('lock.welcome')} {selectedProfile.name}</h2>
          <p className={`ui-text-muted ${css.welcome}`}>{t('lock.enterPin')}</p>
          <input type="password" maxLength="4" autoFocus value={pinAttempt} onChange={(e) => setPinAttempt(e.target.value)} onKeyDown={handlePinKeyDown} className={`ui-input ui-r-sm${phoneError ? ' input-error-shake' : ''} ui-fs-2xl ${css.input}`} />
          <div className={`ui-flex ui-gap-4 ${css.rowBtnBack}`}>
            <button onClick={() => { setSelectedProfile(null); setPinAttempt(''); }} className={`ui-btn ui-btn--outline ui-flex-1 ui-text-muted ui-fs-md ${css.btnBack}`}>{t('lock.btnBack')}</button>
            <button onClick={handleUnlockSubmit} className={`ui-btn ui-btn--solid ui-fs-md ${css.btnUnlock}`}>{t('lock.btnUnlock')}</button>
          </div>
        </div>
      )}

      {/* Centered Admin Button at the bottom */}
      {!hideAdminBtn && (
        <div className={css.boxAdmin}>
          <button
            onClick={() => navigate('/admin')}
            className={`ui-btn ui-btn--solid ui-btn--pill ${css.admin}`}

          >
            {t('menuArea.admin')}
          </button>
        </div>
      )}
    </div>
  );
}

export default LockScreen;