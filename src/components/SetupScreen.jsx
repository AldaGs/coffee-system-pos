import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useProvisioning } from './setup/useProvisioning';
import { SETUP_CSS, styles } from './setup/setupStyles';
import AuthorizeStep from './setup/AuthorizeStep';
import ProjectStep from './setup/ProjectStep';
import AdminStep from './setup/AdminStep';

// Cloud setup: a new install (pick/create project → admin account) or linking
// this device to an existing store (pick project). Both start with Supabase OAuth.
export default function SetupScreen({ initialMode, onBack, onComplete, onShowGuide }) {
  const isConnecting = initialMode === 'connect';
  const p = useProvisioning({ onComplete });
  const [installStep, setInstallStep] = useState(1); // 1 = project, 2 = admin

  const isFullScreenLoading = p.loading && (p.loadingStep || isConnecting);
  const projectReady = p.selectedProject
    && !(p.createdProject && p.provisionStatus !== 'ready')
    && !(p.createMode && !p.createdProject);

  return (
    <>
      <style>{SETUP_CSS}</style>

      <div style={styles.page}>
        <div className="fade-in" style={styles.card}>
          {p.alert.show && <Toast alert={p.alert} />}

          <button type="button" onClick={onBack} className="setup-back" style={styles.backBtn}>
            <Icon icon="lucide:arrow-left" /> Volver
          </button>

          {isFullScreenLoading ? (
            <LoadingView step={p.loadingStep} />
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <div style={styles.iconBubble}>
                  <Icon icon={isConnecting ? 'lucide:plug-zap' : 'lucide:sparkles'} />
                </div>
                <h2 style={styles.title}>{isConnecting ? 'Vincular Dispositivo' : 'Instalación Automática'}</h2>
                <p style={styles.subtitle}>
                  {isConnecting
                    ? 'Autoriza con Supabase y elige el proyecto existente al que quieres vincular este dispositivo.'
                    : 'Autoriza a tinypos y configuraremos tu base de datos en segundos.'}
                </p>
              </div>

              {!p.authorized && <AuthorizeStep initialMode={initialMode} isConnecting={isConnecting} onShowGuide={onShowGuide} />}

              {p.authorized && (
                <form onSubmit={isConnecting ? p.handleConnect : p.handleInstall} className="ui-stack ui-gap-5">
                  {!isConnecting && (
                    <div className="ui-flex ui-gap-3" style={{ justifyContent: 'center', marginBottom: '4px' }}>
                      {[1, 2].map((s) => (
                        <span key={s} className="ui-r-xxs" style={{ width: '32px', height: '5px', background: installStep >= s ? 'var(--brand-color)' : 'var(--border)' }} />
                      ))}
                    </div>
                  )}

                  {(isConnecting || installStep === 1) && <ProjectStep isConnecting={isConnecting} p={p} />}
                  {!isConnecting && installStep === 2 && <AdminStep p={p} />}

                  {isConnecting ? (
                    <button type="submit" disabled={p.loading || !p.selectedProject} className="setup-success-cta" style={{ ...styles.successBtn, marginTop: '4px' }}>
                      <Icon icon="lucide:log-in" width="20" />
                      <span>Acceder a tinypos</span>
                    </button>
                  ) : installStep === 1 ? (
                    <button type="button" onClick={() => { if (projectReady) setInstallStep(2); }} disabled={p.loading || !projectReady} className="setup-success-cta" style={{ ...styles.successBtn, marginTop: '4px' }}>
                      <Icon icon="lucide:arrow-right" width="20" />
                      <span>Continuar</span>
                    </button>
                  ) : (
                    <>
                      <button type="submit" disabled={p.loading} className="setup-success-cta" style={{ ...styles.successBtn, marginTop: '4px' }}>
                        <Icon icon="lucide:rocket" width="20" />
                        <span>Instalar tinypos</span>
                      </button>
                      {!p.loading && (
                        <button type="button" onClick={() => setInstallStep(1)} className="ui-center ui-gap-2 ui-text-muted ui-fs-sm ui-clickable" style={{ background: 'transparent', border: 'none', padding: '6px' }}>
                          <Icon icon="lucide:arrow-left" /> Volver
                        </button>
                      )}
                    </>
                  )}
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Toast({ alert }) {
  const isError = alert.type === 'error';
  return (
    <div
      className="setup-toast ui-r-md ui-row ui-gap-4 ui-fs-sm ui-fw-bold"
      style={{
        position: 'absolute',
        top: '-14px',
        left: '50%',
        transform: 'translateX(-50%)',
        minWidth: '260px',
        maxWidth: '90%',
        padding: '12px 16px',
        background: isError ? 'var(--color-danger)' : 'var(--color-success)',
        color: '#fff',
        boxShadow: '0 12px 28px rgba(0,0,0,0.18)',
        zIndex: 10
      }}
    >
      <Icon icon={isError ? 'lucide:alert-triangle' : 'lucide:check-circle-2'} width="18" />
      <span className="ui-flex-1">{alert.message}</span>
    </div>
  );
}

function LoadingView({ step }) {
  return (
    <div className="ui-stack ui-gap-7" style={{ alignItems: 'center', justifyContent: 'center', padding: '40px 8px 16px', textAlign: 'center' }}>
      <div className="spinner" />
      <div>
        <h3 className="ui-text-main ui-fs-lg ui-fw-bold" style={{ margin: '0 0 6px 0' }}>Trabajando…</h3>
        <p className="setup-loading-text ui-text-muted ui-fs-md" style={{ margin: 0, minHeight: '1.2em' }}>
          {step || 'Un momento…'}
        </p>
      </div>
    </div>
  );
}
