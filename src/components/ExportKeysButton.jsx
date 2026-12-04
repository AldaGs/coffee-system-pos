import React from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { useDialog } from '../hooks/useDialog';
import css from './ExportKeysButton.module.css';

export default function ExportKeysButton() {
  const { t } = useTranslation();
  const { showAlert } = useDialog();

  const handleExport = () => {
    const url = localStorage.getItem('tinypos_supabase_url');
    const key = localStorage.getItem('tinypos_supabase_anon_key');

    if (!url || !key) {
      showAlert(t('settings.alertNoConnectionTitle'), t('settings.alertNoConnectionDesc'));
      return;
    }

    const data = JSON.stringify({ url, key });
    const encoded = btoa(data);
    const blob = new Blob([encoded], { type: "text/plain" });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "my-shop-keys.tiny";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`ui-r-md ${css.boxDeviceProvisioning}`}>
      <h3 className={css.deviceProvisioning}>{t('settings.deviceProvisioning')}</h3>
      <p className={`ui-fs-sm ${css.deviceProvisioningDesc}`}>
        {t('settings.deviceProvisioningDesc')}
      </p>

      <button
        onClick={handleExport}
        className={`ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.btnDownloadKeys}`}
      >
        <span>⬇️</span> {t('settings.btnDownloadKeys')}
      </button>
    </div>
  );
}
