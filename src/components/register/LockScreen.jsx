import { useTranslation } from '../../hooks/useTranslation';
import { useNavigate } from 'react-router-dom';

function LockScreen({ posSettings, cashiers, selectedProfile, setSelectedProfile, pinAttempt, setPinAttempt, handlePinKeyDown, phoneError, handleUnlockSubmit }) {
  // In strict-admin mode there's no active cashier yet on this screen, so we
  // can't authorize entering /admin. Users must unlock as an admin first.
  const hideAdminBtn = !!posSettings?.strictAdminAccess;
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="ui-stack" style={{ position: 'relative', height: '100dvh', width: '100vw', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <h1 className="ui-text-brand ui-fs-md" style={{ marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '2px' }}>{posSettings?.name || "Register"}</h1>
      <h2 className="ui-text-main" style={{ marginBottom: '40px', marginTop: 0 }}>{t('lock.who')}</h2>

      {!selectedProfile ? (
        <div className="ui-flex ui-wrap ui-gap-6" style={{ justifyContent: 'center' }}>
          {cashiers.map(cashier => (
            <button key={cashier.id} onClick={() => setSelectedProfile(cashier)} className="ui-btn ui-r-lg ui-gap-4" style={{ height: '120px', width: '120px', borderColor: 'transparent', background: 'var(--bg-surface)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', flexDirection: 'column', transition: 'transform 0.1s' }} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'} onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}>
              <div className="ui-r-pill ui-center ui-fs-xl ui-fw-bold" style={{ height: '50px', width: '50px', background: 'var(--brand-color)', color: 'white' }}>
                {cashier.name.charAt(0)}
              </div>
              <span className="ui-text-main ui-fs-lg ui-fw-bold">{cashier.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="ui-stack ui-gap-6" style={{ alignItems: 'center' }}>
          <h2 className="ui-text-main" style={{ margin: 0 }}>{t('lock.welcome')} {selectedProfile.name}</h2>
          <p className="ui-text-muted" style={{ margin: 0 }}>{t('lock.enterPin')}</p>
          <input type="password" maxLength="4" autoFocus value={pinAttempt} onChange={(e) => setPinAttempt(e.target.value)} onKeyDown={handlePinKeyDown} className={`ui-input ui-r-sm${phoneError ? ' input-error-shake' : ''} ui-fs-2xl`} style={{ padding: '15px', width: '150px', textAlign: 'center', letterSpacing: '8px', background: 'var(--bg-surface)' }} />
          <div className="ui-flex ui-gap-4" style={{ width: '100%' }}>
            <button onClick={() => { setSelectedProfile(null); setPinAttempt(''); }} className="ui-btn ui-btn--outline ui-flex-1 ui-text-muted ui-fs-md" style={{ padding: '15px' }}>{t('lock.btnBack')}</button>
            <button onClick={handleUnlockSubmit} className="ui-btn ui-btn--solid ui-fs-md" style={{ flex: 2, padding: '15px' }}>{t('lock.btnUnlock')}</button>
          </div>
        </div>
      )}

      {/* Centered Admin Button at the bottom */}
      {!hideAdminBtn && (
        <div style={{ position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)' }}>
          <button
            onClick={() => navigate('/admin')}
            className="ui-btn ui-btn--solid ui-btn--pill"
            style={{ width: 'calc(100vw - 200px)', maxWidth: '500px', padding: '16px' }}
          >
            {t('menuArea.admin')}
          </button>
        </div>
      )}
    </div>
  );
}

export default LockScreen;