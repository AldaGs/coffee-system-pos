import { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';
import { useTranslation } from '../../hooks/useTranslation';
import { formatForDisplay } from '../../utils/moneyUtils';
import { calculateItemizedTaxBreakdown } from '../../utils/posMath';
import { numeroALetras } from '../../utils/numeroALetras';
import InfoTip from '../shared/InfoTip';

function ReceiptSettingsTab({ receiptForm, setReceiptForm, handleLogoUpload, handleSaveReceipt }) {
  const { t } = useTranslation();

  // Sample carries ivaTreatment so the preview demonstrates the same per-item
  // carve-out the real ticket uses: prepared drinks are taxed, the to-go pastry
  // (unprepared food) is zero-rated — so the IVA line reflects only the taxable mix.
  const previewItems = [
    { emoji: '☕', name: 'Americano', qty: 1, basePrice: 4500, selectedModifiers: [], ivaTreatment: 'iva16' },
    { emoji: '🥛', name: 'Flat White', qty: 1, basePrice: 5500, selectedModifiers: [{ name: 'Oat milk', price: 500 }], ivaTreatment: 'iva16' },
    { emoji: '🥐', name: 'Croissant', qty: 1, basePrice: 3500, selectedModifiers: [], ivaTreatment: 'tasa0' },
  ];
  const previewTotal = previewItems.reduce((sum, it) => {
    const modSum = (it.selectedModifiers || []).reduce((s, m) => s + (m.price || 0), 0);
    return sum + (it.basePrice + modSum) * (it.qty || 1);
  }, 0);
  const previewTaxInfo = receiptForm.enableTaxBreakdown
    ? calculateItemizedTaxBreakdown(previewItems, previewTotal, receiptForm.taxRate || 16)
    : null;
  const previewNow = new Date();

  // --- QR preview on the receipt mock ---
  const previewQrRef = useRef(null);
  useEffect(() => {
    if (!previewQrRef.current) return;
    if (!receiptForm.showCfdiQr) return;
    QRCode.toCanvas(previewQrRef.current, 'https://example.com/cfdi/preview', {
      width: 120, margin: 1, errorCorrectionLevel: 'L',
      color: { dark: '#111', light: '#ffffff' },
    }).catch(console.error);
  }, [receiptForm.showCfdiQr]);

  return (
    <div className="admin-section fade-in">
      <div className="admin-section-header" style={{ marginBottom: '40px' }}>
        <h1 className="ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: 0 }}>{t('receipt.title')}{' '}<InfoTip text={t('pageInfo.receipt')} section="receipt" /></h1>
        <p className="ui-text-muted ui-fs-lg" style={{ margin: '4px 0 0 0' }}>{t('receipt.subtitle')}</p>
      </div>

      <div className="admin-grid-responsive ui-gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', alignItems: 'flex-start' }}>

        <div className="ui-card ui-stack ui-gap-7">

          <div className="ui-stack ui-gap-4">
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:image" style={{ color: 'var(--brand-color)' }} />
              {t('receipt.logoLabel')}
            </label>
            <div className="ui-r-lg" style={{ padding: '20px', border: '1px dashed var(--border)', textAlign: 'center', background: 'var(--bg-main)' }}>
              <input type="file" accept="image/png" id="receipt-logo" onChange={handleLogoUpload} style={{ display: 'none' }} />
              <label htmlFor="receipt-logo" className="ui-stack ui-gap-3 ui-clickable" style={{ alignItems: 'center' }}>
                <Icon icon="lucide:upload-cloud" style={{ fontSize: '2rem', color: 'var(--brand-color)', opacity: 0.5 }} />
                <span className="ui-text-muted ui-fw-bold">{t('receipt.logoHelp') || 'Upload transparent PNG'}</span>
              </label>
            </div>
            {receiptForm.logo && (
              <button onClick={() => setReceiptForm({ ...receiptForm, logo: null })} className="ui-r-sm ui-row ui-gap-1 ui-fs-sm ui-fw-bold ui-clickable" style={{ alignSelf: 'flex-start', background: 'rgba(231, 76, 60, 0.05)', border: 'none', color: '#e74c3c', padding: '6px 12px' }}>
                <Icon icon="lucide:trash-2" />
                {t('receipt.removeLogo')}
              </button>
            )}
          </div>

          <div className="ui-stack ui-gap-3">
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:type" style={{ color: 'var(--brand-color)' }} />
              {t('receipt.headerLabel')}
            </label>
            <input type="text" value={receiptForm.header} onChange={(e) => setReceiptForm({ ...receiptForm, header: e.target.value })} className="ui-border ui-r-md ui-text-main ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }} />
          </div>

          <div className="ui-stack ui-gap-3">
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:map-pin" style={{ color: 'var(--brand-color)' }} />
              {t('receipt.subheaderLabel')}
            </label>
            <input type="text" value={receiptForm.subheader} onChange={(e) => setReceiptForm({ ...receiptForm, subheader: e.target.value })} className="ui-border ui-r-md ui-text-main ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }} />
          </div>

          <div className="ui-stack ui-gap-3">
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:message-square-text" style={{ color: 'var(--brand-color)' }} />
              {t('receipt.footerLabel')}
            </label>
            <textarea rows="3" value={receiptForm.footer} onChange={(e) => setReceiptForm({ ...receiptForm, footer: e.target.value })} className="ui-border ui-r-md ui-text-main ui-fw-bold" style={{ padding: '14px', fontFamily: 'inherit', background: 'var(--bg-main)', outline: 'none', resize: 'vertical' }} />
          </div>

          <div className="ui-sep-t" style={{ paddingTop: '24px', marginTop: '8px' }}>
            <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '20px' }}>
              <Icon icon="lucide:percent" style={{ color: 'var(--brand-color)' }} />
              {t('receipt.taxSection')}
            </h3>

            <div className="ui-stack ui-gap-5">
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-main ui-fw-bold">{t('receipt.enableTaxLabel')}</label>
                <select value={receiptForm.enableTaxBreakdown || false} onChange={(e) => setReceiptForm({ ...receiptForm, enableTaxBreakdown: e.target.value === 'true' })} className="ui-border ui-r-md ui-text-main ui-fw-bold ui-clickable" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}>
                  <option value={false}>{t('receipt.taxNo')}</option>
                  <option value={true}>{t('receipt.taxYes')}</option>
                </select>
                <small className="ui-text-muted" style={{ fontStyle: 'italic' }}>{t('receipt.taxHelp')}{' '}<InfoTip text={t('receipt.taxInfo')} section="receipt" /></small>
              </div>

              {receiptForm.enableTaxBreakdown && (
                <div className="fade-in ui-stack ui-gap-3">
                  <label className="ui-text-main ui-fw-bold">{t('receipt.taxRateLabel')}</label>
                  <div style={{ position: 'relative' }}>
                    <input type="number" value={receiptForm.taxRate || 16} onChange={(e) => setReceiptForm({ ...receiptForm, taxRate: parseFloat(e.target.value) || 0 })} className="ui-border ui-r-md ui-text-main ui-fw-bold" style={{ width: '100%', padding: '14px', background: 'var(--bg-main)', outline: 'none' }} />
                    <span className="ui-text-muted ui-fw-bold" style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)' }}>%</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="ui-sep-t" style={{ paddingTop: '24px', marginTop: '8px' }}>
            <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '20px' }}>
              <Icon icon="lucide:file-text" style={{ color: 'var(--brand-color)' }} />
              {t('receipt.cfdiSection')}
            </h3>

            <div className="ui-stack ui-gap-5">
              {/* Toggle: CFDI QR */}
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-main ui-fw-bold">{t('receipt.showCfdiQr')}</label>
                <select value={receiptForm.showCfdiQr || false} onChange={(e) => setReceiptForm({ ...receiptForm, showCfdiQr: e.target.value === 'true' })} className="ui-border ui-r-md ui-text-main ui-fw-bold ui-clickable" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}>
                  <option value={false}>{t('receipt.cfdiQrNo')}</option>
                  <option value={true}>{t('receipt.cfdiQrYes')}</option>
                </select>
                <small className="ui-text-muted" style={{ fontStyle: 'italic' }}>{t('receipt.cfdiQrHelp')}</small>
              </div>

              {/* Toggle: Fiscal Disclaimer */}
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-main ui-fw-bold">{t('receipt.showDisclaimer')}</label>
                <select value={receiptForm.showFiscalDisclaimer || false} onChange={(e) => setReceiptForm({ ...receiptForm, showFiscalDisclaimer: e.target.value === 'true' })} className="ui-border ui-r-md ui-text-main ui-fw-bold ui-clickable" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}>
                  <option value={false}>{t('receipt.disclaimerNo')}</option>
                  <option value={true}>{t('receipt.disclaimerYes')}</option>
                </select>
                <small className="ui-text-muted" style={{ fontStyle: 'italic' }}>{t('receipt.disclaimerHelp')}</small>
              </div>

              {/* Editable disclaimer text — only shown when toggle is on */}
              {receiptForm.showFiscalDisclaimer && (
                <div className="fade-in ui-stack ui-gap-3">
                  <label className="ui-text-main ui-fw-bold">{t('receipt.disclaimerLabel')}</label>
                  <input type="text" value={receiptForm.fiscalDisclaimer || ''} onChange={(e) => setReceiptForm({ ...receiptForm, fiscalDisclaimer: e.target.value })} className="ui-border ui-r-md ui-text-main ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }} />
                </div>
              )}
            </div>
          </div>

          <button onClick={handleSaveReceipt} className="ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable" style={{ padding: '16px', background: '#27ae60', color: 'white', border: 'none', marginTop: '10px', boxShadow: '0 8px 20px rgba(39, 174, 96, 0.2)' }}>
            <Icon icon="lucide:save" />
            {t('receipt.btnSave')}
          </button>
        </div>

        {/* LIVE PREVIEW SECTION */}
        <div className="ui-card ui-stack" style={{ alignItems: 'center', height: 'fit-content' }}>
          <h3 className="ui-sep-b ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, alignSelf: 'flex-start', width: '100%', paddingBottom: '16px', marginBottom: '24px' }}>
            <Icon icon="lucide:eye" style={{ color: 'var(--brand-color)' }} />
            {t('receipt.previewTitle')}
          </h3>
          <div className="ui-r-xxs ui-fs-sm" style={{ width: '300px', background: 'white', padding: '20px', color: 'black', fontFamily: 'Courier New, Courier, monospace', lineHeight: '1.2', border: '1px solid #ddd', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
              {receiptForm.logo && (
                <img src={receiptForm.logo} alt={t('receipt.logoAlt')} style={{ maxWidth: '150px', maxHeight: '80px', marginBottom: '10px' }} />
              )}
              <h2 className="ui-fs-lg" style={{ margin: '0 0 5px 0' }}>{receiptForm.header || ''}</h2>
              {receiptForm.subheader && (
                <p className="ui-fs-xs" style={{ margin: '0', whiteSpace: 'pre-line' }}>{receiptForm.subheader}</p>
              )}
            </div>

            <div style={{ borderTop: '1px dashed black', margin: '10px 0' }}></div>

            <div className="ui-fs-xs" style={{ margin: '10px 0' }}>
              <div className="ui-flex ui-spread">
                <span>Ticket: #PREVIEW</span>
                <span>{previewNow.toLocaleDateString()}</span>
              </div>
              <div>{previewNow.toLocaleTimeString()}</div>
            </div>

            <div style={{ borderTop: '1px dashed black', margin: '10px 0' }}></div>

            <div>
              {previewItems.map((item, idx) => {
                const qty = item.qty || 1;
                const itemNameWithEmoji = `${item.emoji || '•'} ${item.name}`;
                return (
                  <div key={idx} style={{ marginBottom: '8px' }}>
                    <div className="ui-flex ui-spread">
                      <span>{qty > 1 ? `${itemNameWithEmoji} x${qty}` : itemNameWithEmoji}</span>
                      <span>{formatForDisplay(item.basePrice * qty)}</span>
                    </div>
                    {(item.selectedModifiers || []).map((mod, midx) => (
                      <div key={midx} className="ui-flex ui-spread ui-fs-xs" style={{ paddingLeft: '10px' }}>
                        <span>+ {mod.name}</span>
                        <span>{mod.price > 0 ? `+${formatForDisplay(mod.price)}` : ''}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            <div style={{ borderTop: '1px dashed black', margin: '10px 0' }}></div>

            {previewTaxInfo && (
              <>
                <div className="ui-flex ui-spread">
                  <span>Subtotal</span>
                  <span>{formatForDisplay(previewTaxInfo.subtotal)}</span>
                </div>
                <div className="ui-flex ui-spread">
                  <span>{receiptForm.taxLabel || 'IVA'} ({receiptForm.taxRate || 16}%)</span>
                  <span>{formatForDisplay(previewTaxInfo.tax)}</span>
                </div>
              </>
            )}

            <div className="ui-flex ui-gap-4 ui-fs-xl ui-fw-bold" style={{ justifyContent: 'center', marginTop: '15px', borderTop: '1px solid black', paddingTop: '10px' }}>
              <span>TOTAL</span>
              <span>{formatForDisplay(previewTotal)}</span>
            </div>

            <div className="ui-fw-bold" style={{ textAlign: 'center', fontSize: '10px', marginTop: '5px', textTransform: 'uppercase' }}>
              {numeroALetras(previewTotal)}
            </div>

            <div style={{ borderTop: '1px dashed black', margin: '10px 0' }}></div>

            <div className="ui-fs-xs" style={{ textAlign: 'center', marginTop: '20px', fontStyle: 'italic' }}>
              <p>{receiptForm.footer || '¡Gracias por su compra!'}</p>
            </div>

            {receiptForm.showCfdiQr && (
              <div style={{ textAlign: 'center', marginTop: '10px' }}>
                <canvas ref={previewQrRef} style={{ maxWidth: '120px', maxHeight: '120px' }} />
              </div>
            )}

            {receiptForm.showFiscalDisclaimer && receiptForm.fiscalDisclaimer && (
              <div className="ui-fw-bold" style={{ textAlign: 'center', marginTop: '8px', fontSize: '10px', color: '#555' }}>
                {receiptForm.fiscalDisclaimer}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default ReceiptSettingsTab;