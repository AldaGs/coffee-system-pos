import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/ui.css' // tokens + ui- classes first, so app-specific rules can override
import './index.css'
import './utils/icons' // Pre-load icons for offline use
import App from './App.jsx'
import { DialogProvider } from './contexts/DialogContext.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { ToastStackProvider, ToastStack } from './components/ui/arc'
import ErrorBoundary from './components/shared/ErrorBoundary.jsx'
import { installGlobalErrorReporting } from './utils/reportError'

// Getting here means the app bundle loaded fine, so clear any one-shot
// stale-chunk reload guard and start capturing uncaught errors globally.
try { sessionStorage.removeItem('tinypos_chunk_reload'); } catch { /* ignore */ }
installGlobalErrorReporting()

const render = () => ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <ToastStackProvider>
          <DialogProvider>
            <App />
          </DialogProvider>
          <ToastStack className="arc" position="bottom-center" label="Notificaciones" />
        </ToastStackProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>
)

// Dev only: ?demo seeds and unlocks a local demo store (see src/dev/demoStore.js).
// The import.meta.env.DEV check must stay inline so production builds drop the branch.
if (import.meta.env.DEV && new URLSearchParams(location.search).has('demo')) {
  const reset = new URLSearchParams(location.search).get('demo') === 'reset'
  import('./dev/demoStore')
    .then(({ seedDemoStore }) => seedDemoStore({ reset }))
    .catch((err) => console.error('Demo store seed failed:', err))
    .finally(() => { history.replaceState(null, '', location.pathname); render() })
} else {
  render()
}
