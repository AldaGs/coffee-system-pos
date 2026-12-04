import { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';
import { useTranslation } from '../../hooks/useTranslation';
import { formatForDisplay } from '../../utils/moneyUtils';
import { calculateItemizedTaxBreakdown } from '../../utils/posMath';
import { numeroALetras } from '../../utils/numeroALetras';
import InfoTip from '../shared/InfoTip';
import s from './ReceiptSettingsTab.module.css';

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
      <div className={`admin-section-header ${s.boxTitle}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${s.title}`}>{t('receipt.title')}{' '}<InfoTip text={t('pageInfo.receipt')} section="receipt" /></h1>
        <p className={`ui-text-muted ui-fs-lg ${s.subtitle}`}>{t('receipt.subtitle')}</p>
      </div>

      <div className={`admin-grid-responsive ui-gap-8 ${s.boxLogoLabel}`}>

        <div className="ui-card ui-stack ui-gap-7">

          <div className="ui-stack ui-gap-4">
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:image" className={s.Icon} />
              {t('receipt.logoLabel')}
            </label>
            <div className={`ui-r-lg ${s.box}`}>
              <input type="file" accept="image/png" id="receipt-logo" onChange={handleLogoUpload} className={s.input} />
              <label htmlFor="receipt-logo" className={`ui-stack ui-gap-3 ui-clickable ${s.stack}`}>
                <Icon icon="lucide:upload-cloud" className={s.Icon2} />
                <span className="ui-text-muted ui-fw-bold">{t('receipt.logoHelp') || 'Upload transparent PNG'}</span>
              </label>
            </div>
            {receiptForm.logo && (
              <button onClick={() => setReceiptForm({ ...receiptForm, logo: null })} className={`ui-r-sm ui-row ui-gap-1 ui-fs-sm ui-fw-bold ui-clickable ${s.removeLogo}`}>
                <Icon icon="lucide:trash-2" />
                {t('receipt.removeLogo')}
              </button>
            )}
          </div>

          <div className="ui-stack ui-gap-3">
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:type" className={s.Icon} />
              {t('receipt.headerLabel')}
            </label>
            <input type="text" value={receiptForm.header} onChange={(e) => setReceiptForm({ ...receiptForm, header: e.target.value })} className={`ui-border ui-r-md ui-text-main ui-fw-bold ${s.input2}`} />
          </div>

          <div className="ui-stack ui-gap-3">
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:map-pin" className={s.Icon} />
              {t('receipt.subheaderLabel')}
            </label>
            <input type="text" value={receiptForm.subheader} onChange={(e) => setReceiptForm({ ...receiptForm, subheader: e.target.value })} className={`ui-border ui-r-md ui-text-main ui-fw-bold ${s.input2}`} />
          </div>

          <div className="ui-stack ui-gap-3">
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:message-square-text" className={s.Icon} />
              {t('receipt.footerLabel')}
            </label>
            <textarea rows="3" value={receiptForm.footer} onChange={(e) => setReceiptForm({ ...receiptForm, footer: e.target.value })} className={`ui-border ui-r-md ui-text-main ui-fw-bold ${s.textarea}`} />
          </div>

          <div className={`ui-sep-t ${s.boxTaxSection}`}>
            <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${s.taxSection}`}>
              <Icon icon="lucide:percent" className={s.Icon} />
              {t('receipt.taxSection')}
            </h3>

            <div className="ui-stack ui-gap-5">
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-main ui-fw-bold">{t('receipt.enableTaxLabel')}</label>
                <select value={receiptForm.enableTaxBreakdown || false} onChange={(e) => setReceiptForm({ ...receiptForm, enableTaxBreakdown: e.target.value === 'true' })} className={`ui-border ui-r-md ui-text-main ui-fw-bold ui-clickable ${s.input2}`}>
                  <option value={false}>{t('receipt.taxNo')}</option>
                  <option value={true}>{t('receipt.taxYes')}</option>
                </select>
                <small className={`ui-text-muted ${s.taxHelp}`}>{t('receipt.taxHelp')}{' '}<InfoTip text={t('receipt.taxInfo')} section="receipt" /></small>
              </div>

              {receiptForm.enableTaxBreakdown && (
                <div className="fade-in ui-stack ui-gap-3">
                  <label className="ui-text-main ui-fw-bold">{t('receipt.taxRateLabel')}</label>
                  <div className={s.box2}>
                    <input type="number" value={receiptForm.taxRate || 16} onChange={(e) => setReceiptForm({ ...receiptForm, taxRate: parseFloat(e.target.value) || 0 })} className={`ui-border ui-r-md ui-text-main ui-fw-bold ${s.input3}`} />
                    <span className={`ui-text-muted ui-fw-bold ${s.text}`}>%</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={`ui-sep-t ${s.boxTaxSection}`}>
            <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${s.taxSection}`}>
              <Icon icon="lucide:file-text" className={s.Icon} />
              {t('receipt.cfdiSection')}
            </h3>

            <div className="ui-stack ui-gap-5">
              {/* Toggle: CFDI QR */}
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-main ui-fw-bold">{t('receipt.showCfdiQr')}</label>
                <select value={receiptForm.showCfdiQr || false} onChange={(e) => setReceiptForm({ ...receiptForm, showCfdiQr: e.target.value === 'true' })} className={`ui-border ui-r-md ui-text-main ui-fw-bold ui-clickable ${s.input2}`}>
                  <option value={false}>{t('receipt.cfdiQrNo')}</option>
                  <option value={true}>{t('receipt.cfdiQrYes')}</option>
                </select>
                <small className={`ui-text-muted ${s.taxHelp}`}>{t('receipt.cfdiQrHelp')}</small>
              </div>

              {/* Toggle: Fiscal Disclaimer */}
              <div className="ui-stack ui-gap-3">
                <label className="ui-text-main ui-fw-bold">{t('receipt.showDisclaimer')}</label>
                <select value={receiptForm.showFiscalDisclaimer || false} onChange={(e) => setReceiptForm({ ...receiptForm, showFiscalDisclaimer: e.target.value === 'true' })} className={`ui-border ui-r-md ui-text-main ui-fw-bold ui-clickable ${s.input2}`}>
                  <option value={false}>{t('receipt.disclaimerNo')}</option>
                  <option value={true}>{t('receipt.disclaimerYes')}</option>
                </select>
                <small className={`ui-text-muted ${s.taxHelp}`}>{t('receipt.disclaimerHelp')}</small>
              </div>

              {/* Editable disclaimer text — only shown when toggle is on */}
              {receiptForm.showFiscalDisclaimer && (
                <div className="fade-in ui-stack ui-gap-3">
                  <label className="ui-text-main ui-fw-bold">{t('receipt.disclaimerLabel')}</label>
                  <input type="text" value={receiptForm.fiscalDisclaimer || ''} onChange={(e) => setReceiptForm({ ...receiptForm, fiscalDisclaimer: e.target.value })} className={`ui-border ui-r-md ui-text-main ui-fw-bold ${s.input2}`} />
                </div>
              )}
            </div>
          </div>

          <button onClick={handleSaveReceipt} className={`ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${s.btnSave}`}>
            <Icon icon="lucide:save" />
            {t('receipt.btnSave')}
          </button>
        </div>

        {/* LIVE PREVIEW SECTION */}
        <div className={`ui-card ui-stack ${s.stackPreviewTitle}`}>
          <h3 className={`ui-sep-b ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${s.previewTitle}`}>
            <Icon icon="lucide:eye" className={s.Icon} />
            {t('receipt.previewTitle')}
          </h3>
          <div className={`ui-r-xxs ui-fs-sm ${s.boxLogoAlt}`}>
            <div className={s.boxLogoAlt2}>
              {receiptForm.logo && (
                <img src={receiptForm.logo} alt={t('receipt.logoAlt')} className={s.imageLogoAlt} />
              )}
              <h2 className={`ui-fs-lg ${s.title2}`}>{receiptForm.header || ''}</h2>
              {receiptForm.subheader && (
                <p className={`ui-fs-xs ${s.text2}`}>{receiptForm.subheader}</p>
              )}
            </div>

            <div className={s.box3}></div>

            <div className={`ui-fs-xs ${s.box4}`}>
              <div className="ui-flex ui-spread">
                <span>Ticket: #PREVIEW</span>
                <span>{previewNow.toLocaleDateString()}</span>
              </div>
              <div>{previewNow.toLocaleTimeString()}</div>
            </div>

            <div className={s.box3}></div>

            <div>
              {previewItems.map((item, idx) => {
                const qty = item.qty || 1;
                const itemNameWithEmoji = `${item.emoji || '•'} ${item.name}`;
                return (
                  <div key={idx} className={s.box5}>
                    <div className="ui-flex ui-spread">
                      <span>{qty > 1 ? `${itemNameWithEmoji} x${qty}` : itemNameWithEmoji}</span>
                      <span>{formatForDisplay(item.basePrice * qty)}</span>
                    </div>
                    {(item.selectedModifiers || []).map((mod, midx) => (
                      <div key={midx} className={`ui-flex ui-spread ui-fs-xs ${s.row}`}>
                        <span>+ {mod.name}</span>
                        <span>{mod.price > 0 ? `+${formatForDisplay(mod.price)}` : ''}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            <div className={s.box3}></div>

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

            <div className={`ui-flex ui-gap-4 ui-fs-xl ui-fw-bold ${s.row2}`}>
              <span>TOTAL</span>
              <span>{formatForDisplay(previewTotal)}</span>
            </div>

            <div className={`ui-fw-bold ${s.box6}`}>
              {numeroALetras(previewTotal)}
            </div>

            <div className={s.box3}></div>

            <div className={`ui-fs-xs ${s.box7}`}>
              <p>{receiptForm.footer || '¡Gracias por su compra!'}</p>
            </div>

            {receiptForm.showCfdiQr && (
              <div className={s.box8}>
                <canvas ref={previewQrRef} className={s.canvas} />
              </div>
            )}

            {receiptForm.showFiscalDisclaimer && receiptForm.fiscalDisclaimer && (
              <div className={`ui-fw-bold ${s.box9}`}>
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