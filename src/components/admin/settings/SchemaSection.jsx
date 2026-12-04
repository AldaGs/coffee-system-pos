import { APP_SCHEMA_VERSION } from '../../../utils/schemaVersion';
import { Icon } from '@iconify/react';
import { isLocalMode } from '../../../utils/appMode';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './SchemaSection.module.css';

export function SchemaSection({ dbVersion, isUnknown, isUpToDate, schemaBtnRef, schemaUpdateError, schemaUpdating, startSchemaUpdate }) {
  const { t } = useTranslation();
  return (
    <>
    {/* --- SCHEMA MAINTENANCE: brings the tenant's Supabase project up to
        the schema version this build of the app expects. Idempotent and
        safe to re-run. Cloud-only — hidden in local ('guest') mode. --- */}
    {!isLocalMode() && (
    <div className={`ui-sep-t ${css.boxSchemaUpdateTitle}`}>
      <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ${css.schemaUpdateTitle}`}>
        <Icon icon="lucide:database-zap" className={css.Icon} />
        {t('settings.schemaUpdateTitle')}
      </h3>

      <div className={`ui-border ui-r-md ui-flex ui-gap-5 ${css.row}`}>
        <div className={`ui-r-md ui-center ui-shrink-0 ui-text-brand ${css.center}`}>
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
          <div className={`ui-text-muted ui-fs-sm ${css.box}`}>
            {t('settings.schemaUpdateVersions')
              .replace('{installed}', dbVersion === null ? '…' : dbVersion)
              .replace('{latest}', APP_SCHEMA_VERSION)}
          </div>
          {schemaUpdateError && (
            <div className={`ui-row ui-gap-2 ui-fs-sm ${css.row2}`}>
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
          className={`ui-r-md ui-row ui-gap-3 ui-shrink-0 ui-fs-sm ui-fw-bold ${css.row3} ${(schemaUpdating || dbVersion === null) ? css.rowOn : css.rowOff}`}
        >
          <Icon
            icon={schemaUpdating ? 'lucide:loader-2' : 'lucide:database-zap'}
 className={`${(schemaUpdating) ? css.IconOn : css.IconOff}`}
          />
          {schemaUpdating ? t('settings.schemaUpdating') : t('settings.schemaUpdateBtn')}
        </button>
      </div>
    </div>
    )}
    </>
  );
}
