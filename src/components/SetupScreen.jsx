import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useProvisioning } from './setup/useProvisioning';
import './setup/setup.css';
import AuthorizeStep from './setup/AuthorizeStep';
import ProjectStep from './setup/ProjectStep';
import AdminStep from './setup/AdminStep';
import css from './SetupScreen.module.css';
import setupCss from './setup/setupStyles.module.css';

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

      <div className={`${setupCss.page}`}>
        <div className={`fade-in ${setupCss.card}`}>
          {p.alert.show && <Toast alert={p.alert} />}

          <button type="button" onClick={onBack} className={`setup-back ${setupCss.backBtn}`}>
            <Icon icon="lucide:arrow-left" /> Volver
          </button>

          {isFullScreenLoading ? (
            <LoadingView step={p.loadingStep} />
          ) : (
            <>
              <div className={css.box}>
                <div className={`${setupCss.iconBubble}`}>
                  <Icon icon={isConnecting ? 'lucide:plug-zap' : 'lucide:sparkles'} />
                </div>
                <h2 className={`${setupCss.title}`}>{isConnecting ? 'Vincular Dispositivo' : 'Instalación Automática'}</h2>
                <p className={`${setupCss.subtitle}`}>
                  {isConnecting
                    ? 'Autoriza con Supabase y elige el proyecto existente al que quieres vincular este dispositivo.'
                    : 'Autoriza a tinypos y configuraremos tu base de datos en segundos.'}
                </p>
              </div>

              {!p.authorized && <AuthorizeStep initialMode={initialMode} isConnecting={isConnecting} onShowGuide={onShowGuide} />}

              {p.authorized && (
                <form onSubmit={isConnecting ? p.handleConnect : p.handleInstall} className="ui-stack ui-gap-5">
                  {!isConnecting && (
                    <div className={`ui-flex ui-gap-3 ${css.row}`}>
                      {[1, 2].map((s) => (
                        <span key={s} className={`ui-r-xxs ${css.text} ${(installStep >= s) ? css.textOn : css.textOff}`} />
                      ))}
                    </div>
                  )}

                  {(isConnecting || installStep === 1) && <ProjectStep isConnecting={isConnecting} p={p} />}
                  {!isConnecting && installStep === 2 && <AdminStep p={p} />}

                  {isConnecting ? (
                    <button type="submit" disabled={p.loading || !p.selectedProject} className={`setup-success-cta ${setupCss.successBtn}`} style={{ marginTop: '4px' }}>
                      <Icon icon="lucide:log-in" width="20" />
                      <span>Acceder a tinypos</span>
                    </button>
                  ) : installStep === 1 ? (
                    <button type="button" onClick={() => { if (projectReady) setInstallStep(2); }} disabled={p.loading || !projectReady} className={`setup-success-cta ${setupCss.successBtn}`} style={{ marginTop: '4px' }}>
                      <Icon icon="lucide:arrow-right" width="20" />
                      <span>Continuar</span>
                    </button>
                  ) : (
                    <>
                      <button type="submit" disabled={p.loading} className={`setup-success-cta ${setupCss.successBtn}`} style={{ marginTop: '4px' }}>
                        <Icon icon="lucide:rocket" width="20" />
                        <span>Instalar tinypos</span>
                      </button>
                      {!p.loading && (
                        <button type="button" onClick={() => setInstallStep(1)} className={`ui-center ui-gap-2 ui-text-muted ui-fs-sm ui-clickable ${css.center}`}>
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
      className={`setup-toast ui-r-md ui-row ui-gap-4 ui-fs-sm ui-fw-bold ${css.row2} ${(isError) ? css.rowOn : css.rowOff}`}

    >
      <Icon icon={isError ? 'lucide:alert-triangle' : 'lucide:check-circle-2'} width="18" />
      <span className="ui-flex-1">{alert.message}</span>
    </div>
  );
}

function LoadingView({ step }) {
  return (
    <div className={`ui-stack ui-gap-7 ${css.stack}`}>
      <div className="spinner" />
      <div>
        <h3 className={`ui-text-main ui-fs-lg ui-fw-bold ${css.title}`}>Trabajando…</h3>
        <p className={`setup-loading-text ui-text-muted ui-fs-md ${css.text2}`}>
          {step || 'Un momento…'}
        </p>
      </div>
    </div>
  );
}
