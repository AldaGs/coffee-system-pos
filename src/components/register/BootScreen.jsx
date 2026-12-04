import { Icon } from '@iconify/react';
import css from './BootScreen.module.css';
function BootScreen({ logo, posSettings, loadingText }) {
  const brandName = posSettings?.name || "Registro Principal";
  const backgroundColor = posSettings?.backgroundColor || "var(--bg-main)";

  return (
    <div className={`ui-stack ui-text-main ${css.stack}`} style={{ backgroundColor: backgroundColor }}>

      {/* 1. Show the Custom Logo if it exists, otherwise show the Coffee Icon */}
      {logo ? (
        <img src={logo} alt="App Logo" className={`ui-r-xl ${css.image}`} />
      ) : (
        <div className={`ui-r-xl ui-center ${css.center}`}>
          <Icon icon="lucide:coffee" />
        </div>
      )}

      {/* 2. Show the Custom Register Name */}
      <h1 className={`ui-text-brand ui-fs-xl ui-fw-heavy ${css.h1}`}>
        {brandName}
      </h1>

      <div className="spinner"></div>

      {/* 3. The Dynamic Loading Text */}
      <p className={`ui-text-main ui-fs-lg ui-fw-bold ${css.text}`}>
        {loadingText || "Iniciando sistema..."}
      </p>
    </div>
  );
}

export default BootScreen;