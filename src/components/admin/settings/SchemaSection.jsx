import { APP_SCHEMA_VERSION } from '../../../utils/schemaVersion';
import { Icon } from '@iconify/react';
import { isLocalMode } from '../../../utils/appMode';
import { useTranslation } from '../../../hooks/useTranslation';

export function SchemaSection({ dbVersion, isUnknown, isUpToDate, schemaBtnRef, schemaUpdateError, schemaUpdating, startSchemaUpdate }) {
  const { t } = useTranslation();
  return (
    <>
    {/* --- SCHEMA MAINTENANCE: brings the tenant's Supabase project up to
        the schema version this build of the app expects. Idempotent and
        safe to re-run. Cloud-only — hidden in local ('guest') mode. --- */}
    {!isLocalMode() && (
    <div className="ui-sep-t" style={{ paddingTop: '20px' }}>
      <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg" style={{ margin: '0 0 16px 0' }}>
        <Icon icon="lucide:database-zap" style={{ color: 'var(--brand-color)' }} />
        {t('settings.schemaUpdateTitle')}
      </h3>

      <div className="ui-border ui-r-md ui-flex ui-gap-5" style={{ alignItems: 'flex-start', padding: '12px 14px', background: 'var(--bg-main)' }}>
        <div className="ui-r-md ui-center ui-shrink-0 ui-text-brand" style={{ width: '36px', height: '36px', background: 'var(--bg-surface)' }}>
          <Icon icon={isUpToDate ? 'lucide:check-circle-2' : 'lucide:arrow-up-circle'} />
        </div>
        <div className="ui-grow">
          <div className="ui-text-main ui-fs-md ui-fw-heavy">
            {dbVersion === null
              ? t('settings.schemaUpdateChecking')
              : isUnknown
                ? t('settings.schemaUpdateUnknown')
                : isUpToDate
                  ? t('settings.schemaUpdateUpToDate')
                  : t('settings.schemaUpdateAvailable')}
          </div>
          <div className="ui-text-muted ui-fs-sm" style={{ marginTop: '2px', lineHeight: 1.4 }}>
            {t('settings.schemaUpdateVersions')
              .replace('{installed}', dbVersion === null ? '…' : dbVersion)
              .replace('{latest}', APP_SCHEMA_VERSION)}
          </div>
          {schemaUpdateError && (
            <div className="ui-row ui-gap-2 ui-fs-sm" style={{ marginTop: '8px', color: '#c0392b' }}>
              <Icon icon="lucide:alert-circle" />
              <span>{schemaUpdateError}</span>
            </div>
          )}
        </div>
        <button
          type="button"
          ref={schemaBtnRef}
          onClick={startSchemaUpdate}
          disabled={schemaUpdating || dbVersion === null}
          className="ui-r-md ui-row ui-gap-3 ui-shrink-0 ui-fs-sm ui-fw-bold" style={{
            padding: '10px 14px',
            background: 'var(--brand-color)',
            color: 'white',
            border: 'none',
            cursor: (schemaUpdating || dbVersion === null) ? 'not-allowed' : 'pointer',
            opacity: (schemaUpdating || dbVersion === null) ? 0.6 : 1
          }}
        >
          <Icon
            icon={schemaUpdating ? 'lucide:loader-2' : 'lucide:database-zap'}
            style={{ animation: schemaUpdating ? 'spin 1s linear infinite' : 'none' }}
          />
          {schemaUpdating ? t('settings.schemaUpdating') : t('settings.schemaUpdateBtn')}
        </button>
      </div>
    </div>
    )}
    </>
  );
}
