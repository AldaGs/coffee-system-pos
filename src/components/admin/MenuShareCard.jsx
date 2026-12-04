// "Tu menú público" share card. Shown in the MenusTab so the shop owner can
// grab a short URL for the customer-facing /menu page, copy it, and download
// a QR for printing.
//
// Short-URL strategy: uploads a config.json (containing the anon key) to a
// public Supabase Storage bucket ("menu"), then builds a short URL like
// /menu?p=PROJECT_REF. The PublicMenu page derives the Supabase URL from the
// ref and fetches the anon key from storage. This keeps the architecture
// stateless — no Edge Functions or alias table needed — while producing a
// ~55-char URL that QR-scans reliably.

import { useEffect, useRef, useState, useCallback } from 'react';
import QRCode from 'qrcode';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { supabase } from '../../supabaseClient';
import { readCustomDomain, persistCustomDomain, menuBaseUrl, orderBaseUrl, backfillCustomDomain } from '../../utils/customDomainSync';
import { useFlash } from '../../hooks/useFlash';
import css from './MenuShareCard.module.css';

const QR_SIZE = 180;       // rendered size in the card
const QR_DOWNLOAD_SIZE = 1024; // larger version for the downloaded PNG

// kind 'order' = the same card for the online-ordering page (/order), with its
// own custom domain whose TXT record carries ':order' so the root opens /order.
function MenuShareCard({ menuData, kind = 'menu' }) {
  const isOrder = kind === 'order';
  const page = isOrder ? 'order' : 'menu';
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const [copied, flashCopied] = useFlash(1800);
  const [error, setError] = useState(null);
  const [clipboardFailed, flashClipboardFailed] = useFlash(2400);
  const [menuUrl, setMenuUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [customDomain, setCustomDomain] = useState(() => readCustomDomain(kind));
  const [linkedDomain, setLinkedDomain] = useState(() => readCustomDomain(kind));
  const [isAddingDomain, setIsAddingDomain] = useState(false);
  const [isRemovingDomain, setIsRemovingDomain] = useState(false);
  const [domainStatus, setDomainStatus] = useState(null);
  const [isHelpOpen, setIsHelpOpen] = useState(!readCustomDomain(kind));
  const openKey = `tinypos_share_open_${kind}`;
  const [open, setOpen] = useState(() => { try { return localStorage.getItem(openKey) !== '0'; } catch { return true; } });
  const toggleOpen = () => setOpen(o => { try { localStorage.setItem(openKey, o ? '0' : '1'); } catch { /* ignore */ } return !o; });

  // Derive project ref + anon key from localStorage (written by SetupScreen).
  const supabaseUrl = localStorage.getItem('tinypos_supabase_url') || '';
  const anonKey = localStorage.getItem('tinypos_supabase_anon_key') || '';
  // Extract project ref: https://XXXXX.supabase.co → XXXXX
  const projectRef = (() => {
    try { return new URL(supabaseUrl).hostname.split('.')[0]; }
    catch { return ''; }
  })();
  const missingCreds = !projectRef || !anonKey;

  const brand = menuData?.posSettings?.brandColor || '#f28b05';
  const shopName = (menuData?.posSettings?.name || 'menu')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'menu';

  // Upload config.json with the anon key, then build the short URL.
  const generateShortUrl = useCallback(async () => {
    if (missingCreds || !supabase) return;
    setUploading(true);
    setError(null);
    try {
      // 1. Upload a config.json containing only the anon key to the public
      //    "menu" bucket. The Supabase URL is derivable from the project ref,
      //    so we only need to store the key.
      const config = JSON.stringify({ k: anonKey });
      const blob = new Blob([config], { type: 'application/json' });

      const { error: uploadError } = await supabase.storage
        .from('menu')
        .upload('config.json', blob, {
          upsert: true,
          contentType: 'application/json',
          cacheControl: '0',
        });

      if (uploadError) throw uploadError;

      // 2. Build the short URL: /menu?p=PROJECT_REF
      //    PublicMenu reads ?p, constructs the Supabase URL, and fetches
      //    the anon key from storage.
      const origin = isOrder ? orderBaseUrl() : menuBaseUrl();
      setMenuUrl(`${origin}/${page}?p=${projectRef}`);
    } catch (err) {
      console.error('MenuShareCard: config upload failed', err);
      setError(err.message || 'Error uploading config');
      // Still show the short link: config.json from an earlier upload keeps it working.
      const origin = isOrder ? orderBaseUrl() : menuBaseUrl();
      setMenuUrl(`${origin}/${page}?p=${projectRef}`);
    } finally {
      setUploading(false);
    }
  }, [projectRef, anonKey, missingCreds, isOrder, page]);

  // On mount (and whenever creds change), upload the config.
  useEffect(() => backfillCustomDomain(kind), [kind]);

  // linkedDomain: the link's base URL reads the domain, so rebuild after (un)linking.
  useEffect(() => { generateShortUrl(); }, [generateShortUrl, linkedDomain]);

  // Render the inline QR into the visible canvas once menuUrl is ready.
  useEffect(() => {
    if (!canvasRef.current || !menuUrl) return;
    QRCode.toCanvas(canvasRef.current, menuUrl, {
      width: QR_SIZE,
      margin: 1,
      errorCorrectionLevel: 'L',
      color: { dark: '#111', light: '#ffffff' }
    }).catch(err => setError(err.message));
  }, [menuUrl, open]); // open: canvas remounts on expand

  const handleAddDomain = async () => {
    if (!customDomain) return;
    setIsAddingDomain(true);
    setDomainStatus(null);
    try {
      const res = await fetch('/api/add-domain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: customDomain.trim() })
      });
      const data = await res.json();
      
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Error al agregar dominio');
      }
      
      setDomainStatus({ success: true, message: `Dominio ${data.domain} agregado con éxito.` });
      setLinkedDomain(data.domain);
      await persistCustomDomain(kind, data.domain);
      setIsHelpOpen(false);
    } catch (err) {
      setDomainStatus({ success: false, message: err.message });
    } finally {
      setIsAddingDomain(false);
    }
  };

  const handleRemoveDomain = async () => {
    setIsRemovingDomain(true);
    setDomainStatus(null);
    try {
      const res = await fetch('/api/remove-domain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: linkedDomain })
      });
      const data = await res.json();
      
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Error al remover dominio');
      }
      
      setDomainStatus({ success: true, message: `Dominio removido con éxito.` });
      setLinkedDomain('');
      setCustomDomain('');
      await persistCustomDomain(kind, '');
      setIsHelpOpen(true);
    } catch (err) {
      setDomainStatus({ success: false, message: err.message });
    } finally {
      setIsRemovingDomain(false);
    }
  };

  const handleCopy = async () => {
    if (!menuUrl) return;
    try {
      await navigator.clipboard.writeText(menuUrl);
      flashCopied();
    } catch {
      // Older WebViews / non-https without clipboard API: surface a visible
      // fallback so the user knows the auto-copy failed and can select the URL.
      flashClipboardFailed();
    }
  };

  // Render at a larger size for downloads — printers and phones look better
  // with the higher-res QR. Off-screen canvas, blob → object URL → anchor click.
  const handleDownload = async () => {
    if (!menuUrl) return;
    try {
      const dataUrl = await QRCode.toDataURL(menuUrl, {
        width: QR_DOWNLOAD_SIZE,
        margin: 2,
        errorCorrectionLevel: 'L',
        color: { dark: '#111', light: '#ffffff' }
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${page}-${shopName}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownloadSvg = async () => {
    if (!menuUrl) return;
    try {
      const svgString = await QRCode.toString(menuUrl, {
        type: 'svg',
        width: QR_DOWNLOAD_SIZE,
        margin: 2,
        errorCorrectionLevel: 'L',
        color: { dark: '#111', light: '#ffffff' }
      });
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${page}-${shopName}.svg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className={css.card}>
      <h3 className={`${css.title} ${css.title2}`} style={{ marginBottom: open ? 8 : 16 }} onClick={toggleOpen} aria-expanded={open}>
        <Icon icon="lucide:qr-code" style={{ color: brand }} />
        {isOrder ? t('oo.linkTitle') : t('share.title')}
        <Icon icon={open ? 'lucide:chevron-up' : 'lucide:chevron-down'} className={css.Icon} />
      </h3>
      {open && <p className={css.desc}>{isOrder ? t('oo.linkDesc') : t('share.desc')}</p>}

      {uploading && (
        <div className={css.uploadingBar}>
          <Icon icon="lucide:loader" className={css.Icon2} />
          <span>Generando enlace corto…</span>
        </div>
      )}

      <div className={css.row_}>
        {open && <canvas
          ref={canvasRef}
          width={QR_SIZE}
          height={QR_SIZE}
          style={{ ...qrStyle, opacity: uploading ? 0.4 : 1, transition: 'opacity 0.3s' }}
          aria-label={t('share.qrAlt')}
        />}

        <div className={css.controls}>
          {open && <label className={css.label}>{t('share.urlLabel')}</label>}
          <div className={css.urlRow}>
            <input
              readOnly
              value={uploading ? 'Generando…' : (menuUrl || '')}
              onFocus={(e) => e.target.select()}
 className={css.urlInput}
            />
            <button
              type="button"
              onClick={handleCopy}
              disabled={uploading || !menuUrl}
              className={css.button} style={{ background: brand, opacity: uploading ? 0.5 : 1 }}
              title={t('share.copy')}
            >
              <Icon icon={copied ? 'lucide:check' : 'lucide:copy'} />
              {copied ? t('share.copied') : t('share.copy')}
            </button>
          </div>

          {open && <>
          <div className={`ui-flex ui-gap-3 ${css.rowDownload}`}>
            <button
              type="button"
              onClick={handleDownload}
              disabled={uploading || !menuUrl}
              className={`${css.button} ${css.download}`} style={{ color: brand, border: `1px solid ${brand}`, opacity: uploading ? 0.5 : 1 }}
            >
              <Icon icon="lucide:image" />
              {t('share.download')} (PNG)
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={uploading || !menuUrl}
              className={`${css.button} ${css.download}`} style={{ color: brand, border: `1px solid ${brand}`, opacity: uploading ? 0.5 : 1 }}
            >
              <Icon icon="lucide:move-diagonal" />
              SVG
            </button>
          </div>

          {missingCreds && (
            <p className={css.errorText}>
              Configura las credenciales de Supabase para generar el enlace público.
            </p>
          )}
          {clipboardFailed && (
            <p className={css.errorText}>{t('share.copyFallback')}</p>
          )}
          {error && (
            <p className={css.errorText}>{error}</p>
          )}

          {/* Custom Domain Section */}
          <div className={`ui-sep-t ${css.box}`}>
            <label className={`${css.label} ${css.label2}`}>
              <Icon icon="lucide:globe" style={{ color: brand }} />
              Dominio Personalizado
            </label>
            <p className={`ui-text-muted ui-fs-sm ${css.text}`}>
              Usa tu propio dominio (ej. {isOrder ? 'pedidos' : 'menu'}.micafe.com).
            </p>
            <div className={css.urlRow}>
              <input
                type="text"
                placeholder={`${isOrder ? 'pedidos' : 'menu'}.micafe.com`}
                value={customDomain}
                onChange={e => setCustomDomain(e.target.value)}
                readOnly={!!linkedDomain}
                className={css.urlInput} style={{ opacity: linkedDomain ? 0.7 : 1 }}
              />
              {linkedDomain ? (
                <button
                  type="button"
                  onClick={handleRemoveDomain}
                  disabled={isRemovingDomain}
                  className={`${css.button} ${css.btn}`} style={{ opacity: isRemovingDomain ? 0.5 : 1 }}
                >
                  {isRemovingDomain ? (
                    <Icon icon="lucide:loader" className={css.Icon3} />
                  ) : (
                    <Icon icon="lucide:trash" />
                  )}
                  Desvincular
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAddDomain}
                  disabled={isAddingDomain || !customDomain}
                  className={css.button} style={{ background: brand, opacity: (isAddingDomain || !customDomain) ? 0.5 : 1 }}
                >
                  {isAddingDomain ? (
                    <Icon icon="lucide:loader" className={css.Icon3} />
                  ) : (
                    <Icon icon="lucide:plus" />
                  )}
                  Vincular
                </button>
              )}
            </div>
            {domainStatus && (
              <p className={`ui-fs-sm ${css.text2} ${(domainStatus.success) ? css.textOn : css.textOff}`}>
                {domainStatus.message}
              </p>
            )}

            <button 
               type="button" 
               onClick={() => setIsHelpOpen(!isHelpOpen)}
               className={`ui-row ui-gap-2 ui-text-muted ui-fs-sm ui-clickable ${css.row}`}
            >
              <Icon icon={isHelpOpen ? "lucide:chevron-up" : "lucide:chevron-down"} />
              {isHelpOpen ? "Ocultar instrucciones DNS" : "Mostrar instrucciones DNS"}
            </button>

            {isHelpOpen && (
              <div className={`ui-r-md ui-border ${css.box2}`}>
              <p className={`ui-text-main ui-fs-sm ui-fw-bold ${css.text3}`}>Ayuda: Registros DNS</p>
              <p className={`ui-text-muted ui-fs-sm ${css.text}`}>
                Configura tu DNS en tu proveedor (Hostinger, GoDaddy, etc.) según lo que quieras usar:
              </p>

              <div className={css.box3}>
                <strong className={`ui-text-main ui-fs-sm ${css.strong}`}>Opción A: Usar un Subdominio (ej. {isOrder ? 'pedidos' : 'menu'}.tu-cafe.com)</strong>
                <div className={`ui-r-sm ui-border ui-fs-sm ${css.box4}`}>
                  <strong className="ui-text-muted">Tipo</strong>
                  <strong className="ui-text-muted">Nombre</strong>
                  <strong className="ui-text-muted">Valor / Objetivo</strong>
                  
                  <code className={css.code}>CNAME</code>
                  <code className={css.code}>{isOrder ? 'pedidos' : 'menu'}</code>
                  <code className={css.code}>cname.vercel-dns.com.</code>

                  <code className={css.code}>TXT</code>
                  <code className={css.code}>_tinypos.{isOrder ? 'pedidos' : 'menu'}</code>
                  <code className={css.code}>tinypos-ref={projectRef}{isOrder ? ':order' : ''}</code>
                </div>
              </div>

              <div>
                <strong className={`ui-text-main ui-fs-sm ${css.strong}`}>Opción B: Usar el Dominio Principal (ej. tu-cafe.com)</strong>
                <div className={`ui-r-sm ui-border ui-fs-sm ${css.box4}`}>
                  <strong className="ui-text-muted">Tipo</strong>
                  <strong className="ui-text-muted">Nombre</strong>
                  <strong className="ui-text-muted">Valor / Objetivo</strong>
                  
                  <code className={css.code}>A</code>
                  <code className={css.code}>@</code>
                  <code className={css.code}>76.76.21.21</code>

                  <code className={css.code}>TXT</code>
                  <code className={css.code}>_tinypos</code>
                  <code className={css.code}>tinypos-ref={projectRef}{isOrder ? ':order' : ''}</code>
                </div>
              </div>
              </div>
            )}
          </div>
          </>}
        </div>
      </div>
    </div>
  );
}






const qrStyle = {
  width: QR_SIZE,
  height: QR_SIZE,
  borderRadius: 'var(--r-md)',
  background: 'white',
  padding: 8,
  border: '1px solid var(--border)',
  flexShrink: 0
};








export default MenuShareCard;
