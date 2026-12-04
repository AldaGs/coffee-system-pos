import { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { menuBaseUrl } from '../../../utils/customDomainSync';
import { storedProjectRef } from '../../../utils/projectRef';
import QRCode from 'qrcode';
import { useTranslation } from '../../../hooks/useTranslation';
import { useFlash } from '../../../hooks/useFlash';
import ms from './menuShared.module.css';
import css from './MenuShareBlock.module.css';

// Per-menu deep link: /menu?p=<ref>&m=<id>. Each non-live menu gets its own
// block so a shop can print one QR per menu (Brunch QR always shows brunch
// regardless of time).
export function MenuShareBlock({ menu }) {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const [copied, flashCopied] = useFlash(1500);

  const ref = storedProjectRef();
  const link = ref ? `${menuBaseUrl()}/menu?p=${ref}&m=${menu.id}` : '';

  useEffect(() => {
    if (!canvasRef.current || !link) return;
    QRCode.toCanvas(canvasRef.current, link, {
      width: 140, margin: 1, errorCorrectionLevel: 'L',
      color: { dark: '#111', light: '#ffffff' }
    }).catch(() => {});
  }, [link]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      flashCopied();
    } catch { /* ignore */ }
  }

  async function downloadQr() {
    const big = document.createElement('canvas');
    await QRCode.toCanvas(big, link, { width: 1024, margin: 2, errorCorrectionLevel: 'L', color: { dark: '#111', light: '#ffffff' } });
    const a = document.createElement('a');
    a.href = big.toDataURL('image/png');
    a.download = `menu-${menu.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || menu.id}.png`;
    a.click();
  }

  async function downloadQrSvg() {
    const svgString = await QRCode.toString(link, { type: 'svg', width: 1024, margin: 2, errorCorrectionLevel: 'L', color: { dark: '#111', light: '#ffffff' } });
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `menu-${menu.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || menu.id}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  if (!link) {
    return (
      <div className={`ui-sep-t ui-text-muted ui-fs-sm ${css.noCredentials}`}>
        {t('menusTab.noCredentials')}
      </div>
    );
  }

  return (
    <div className={`ui-sep-t ui-row ui-wrap ui-gap-5 ${css.noCredentials}`}>
      <canvas ref={canvasRef} className={`ui-r-sm ${css.canvas}`} />
      <div className={`ui-stack ui-gap-3 ui-flex-1 ${css.stackDirectLink}`}>
        <p className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.directLink}`}>
          {t('menusTab.directLink')}
        </p>
        <p className={`ui-text-muted ui-fs-xs ${css.text}`}>
          {t('menusTab.directLinkDesc').split('{name}').map((part, i) => i === 0 ? part : <span key={i}><strong>{menu.name}</strong>{part}</span>)}
        </p>
        <div className={`ui-r-sm ui-border ui-row ui-gap-3 ${css.row}`}>
          <code className={`ui-flex-1 ui-text-main ui-fs-xs ${css.row2}`}>{link}</code>
          <button onClick={copy} className={`${ms.btnSecondary} ${css.btn}`}>
            <Icon icon={copied ? 'lucide:check' : 'lucide:copy'} /> {copied ? t('menusTab.copied') : t('menusTab.copy')}
          </button>
        </div>
        <div className="ui-flex ui-gap-3">
          <button onClick={downloadQr} className={`${ms.btnSecondary} ${css.btn2}`}>
            <Icon icon="lucide:image" /> PNG
          </button>
          <button onClick={downloadQrSvg} className={`${ms.btnSecondary} ${css.btn2}`}>
            <Icon icon="lucide:move-diagonal" /> SVG
          </button>
        </div>
      </div>
    </div>
  );
}
