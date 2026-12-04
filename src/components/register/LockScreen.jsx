import { useTranslation } from '../../hooks/useTranslation';
import { useNavigate } from 'react-router-dom';

function LockScreen({ posSettings, cashiers, selectedProfile, setSelectedProfile, pinAttempt, setPinAttempt, handlePinKeyDown, phoneError, handleUnlockSubmit }) {
  // In strict-admin mode there's no active cashier yet on this screen, so we
  // can't authorize entering /admin. Users must unlock as an admin first.
  const hideAdminBtn = !!posSettings?.strictAdminAccess;
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div style={{ position: 'relative', height: '100dvh', width: '100vw', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <h1 style={{ color: 'var(--brand-color)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '1rem' }}>{posSettings?.name || "Register"}</h1>
      <h2 style={{ color: 'var(--text-main)', marginBottom: '40px', marginTop: 0 }}>{t('lock.who')}</h2>

      {!selectedProfile ? (
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {cashiers.map(cashier => (
            <button key={cashier.id} onClick={() => setSelectedProfile(cashier)} className="ui-btn ui-r-lg" style={{ height: '120px', width: '120px', borderColor: 'transparent', background: 'var(--bg-surface)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', flexDirection: 'column', gap: '10px', transition: 'transform 0.1s' }} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'} onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}>
              <div className="ui-r-pill" style={{ height: '50px', width: '50px', background: 'var(--brand-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {cashier.name.charAt(0)}
              </div>
              <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{cashier.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <h2 style={{ color: 'var(--text-main)', margin: 0 }}>{t('lock.welcome')} {selectedProfile.name}</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>{t('lock.enterPin')}</p>
          <input type="password" maxLength="4" autoFocus value={pinAttempt} onChange={(e) => setPinAttempt(e.target.value)} onKeyDown={handlePinKeyDown} className={`ui-input ui-r-sm${phoneError ? ' input-error-shake' : ''}`} style={{ padding: '15px', fontSize: '2rem', width: '150px', textAlign: 'center', letterSpacing: '8px', background: 'var(--bg-surface)' }} />
          <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
            <button onClick={() => { setSelectedProfile(null); setPinAttempt(''); }} className="ui-btn ui-btn--outline" style={{ flex: 1, padding: '15px', fontSize: '1rem', color: 'var(--text-muted)' }}>{t('lock.btnBack')}</button>
            <button onClick={handleUnlockSubmit} className="ui-btn ui-btn--solid" style={{ flex: 2, padding: '15px', fontSize: '1rem' }}>{t('lock.btnUnlock')}</button>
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