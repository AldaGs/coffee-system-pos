import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import css from './CustomerQrCard.module.css';

/**
 * A customer's personal loyalty QR — their reusable "digital card". It encodes
 * `${origin}/enroll?c=<phone>`, so the cashier's scanner reads the phone back
 * (see parsePhoneFromScan) AND a customer scanning it with a plain camera lands
 * on the public enroll page. Generated fully client-side; no network needed.
 */
function CustomerQrCard({ phone, compact = false }) {
  const { t } = useTranslation();
  const [dataUrl, setDataUrl] = useState(null);

  useEffect(() => {
    if (!phone) { setDataUrl(null); return; }
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const payload = `${origin}/enroll?c=${phone}`;
    let cancelled = false;
    QRCode.toDataURL(payload, { width: compact ? 160 : 240, margin: 1 })
      .then(url => { if (!cancelled) setDataUrl(url); })
      .catch(err => console.warn('QR generation failed:', err));
    return () => { cancelled = true; };
  }, [phone, compact]);

  if (!dataUrl) return null;

  const download = () => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `loyalty-card-${phone}.png`;
    a.click();
  };

  return (
    <div className={`ui-stack ui-gap-4 ${css.stack}`}>
      <img
        src={dataUrl}
        alt={t('card.alt') || 'Loyalty QR card'}
        className={`ui-r-md ${css.image} ${compact ? css.qrCompact : css.qrFull}`}
      />
      {!compact && (
        <button
          onClick={download}
          className={`ui-btn ui-gap-3 ui-fs-md ${css.save}`}
        >
          <Icon icon="lucide:download" /> {t('card.save') || 'Save card'}
        </button>
      )}
    </div>
  );
}

export default CustomerQrCard;
