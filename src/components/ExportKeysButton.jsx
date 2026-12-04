import React from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { useDialog } from '../hooks/useDialog';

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
    <div className="ui-r-md" style={{ padding: '20px', border: '1px solid #eee', backgroundColor: '#f8f9fa', marginBottom: '20px' }}>
      <h3 style={{ margin: '0 0 8px 0', color: '#2c3e50' }}>{t('settings.deviceProvisioning')}</h3>
      <p className="ui-fs-sm" style={{ color: '#666', marginBottom: '16px' }}>
        {t('settings.deviceProvisioningDesc')}
      </p>

      <button
        onClick={handleExport}
        className="ui-r-sm ui-row ui-gap-3 ui-fw-bold ui-clickable" style={{
          padding: '12px 24px',
          backgroundColor: '#3498db',
          color: 'white',
          border: 'none'
        }}
      >
        <span>⬇️</span> {t('settings.btnDownloadKeys')}
      </button>
    </div>
  );
}
