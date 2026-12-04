import { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { menuBaseUrl } from '../../../utils/customDomainSync';
import { storedProjectRef } from '../../../utils/projectRef';
import QRCode from 'qrcode';
import { useTranslation } from '../../../hooks/useTranslation';
import { useFlash } from '../../../hooks/useFlash';
import { btnSecondary } from './menuShared';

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
      <div className="ui-sep-t ui-text-muted ui-fs-sm" style={{ padding: 18, background: 'var(--bg-main)' }}>
        {t('menusTab.noCredentials')}
      </div>
    );
  }

  return (
    <div className="ui-sep-t ui-row ui-wrap ui-gap-5" style={{ padding: 18, background: 'var(--bg-main)' }}>
      <canvas ref={canvasRef} className="ui-r-sm" style={{ background: 'white', padding: 4 }} />
      <div className="ui-stack ui-gap-3 ui-flex-1" style={{ minWidth: 220 }}>
        <p className="ui-text-muted ui-fs-sm ui-fw-heavy" style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {t('menusTab.directLink')}
        </p>
        <p className="ui-text-muted ui-fs-xs" style={{ margin: 0 }}>
          {t('menusTab.directLinkDesc').split('{name}').map((part, i) => i === 0 ? part : <span key={i}><strong>{menu.name}</strong>{part}</span>)}
        </p>
        <div className="ui-r-sm ui-border ui-row ui-gap-3" style={{ background: 'var(--bg-surface)', padding: '8px 10px' }}>
          <code className="ui-flex-1 ui-text-main ui-fs-xs" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link}</code>
          <button onClick={copy} style={{ ...btnSecondary, padding: '6px 10px', fontSize: '0.78rem' }}>
            <Icon icon={copied ? 'lucide:check' : 'lucide:copy'} /> {copied ? t('menusTab.copied') : t('menusTab.copy')}
          </button>
        </div>
        <div className="ui-flex ui-gap-3">
          <button onClick={downloadQr} style={{ ...btnSecondary, alignSelf: 'flex-start' }}>
            <Icon icon="lucide:image" /> PNG
          </button>
          <button onClick={downloadQrSvg} style={{ ...btnSecondary, alignSelf: 'flex-start' }}>
            <Icon icon="lucide:move-diagonal" /> SVG
          </button>
        </div>
      </div>
    </div>
  );
}
