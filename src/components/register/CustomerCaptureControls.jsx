import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { useQrScanner } from '../../hooks/useQrScanner';
import { useNfcReader } from '../../hooks/useNfcReader';
import { parsePhoneFromScan } from '../../utils/customerCapture';
import { useFlash } from '../../hooks/useFlash';
import css from './CustomerCaptureControls.module.css';

/**
 * QR-scan and NFC-tap capture, shown beneath the manual phone entry. Both are
 * feature-detected — the buttons only appear where the browser supports them —
 * and both resolve to a 10-digit phone handed to `onCapture`, the same pipeline
 * the manual entry uses. Anything scanned that isn't a recognizable phone
 * surfaces a gentle inline error instead of silently doing nothing.
 */
function CustomerCaptureControls({ onCapture }) {
  const { t } = useTranslation();
  const [scanError, flashScanError, setScanError] = useFlash(2500);

  const handleDecoded = (raw) => {
    const phone = parsePhoneFromScan(raw);
    if (phone) {
      setScanError(false);
      onCapture(phone);
    } else {
      flashScanError();
    }
  };

  const {
    supported: qrSupported, scanning, error: qrError, videoRef, start: qrStart, stop: qrStop,
  } = useQrScanner(handleDecoded);
  const {
    supported: nfcSupported, reading, error: nfcError, start: nfcStart, stop: nfcStop,
  } = useNfcReader(handleDecoded);

  if (!qrSupported && !nfcSupported) return null;

  const chip = { className: `ui-btn ${css.chip}` };

  return (
    <div className={css.box}>
      <div className={`ui-row ui-gap-4 ${css.row}`}>
        <div className="ui-sep-t ui-flex-1" />
        <span className="ui-text-muted ui-fs-sm">{t('cap.or') || 'or'}</span>
        <div className="ui-sep-t ui-flex-1" />
      </div>

      {scanning ? (
        <div className={css.box2}>
          <div className={`ui-r-md ${css.box3}`}>
            <video ref={videoRef} className={css.video} muted playsInline />
            <div className={`ui-r-md ${css.box4}`} />
          </div>
          <button onClick={qrStop} className={`ui-btn ui-btn--block ${css.chip} ${css.chipStop}`}>
            <Icon icon="lucide:x" /> {t('cap.cancelScan') || 'Cancel'}
          </button>
        </div>
      ) : (
        <div className="ui-flex ui-gap-4">
          {qrSupported && (
            <button onClick={qrStart} {...chip}>
              <Icon icon="lucide:scan-line" className={css.Icon} />
              {t('cap.scanQr') || 'Scan QR'}
            </button>
          )}
          {nfcSupported && (
            <button onClick={reading ? nfcStop : nfcStart} {...chip}>
              <Icon icon={reading ? 'lucide:loader' : 'lucide:nfc'} className={css.Icon} />
              {reading ? (t('cap.tapNow') || 'Tap a card…') : (t('cap.tapNfc') || 'Tap NFC')}
            </button>
          )}
        </div>
      )}

      {(scanError || qrError === 'denied' || nfcError === 'denied') && (
        <p className={`ui-fs-sm ${css.text}`}>
          {qrError === 'denied' || nfcError === 'denied'
            ? (t('cap.permDenied') || 'Camera/NFC permission was denied.')
            : (t('cap.noPhone') || 'Couldn’t read a valid number from that code.')}
        </p>
      )}
    </div>
  );
}

export default CustomerCaptureControls;
