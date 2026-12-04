// Public, backend-free loyalty enrollment. Routed at /enroll and bypasses every
// App.jsx auth/setup gate.
//
// Why no database write: `customers` is RLS-locked to authenticated devices
// (migration 001) and this is a bring-your-own-Supabase app, so there is no
// central service-role endpoint a customer's browser could safely post to.
// Instead this page just mints the customer's personal loyalty QR (their
// reusable "card") entirely client-side. The customer saves it; on their next
// visit the cashier's authenticated scan is what records them in the directory.
//
// The QR encodes `${origin}/enroll?c=<phone>`, so scanning the saved card with a
// plain camera reopens this page, and the register's scanner reads the phone
// back out (see parsePhoneFromScan). One artifact serves both flows.

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { translations } from '../utils/translations';
import { cleanPhone, isValidPhone } from '../utils/customerCapture';
import css from './PublicEnroll.module.css';

const lang = typeof navigator !== 'undefined' && navigator.language?.startsWith('es') ? 'es' : 'en';
const t = (key) => translations[lang]?.[key] || translations.en?.[key] || key;

export default function PublicEnroll() {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const prefill = cleanPhone(params.get('c') || params.get('phone') || '');

  const [phone, setPhone] = useState(prefill);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);
  const [dataUrl, setDataUrl] = useState(null);

  const valid = isValidPhone(phone);

  const generate = () => {
    if (!valid) { setError(true); return; }
    setError(false);
    setSubmitted(true);
  };

  useEffect(() => {
    if (!submitted || !valid) return;
    const origin = window.location.origin;
    const payload = `${origin}/enroll?c=${cleanPhone(phone)}`;
    let cancelled = false;
    QRCode.toDataURL(payload, { width: 260, margin: 1 })
      .then(url => { if (!cancelled) setDataUrl(url); })
      .catch(err => console.warn('QR generation failed:', err));
    return () => { cancelled = true; };
  }, [submitted, valid, phone]);

  const download = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `loyalty-card-${cleanPhone(phone)}.png`;
    a.click();
  };


  return (
    <div className={css.wrap}>
      <div className={css.card}>
        <div className={`ui-fs-3xl ${css.box}`}>☕️</div>
        <h1 className={`ui-fs-xl ${css.title}`}>{t('enroll.title')}</h1>
        <p className={`ui-fs-md ${css.text}`}>
          {submitted ? t('enroll.savedSub') : t('enroll.sub')}
        </p>

        {!submitted ? (
          <>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder={t('loy.placeholder')}
              value={phone}
              onChange={(e) => setPhone(cleanPhone(e.target.value))}
              onKeyDown={(e) => e.key === 'Enter' && generate()}
              className={`ui-r-md ui-fs-xl ${css.inputPlaceholder} ${(error) ? css.inputPlaceholderOn : css.inputPlaceholderOff}`}
            />
            {error && <p className={`ui-fs-sm ${css.invalid}`}>{t('enroll.invalid')}</p>}
            <button
              onClick={generate}
              disabled={!valid}
              className={`ui-r-md ui-fs-md ui-fw-bold ${css.btn} ${(valid) ? css.btnOn : css.btnOff}`}
            >
              {t('enroll.btn')}
            </button>
          </>
        ) : (
          <>
            {dataUrl && (
              <img
                src={dataUrl}
                alt={t('card.alt')}
                className={`ui-r-lg ${css.imageAlt}`}
              />
            )}
            <p className={`ui-fs-sm ${css.showCashier}`}>{t('enroll.showCashier')}</p>
            <button
              onClick={download}
              className={`ui-r-md ui-fs-md ui-fw-bold ui-clickable ${css.save}`}
            >
              {t('card.save')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
