import { Icon } from '@iconify/react';
function BootScreen({ logo, posSettings, loadingText }) {
  const brandName = posSettings?.name || "Registro Principal";
  const backgroundColor = posSettings?.backgroundColor || "var(--bg-main)";

  return (
    <div className="ui-stack ui-text-main" style={{ height: '100dvh', width: '100vw', backgroundColor: backgroundColor, justifyContent: 'center', alignItems: 'center', fontFamily: 'var(--font-main, system-ui)' }}>

      {/* 1. Show the Custom Logo if it exists, otherwise show the Coffee Icon */}
      {logo ? (
        <img src={logo} alt="App Logo" className="ui-r-xl" style={{ width: '120px', height: '120px', objectFit: 'contain', marginBottom: '24px' }} />
      ) : (
        <div className="ui-r-xl ui-center" style={{ width: '100px', height: '100px', background: 'var(--brand-color, #3498db)', color: 'white', fontSize: '4rem', marginBottom: '24px', boxShadow: '0 8px 25px rgba(52, 152, 219, 0.3)' }}>
          <Icon icon="lucide:coffee" />
        </div>
      )}

      {/* 2. Show the Custom Register Name */}
      <h1 className="ui-text-brand ui-fs-xl ui-fw-heavy" style={{ letterSpacing: '2px', textTransform: 'uppercase', margin: '0 0 16px 0' }}>
        {brandName}
      </h1>

      <div className="spinner"></div>

      {/* 3. The Dynamic Loading Text */}
      <p className="ui-text-main ui-fs-lg ui-fw-bold" style={{ marginTop: '24px', opacity: 0.7 }}>
        {loadingText || "Iniciando sistema..."}
      </p>
    </div>
  );
}

export default BootScreen;