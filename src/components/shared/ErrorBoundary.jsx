import React from 'react';
import { Icon } from '@iconify/react';
import { reportError } from '../../utils/reportError';
import css from './ErrorBoundary.module.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    // Track if an error occurred, and what the error was
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render shows the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("🛑 TinyPOS Error Caught by Boundary:", error, errorInfo);
    // Forward to the error sink so a render crash is visible off-device.
    reportError('error-boundary', error, { componentStack: errorInfo?.componentStack });
  }

  handleReload = () => {
    // A simple refresh completely resets the React memory state,
    // but leaves Dexie.js (the cart) perfectly intact!
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // THE FALLBACK UI
      return (
        <div className={`ui-center ${css.center}`}>
          <div className={`fade-in ui-r-xl ${css.box}`}>
            <div className={`ui-r-xl ui-center ${css.center2}`}>
              <Icon icon="lucide:monitor-x" className={css.Icon} />
            </div>
            
            <h2 className={`ui-fs-2xl ui-fw-heavy ${css.title}`}>
              ¡Uy! Algo salió mal.
            </h2>
            
            <p className={`ui-fs-md ${css.text}`}>
              The register encountered an unexpected error. <strong>Don't worry, your current order is safely saved on this device.</strong>
            </p>
            
            {/* We show the exact error in a little code block so you can debug it later! */}
            <div className={`ui-r-md ${css.box2}`}>
              <code className={`ui-fs-sm ${css.code}`}>
                {this.state.error?.toString() || "Unknown Rendering Error"}
              </code>
            </div>

            <button 
              onClick={this.handleReload} 
              className={`ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${css.center3}`}
              onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
              onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <Icon icon="lucide:refresh-cw" />
              Reload Register
            </button>
          </div>
        </div>
      );
    }

    // If there is no error, just render the app normally!
    return this.props.children; 
  }
}

export default ErrorBoundary;