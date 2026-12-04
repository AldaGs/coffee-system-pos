import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import LegalLinks from './LegalLinks';
import { useLegal } from '../hooks/useLegal';
import { Icon } from '@iconify/react';
import { getCfdiPeriodWarning } from '../utils/cfdiUrl';
import { parseConstancia } from '../utils/constanciaFiscal';
import { useFlash } from '../hooks/useFlash';
import css from './PublicCFDI.module.css';

// --- Fiscal input validation (SAT structures) ---
// RFC: 3 letters (moral) or 4 letters (física) + 6 digits (date) + 3 alphanumeric homoclave.
const RFC_RE = /^[A-ZÑ&]{3,4}[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])[A-Z0-9]{2}[0-9A]$/;
const CP_RE = /^[0-9]{5}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


function rfcProblem(rfc) {
  if (!rfc) return 'Falta el RFC. Escríbelo tal como aparece en tu Constancia de Situación Fiscal.';
  if (/[^A-ZÑ&0-9]/.test(rfc)) return 'El RFC solo puede tener letras y números (sin espacios, guiones ni símbolos).';
  if (rfc.length < 12) return `El RFC tiene ${rfc.length} caracteres y le faltan ${12 - rfc.length}. Debe tener 12 (empresa) o 13 (persona física).`;
  if (RFC_RE.test(rfc)) return null;
  const lettersLen = rfc.length === 12 ? 3 : 4;
  const letters = rfc.slice(0, lettersLen);
  const date = rfc.slice(lettersLen, lettersLen + 6);
  if (!/^[A-ZÑ&]+$/.test(letters)) return `Los primeros ${lettersLen} caracteres del RFC deben ser letras.`;
  if (!/^[0-9]{6}$/.test(date)) return `Después de las ${lettersLen} letras deben ir 6 dígitos de la fecha (AAMMDD), por ejemplo 010101.`;
  const mm = Number(date.slice(2, 4));
  const dd = Number(date.slice(4, 6));
  if (mm < 1 || mm > 12) return `La fecha del RFC no es válida: el mes "${date.slice(2, 4)}" no existe.`;
  if (dd < 1 || dd > 31) return `La fecha del RFC no es válida: el día "${date.slice(4, 6)}" no existe.`;
  return 'La homoclave (los últimos 3 caracteres) no es válida: el último debe ser un número o la letra A.';
}

function validateFiscal(data) {
  const errors = {};
  const rfc = (data.rfc || '').trim().toUpperCase();
  const rfcErr = rfcProblem(rfc);
  if (rfcErr) errors.rfc = rfcErr;
  if (!(data.razon_social || '').trim()) errors.razon_social = 'Falta la razón social (nombre o empresa) tal como aparece en tu constancia.';
  const cp = (data.cp || '').trim();
  if (!cp) errors.cp = 'Falta el código postal de tu domicilio fiscal.';
  else if (!CP_RE.test(cp)) errors.cp = `El código postal tiene ${cp.length} dígitos; debe tener exactamente 5.`;
  const email = (data.email || '').trim();
  if (!email) errors.email = 'Falta el correo donde recibirás la factura.';
  else if (!email.includes('@')) errors.email = 'Al correo le falta el "@". Ejemplo: nombre@correo.com';
  else if (!EMAIL_RE.test(email)) errors.email = 'El correo está incompleto o tiene espacios. Ejemplo: nombre@correo.com';
  if (!(data.regimen_fiscal || '').trim()) errors.regimen_fiscal = 'Selecciona un régimen fiscal.';
  if (!(data.uso_cfdi || '').trim()) errors.uso_cfdi = 'Selecciona el uso de CFDI.';
  return errors;
}

// True only when every required fiscal field passes validation.
const isFiscalComplete = (data) => Object.keys(validateFiscal(data)).length === 0;

// Fiscal data remembered on this device only (never sent anywhere), like the
// online-order page remembers the customer. The customer can erase it.
const SAVED_KEY = 'tinypos_cfdi_customer';
const readSaved = () => {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY)) || null; } catch { return null; }
};

function PublicCFDI({ ticketId }) {
  const [supabase, setSupabase] = useState(null);
  const legal = useLegal(supabase); // consent line only when the shop wrote a privacy notice
  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);
  // A link without ?p= can't reach any store.
  const [error, setError] = useState(() =>
    (new URLSearchParams(window.location.search).get('p') ? null : "Faltan parámetros en el enlace."));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [folioCopied, flashFolioCopied] = useFlash(2000);
  // Per-field validation errors for the fiscal form.
  const [fieldErrors, setFieldErrors] = useState({});
  // Constancia (Situación Fiscal) PDF upload → prefill state.
  const [constanciaState, setConstanciaState] = useState({ status: 'idle', message: '' });
  // The month's Factura Global row, if this ticket's period is already closed.
  const [globalPeriod, setGlobalPeriod] = useState(null);
  // Seconds left on a server throttle (too many unresolved ticket lookups).
  // Counts down so the customer knows to wait rather than giving up.
  const [retryIn, setRetryIn] = useState(0);
  const [attempt, setAttempt] = useState(0); // bumps to re-run the lookup after a throttle

  // Form state
  const [hasSaved, setHasSaved] = useState(() => !!readSaved());
  const [forgotMsg, flashForgotMsg] = useFlash(3000);
  const [formData, setFormData] = useState(() => ({
    rfc: '',
    razon_social: '',
    regimen_fiscal: '601', // General de Ley Personas Morales
    uso_cfdi: 'G03', // Gastos en general
    cp: '',
    email: '',
    ...readSaved(),
  }));

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('p');
    if (!p) return; // the initial error state covers it
    const url = `https://${p}.supabase.co`;
    fetch(`${url}/storage/v1/object/public/menu/config.json`)
      .then(res => {
        if (!res.ok) throw new Error('config.json missing');
        return res.json();
      })
      .then(config => {
        const key = config.k || config.anon_key;
        if (key) setSupabase(createClient(url, key, { auth: { persistSession: false } }));
        else setError("Configuración inválida.");
      })
      .catch(() => setError("No se pudo cargar la configuración de la tienda."));
  }, []);

  useEffect(() => {
    if (!supabase || !ticketId) return;

    const fetchTicket = async () => {
      try {
        setLoading(true);
        setError(null);
        // One RPC instead of three anon table reads. The portal runs on the
        // public anon key (it ships inside the receipt QR), so the server
        // resolves the reference — sales.local_id, sales.ticket_id, or an open
        // active_tickets.id — and returns only the fields this page renders,
        // plus the fiscal profile already attached to THIS ticket and the
        // month's Factura Global row. See db/migrations/039_cfdi_portal_rpcs.sql.
        const { data, error: rpcError } = await supabase
          .rpc('cfdi_lookup_ticket', { p_ref: String(ticketId) });

        if (rpcError) throw rpcError;

        if (!data?.found) {
          // rate_limited: the server is throttling unresolved lookups (someone
          // sweeping ticket references), not saying this ticket is wrong. Show
          // a countdown so the customer waits instead of walking to the
          // counter convinced their receipt is broken.
          if (data?.rate_limited) {
            setRetryIn(Number(data.retry_after) || 60);
            setError("Demasiadas consultas en este momento.");
          } else {
            setError("Ticket no encontrado.");
          }
          setLoading(false);
          return;
        }

        setSale(data.ticket);
        // Owner flagged fields when reopening → show them as field errors.
        const flagged = data.ticket?.cfdi_reopen_note?.fields || [];
        if (flagged.length) setFieldErrors(Object.fromEntries(flagged.map(k => [k, 'Revisa este dato'])));
        setGlobalPeriod(data.global_period || null);
        if (data.profile) setFormData(Object.fromEntries(Object.entries(data.profile).map(([k, v]) => [k, v ?? ''])));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [supabase, ticketId, attempt]);


  // Tick the throttle countdown down to zero, then look the ticket up again so
  // the customer doesn't have to work out that they should try again themselves.
  useEffect(() => {
    if (retryIn <= 0) return;
    const id = setTimeout(() => {
      if (retryIn === 1) setAttempt(a => a + 1);
      setRetryIn(retryIn - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [retryIn]);

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;
    // Mobile keyboards/autofill add spaces or odd characters; strip them so
    // validation doesn't fail on invisible input.
    if (name === 'rfc') value = value.replace(/[\s-]/g, '').toUpperCase();
    if (name === 'cp') value = value.replace(/\D/g, '');
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handleForget = () => {
    try { localStorage.removeItem(SAVED_KEY); } catch { /* ignore */ }
    setHasSaved(false);
    setFormData({ rfc: '', razon_social: '', regimen_fiscal: '601', uso_cfdi: 'G03', cp: '', email: '' });
    setFieldErrors({});
    setConstanciaState({ status: 'idle', message: '' });
    flashForgotMsg();
  };

  const handleCopyFolio = async () => {
    const folio = sale?.cfdi_folio;
    if (!folio) return;
    try {
      await navigator.clipboard.writeText(String(folio));
    } catch {
      // Fallback for browsers/contexts without the async clipboard API.
      const ta = document.createElement('textarea');
      ta.value = String(folio);
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      document.body.removeChild(ta);
    }
    flashFolioCopied();
  };

  const handleConstanciaUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file
    if (!file) return;

    if (file.type && file.type !== 'application/pdf') {
      setConstanciaState({ status: 'error', message: 'Sube tu constancia en formato PDF.' });
      return;
    }

    setConstanciaState({ status: 'loading', message: '' });
    try {
      const fields = await parseConstancia(file);
      setFormData(prev => ({
        ...prev,
        rfc: fields.rfc || prev.rfc,
        razon_social: fields.razon_social || prev.razon_social,
        cp: fields.cp || prev.cp,
        regimen_fiscal: fields.regimen_fiscal || prev.regimen_fiscal,
      }));
      setFieldErrors({});
      const filled = ['rfc', 'razon_social', 'cp', 'regimen_fiscal'].filter(k => fields[k]).length;
      setConstanciaState({
        status: 'success',
        message: `Datos cargados de tu constancia. Solo falta tu correo${fields.regimen_fiscal ? '' : ' y confirmar el régimen'}.`,
        filled,
      });
    } catch (err) {
      setConstanciaState({
        status: 'error',
        message: err?.message || 'No pudimos leer el PDF. Verifica que sea tu Constancia de Situación Fiscal.',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sale.is_paid === false) {
       // Cannot submit if not paid
       return;
    }

    const errors = validateFiscal(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError(`Revisa ${Object.keys(errors).length === 1 ? 'el campo marcado' : 'los campos marcados'} en rojo: ${Object.keys(errors).length === 1 ? 'hay 1 dato' : `hay ${Object.keys(errors).length} datos`} por corregir.`);
      setTimeout(() => document.querySelector('[data-field-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
      return;
    }
    setFieldErrors({});

    setIsSubmitting(true);
    setError(null);

    try {
      // One RPC instead of a client-side profile upsert plus a raw UPDATE on
      // sales. The function re-checks server-side what this form checks here
      // (paid, month not closed, status still editable, fields valid) and
      // writes only fiscal_profile_id + cfdi_status on this one sale.
      const { data, error: rpcError } = await supabase.rpc('cfdi_request_invoice', {
        p_ref: String(ticketId),
        p_rfc: formData.rfc.trim().toUpperCase(),
        p_razon_social: formData.razon_social.trim().toUpperCase(),
        p_regimen_fiscal: formData.regimen_fiscal,
        p_uso_cfdi: formData.uso_cfdi,
        p_cp: formData.cp.trim(),
        p_email: formData.email.trim().toLowerCase(),
      });

      if (rpcError) throw rpcError;
      if (!data?.ok) {
        // Reasons the server can refuse; each mirrors a state the UI already
        // renders, so we surface it and let the next load re-sync.
        const messages = {
          not_found: 'Ticket no encontrado.',
          not_paid: 'Este ticket aún no ha sido pagado.',
          not_editable: 'Este ticket ya tiene una solicitud de factura en curso.',
          global_closed: 'El mes de este ticket ya fue incluido en la Factura Global.',
          invalid_rfc: 'RFC inválido. Verifica que tenga 12 o 13 caracteres.',
          invalid_fields: 'Revisa tus datos fiscales.',
        };
        throw new Error(messages[data?.reason] || 'No se pudo registrar la solicitud.');
      }

      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify({
          rfc: formData.rfc.trim().toUpperCase(),
          razon_social: formData.razon_social.trim().toUpperCase(),
          regimen_fiscal: formData.regimen_fiscal,
          uso_cfdi: formData.uso_cfdi,
          cp: formData.cp.trim(),
          email: formData.email.trim().toLowerCase(),
        }));
        setHasSaved(true);
      } catch { /* private mode */ }
      setSuccess(true);
      setSale(prev => ({
        ...prev,
        cfdi_status: data.cfdi_status,
        fiscal_profile_id: data.fiscal_profile_id,
      }));

    } catch (err) {
      setError("Error al solicitar CFDI: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error && !sale) {
    return (
      <div className={`ui-center ${css.center}`}>
        <div className={`ui-r-lg ${css.box}`}>
          <Icon
            icon={retryIn > 0 ? 'lucide:timer' : 'lucide:alert-circle'}
            className={css.Icon} style={{ color: retryIn > 0 ? '#f39c12' : '#e74c3c' }}
          />
          <h2 className={css.title}>
            {retryIn > 0 ? 'Un momento' : 'Error'}
          </h2>
          <p className={css.text}>{error}</p>
          {retryIn > 0 && (
            <p className={`ui-fw-bold ${css.text2}`}>
              Reintentando en {retryIn}s…
            </p>
          )}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`ui-center ${css.center2}`}>
        <div className={`spinner ui-r-round ${css.box2}`}></div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const isPaid = sale?.is_paid;
  const isIssued = sale?.cfdi_status === 'issued';
  const isRequested = sale?.cfdi_status === 'requested';
  const isReopened = sale?.cfdi_status === 'reopened';
  const isCanceled = sale?.cfdi_status === 'canceled';
  // Declined reads like canceled for the customer: no form, just a notice.
  const isDeclined = sale?.cfdi_status === 'declined';
  const reopenNote = isReopened ? sale?.cfdi_reopen_note : null;
  const FIELD_LABELS = { rfc: 'RFC', razon_social: 'Razón Social', cp: 'Código Postal', regimen_fiscal: 'Régimen Fiscal', uso_cfdi: 'Uso del CFDI', email: 'Correo' };

  // The month's global invoice has been issued and the customer never requested
  // an individual factura before then → the ticket is already covered by the
  // Factura Global and can't be invoiced separately. A reopened request is an
  // explicit admin override, so it bypasses the block.
  const blockedByGlobal = isPaid && !!globalPeriod && (!sale?.cfdi_status || sale.cfdi_status === 'none');

  // The form is editable if it's paid AND (status is none OR reopened)
  // If it's requested, it's read-only. If it's issued or canceled, we hide the form.
  const isEditable = isPaid && (!isRequested && !isIssued && !isCanceled && !isDeclined) && !blockedByGlobal;

  // Only allow submitting once every required fiscal field is filled and valid.
  const formComplete = isFiscalComplete(formData);

  // --- Purchase summary (helps the customer confirm they scanned the right ticket) ---
  const summaryItems = Array.isArray(sale?.items) ? sale.items : [];
  const itemCount = summaryItems.reduce((s, line) => s + (Number(line?.qty) || 1), 0);
  const summaryTotalCents = (sale?.total_amount != null)
    ? Number(sale.total_amount)
    : summaryItems.reduce((s, line) => {
        const mods = (line?.selectedModifiers || []).reduce((m, mod) => m + (Number(mod?.price) || 0), 0);
        return s + ((Number(line?.basePrice) || 0) + mods) * (Number(line?.qty) || 1);
      }, 0);
  const formatMoney = (cents) => `$${(cents / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className={css.box3}>
      <style>{`
        .cfdi-page *, .cfdi-page *::before, .cfdi-page *::after { box-sizing: border-box; }
        .cfdi-page input, .cfdi-page select { width: 100%; max-width: 100%; }
        .cfdi-page .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 480px) {
          .cfdi-row { flex-direction: column !important; }
        }
      `}</style>
      {/* Fills the viewport so the legal links always sit at the very bottom. */}
      <div className={`ui-stack ${css.stack}`}>
      <div className={`cfdi-page ui-r-lg ${css.box4}`}>
        
        <div className={css.box5}>
          <Icon icon="lucide:file-text" className={css.Icon} />
          <h1 className={`ui-fs-2xl ui-fw-heavy ${css.h1}`}>Solicitud de Factura</h1>
          <p className={css.text3}>Ticket: {sale?.order_name || sale?.ticket_id?.slice(-6) || ticketId.slice(-6)}</p>
        </div>

        <div className={css.box6}>
          {/* Purchase summary — lets the customer confirm they opened the right ticket */}
          {summaryItems.length > 0 && (
            <div className={`ui-r-md ${css.box7}`}>
              <button
                type="button"
                onClick={() => setSummaryOpen(o => !o)}
                aria-expanded={summaryOpen}
                className={`ui-row ui-spread ui-gap-4 ui-clickable ${css.row}`}
              >
                <span className={`ui-row ui-gap-2 ui-fw-bold ${css.row2}`}>
                  <Icon icon="lucide:shopping-bag" /> Tu compra
                </span>
                <span className={`ui-row ui-gap-4 ${css.row3}`}>
                  <span className={`ui-fs-sm ${css.text4}`}>
                    {itemCount} {itemCount === 1 ? 'artículo' : 'artículos'} · <strong className={css.row2}>{formatMoney(summaryTotalCents)}</strong>
                  </span>
                  <Icon icon={summaryOpen ? 'lucide:chevron-up' : 'lucide:chevron-down'} className={css.Icon2} />
                </span>
              </button>

              {summaryOpen && (
                <>
                  <div className={`ui-stack ui-gap-1 ${css.stack2}`}>
                    {summaryItems.map((line, i) => (
                      <div key={i} className={`ui-flex ui-spread ui-gap-4 ui-fs-sm ${css.row4}`}>
                        <span className={css.text5}>
                          {(Number(line?.qty) || 1)}× {line?.emoji ? `${line.emoji} ` : ''}{line?.name || 'Artículo'}
                        </span>
                        <span className={`ui-shrink-0 ${css.text}`}>
                          {formatMoney(((Number(line?.basePrice) || 0) + (line?.selectedModifiers || []).reduce((m, mod) => m + (Number(mod?.price) || 0), 0)) * (Number(line?.qty) || 1))}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className={`ui-row ui-spread ${css.row5}`}>
                    <span className={`ui-fw-bold ${css.row2}`}>Total</span>
                    <span className={`ui-fs-lg ui-fw-heavy ${css.row2}`}>{formatMoney(summaryTotalCents)}</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Status Banners */}
          {!isPaid && (
            <div className={`ui-r-sm ui-flex ui-gap-4 ${css.row6}`}>
              <Icon icon="lucide:alert-triangle" className={css.Icon3} />
              <div>
                <strong className={css.strong}>Ticket pendiente de pago</strong>
                <span>La factura solo podrá ser solicitada una vez que el ticket sea pagado.</span>
              </div>
            </div>
          )}

          {blockedByGlobal && (
            <div className={`ui-r-sm ${css.box8}`}>
              <Icon icon="lucide:file-check-2" className={css.Icon} />
              <h3 className={css.title2}>Factura Global</h3>
              <p className={css.h1}>
                Tu ticket ya fue incluido en la Factura Global{globalPeriod?.business_name ? ` de ${globalPeriod.business_name}` : ''}.
                Si necesitas una factura individual, contacta al establecimiento.
              </p>
            </div>
          )}

          {!blockedByGlobal && isPaid && !isRequested && !isIssued && !isReopened && !isCanceled && !isDeclined && !success && (() => {
            const warn = getCfdiPeriodWarning(sale.created_at);
            const crossMonth = warn?.crossMonth;
            const accent = crossMonth ? '#f39c12' : '#27ae60';
            return (
             <div className={`ui-r-sm ui-flex ui-gap-4 ${css.row7} ${(crossMonth) ? css.rowOn : css.rowOff}`} style={{ border: `1px solid ${accent}` }}>
              <Icon icon={crossMonth ? 'lucide:alert-triangle' : 'lucide:check-circle'} className={css.Icon3} />
              <div>
                <strong className={css.strong}>Ticket pagado el {warn?.paidStr || new Date(sale.created_at).toLocaleDateString('es-MX')}</strong>
                <span>
                  {crossMonth
                    ? `Este ticket es de un mes anterior (${warn.monthName}). La factura puede emitirse con la fecha del pago; confirma con el establecimiento si necesitas la factura del mes en curso.`
                    : 'Por favor verifica que la fecha fiscal corresponda a tus necesidades.'}
                </span>
              </div>
            </div>
            );
          })()}

          {isReopened && !success && (
            <div className={`ui-r-sm ui-flex ui-gap-4 ${css.row6}`}>
              <Icon icon="lucide:alert-circle" className={css.Icon3} />
              <div>
                <strong className={css.strong}>Información Incompleta / Incorrecta</strong>
                <span>Por favor revisa y corrige tus datos fiscales para poder emitir la factura.</span>
                {reopenNote?.fields?.length > 0 && (
                  <span className={css.text6}>Revisa: <strong>{reopenNote.fields.map(k => FIELD_LABELS[k] || k).join(', ')}</strong></span>
                )}
                {reopenNote?.note && <span className={css.text7}>"{reopenNote.note}"</span>}
              </div>
            </div>
          )}

          {isRequested && !success && (
            <div className={`ui-r-sm ui-flex ui-gap-4 ${css.row8}`}>
              <Icon icon="lucide:clock" className={css.Icon3} />
              <div>
                <strong className={css.strong}>Solicitud en proceso</strong>
                <span>Tus datos han sido recibidos. Estamos procesando la factura y pronto estará disponible aquí mismo.</span>
              </div>
            </div>
          )}

          {success && (
            <div className={`ui-r-sm ${css.box9}`}>
              <Icon icon="lucide:check-circle-2" className={css.Icon} />
              <h3 className={css.title2}>¡Solicitud Enviada!</h3>
              <p className={css.h1}>Tus datos han sido guardados y la factura será emitida pronto. Se enviará a <strong>{formData.email}</strong>.</p>
            </div>
          )}

          {isIssued && (
            <div className={`ui-r-sm ${css.box8}`}>
              <Icon icon="lucide:file-check-2" className={css.Icon} />
              <h3 className={css.title2}>Factura Emitida</h3>
              {sale.cfdi_folio ? (
                <>
                  <p className={css.text8}>Folio: <strong>{sale.cfdi_folio}</strong></p>
                  <button
                    type="button"
                    onClick={handleCopyFolio}
                    className={`ui-r-md ui-gap-3 ui-fs-md ui-fw-bold ui-clickable ${css.btn} ${(folioCopied) ? css.btnOn : css.btnOff}`}
                  >
                    <Icon icon={folioCopied ? 'lucide:check' : 'lucide:copy'} className={css.Icon4} />
                    {folioCopied ? '¡Folio copiado!' : 'Copiar folio'}
                  </button>
                  {sale.cfdi_zip_path && supabase && (
                    <div className={css.box10}>
                      <a
                        href={supabase.storage.from('cfdi').getPublicUrl(sale.cfdi_zip_path, { download: `factura-${sale.cfdi_folio}.zip` }).data.publicUrl}
                        className={`ui-r-md ui-gap-3 ui-fs-md ui-fw-bold ${css.a}`}
                      >
                        <Icon icon="lucide:download" className={css.Icon4} />
                        Descargar factura (XML + PDF)
                      </a>
                      <p className={`ui-fs-sm ${css.text9}`}>
                        Disponible hasta el {new Date(sale.cfdi_zip_expires).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}. Después puedes descargarla gratis en el portal del SAT con tu folio.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <p className={css.h1}>Tu factura ha sido emitida.</p>
              )}
            </div>
          )}

          {isCanceled && (
            <div className={`ui-r-sm ${css.box11}`}>
              <Icon icon="lucide:x-circle" className={css.Icon} />
              <h3 className={css.title2}>Factura Cancelada</h3>
              <p className={css.h1}>Esta factura ha sido marcada como cancelada por el establecimiento.</p>
            </div>
          )}

          {isDeclined && (
            <div className={`ui-r-sm ${css.box12}`}>
              <Icon icon="lucide:ban" className={css.Icon} />
              <h3 className={css.title2}>Solicitud rechazada</h3>
              <p className={css.h1}>El establecimiento no pudo procesar esta solicitud de factura. Contáctalo si tienes dudas.</p>
            </div>
          )}

          {/* Form */}          {(!success && !isIssued && !isCanceled && !isDeclined && !blockedByGlobal) && (
            <form noValidate onSubmit={handleSubmit} className="ui-stack ui-gap-5">

              {/* Constancia upload — prefills RFC, razón social, CP y régimen. */}
              {isEditable && (
                <div className={`ui-r-md ${css.box13}`}>
                  <label className={`ui-r-md ui-gap-3 ui-fs-md ui-fw-bold ${css.label} ${(constanciaState.status === 'loading') ? css.labelOn : css.labelOff}`}>
                    <Icon icon={constanciaState.status === 'loading' ? 'lucide:loader' : 'lucide:upload'} className={`${(constanciaState.status === 'loading' ? 'spin' : undefined) || ''} ${css.Icon4}`} />
                    {constanciaState.status === 'loading' ? 'Leyendo…' : 'Subir Constancia de Situación Fiscal'}
                    <input type="file" accept="application/pdf,.pdf" onChange={handleConstanciaUpload} disabled={constanciaState.status === 'loading'} className={css.input} />
                  </label>
                  <p className={`ui-fs-sm ${css.text10}`}>
                    Sube tu PDF del SAT y llenamos tus datos automáticamente. Tu archivo se procesa en tu dispositivo y no se guarda.
                  </p>
                  {constanciaState.status === 'success' && (
                    <p className={`ui-center ui-gap-2 ui-fs-sm ui-fw-bold ${css.center3}`}>
                      <Icon icon="lucide:check-circle" /> {constanciaState.message}
                    </p>
                  )}
                  {constanciaState.status === 'error' && (
                    <p className={`ui-center ui-gap-2 ui-fs-sm ui-fw-bold ${css.center4}`}>
                      <Icon icon="lucide:alert-circle" /> {constanciaState.message}
                    </p>
                  )}
                </div>
              )}

              <div className="ui-stack ui-gap-2">
                <label className={`ui-fs-sm ui-fw-bold ${css.row2}`}>RFC</label>
                <input required disabled={!isEditable} type="text" name="rfc" value={formData.rfc} onChange={handleChange} maxLength={13} autoCapitalize="characters" autoCorrect="off" spellCheck={false} placeholder="XAXX010101000" className={`ui-r-sm ui-fs-md ${css.input2} ${(fieldErrors.rfc) ? css.inputOn : css.inputOff}`} />
                {fieldErrors.rfc && <span data-field-error="true" className={css.fieldError}>{fieldErrors.rfc}</span>}
              </div>

              <div className="ui-stack ui-gap-2">
                <label className={`ui-fs-sm ui-fw-bold ${css.row2}`}>Razón Social</label>
                <input required disabled={!isEditable} type="text" name="razon_social" value={formData.razon_social} onChange={handleChange} placeholder="Empresa S.A. de C.V." className={`ui-r-sm ui-fs-md ${css.input2} ${(fieldErrors.razon_social) ? css.inputOn : css.inputOff}`} />
                {fieldErrors.razon_social && <span data-field-error="true" className={css.fieldError}>{fieldErrors.razon_social}</span>}
              </div>

              <div className="cfdi-row ui-flex ui-gap-5">
                <div className="ui-stack ui-gap-2 ui-flex-1">
                  <label className={`ui-fs-sm ui-fw-bold ${css.row2}`}>Código Postal</label>
                  <input required disabled={!isEditable} type="text" inputMode="numeric" name="cp" value={formData.cp} onChange={handleChange} maxLength={5} placeholder="12345" className={`ui-r-sm ui-fs-md ${css.input3} ${(fieldErrors.cp) ? css.inputOn : css.inputOff}`} />
                  {fieldErrors.cp && <span data-field-error="true" className={css.fieldError}>{fieldErrors.cp}</span>}
                </div>
                <div className={`ui-stack ui-gap-2 ${css.stack3}`}>
                  <label className={`ui-fs-sm ui-fw-bold ${css.row2}`}>Email para Factura</label>
                  <input required disabled={!isEditable} type="email" autoCapitalize="none" name="email" value={formData.email} onChange={(e) => { const v = e.target.value; setFormData(prev => ({ ...prev, email: v })); if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined })); }} placeholder="correo@ejemplo.com" className={`ui-r-sm ui-fs-md ${css.input3} ${(fieldErrors.email) ? css.inputOn : css.inputOff}`} />
                  {fieldErrors.email && <span data-field-error="true" className={css.fieldError}>{fieldErrors.email}</span>}
                </div>
              </div>

              <div className="ui-stack ui-gap-2">
                <label className={`ui-fs-sm ui-fw-bold ${css.row2}`}>Régimen Fiscal</label>
                <select required disabled={!isEditable} name="regimen_fiscal" value={formData.regimen_fiscal} onChange={handleChange} className={`ui-r-sm ui-fs-md ${css.select}`}>
                  <option value="601">601 - General de Ley Personas Morales</option>
                  <option value="603">603 - Personas Morales con Fines no Lucrativos</option>
                  <option value="605">605 - Sueldos y Salarios e Ingresos Asimilados a Salarios</option>
                  <option value="606">606 - Arrendamiento</option>
                  <option value="608">608 - Demás ingresos</option>
                  <option value="612">612 - Personas Físicas con Actividades Empresariales y Profesionales</option>
                  <option value="616">616 - Sin obligaciones fiscales</option>
                  <option value="621">621 - Incorporación Fiscal</option>
                  <option value="626">626 - Régimen Simplificado de Confianza (RESICO)</option>
                </select>
              </div>

              <div className="ui-stack ui-gap-2">
                <label className={`ui-fs-sm ui-fw-bold ${css.row2}`}>Uso de CFDI</label>
                <select required disabled={!isEditable} name="uso_cfdi" value={formData.uso_cfdi} onChange={handleChange} className={`ui-r-sm ui-fs-md ${css.select}`}>
                  <option value="G01">G01 - Adquisición de mercancías</option>
                  <option value="G03">G03 - Gastos en general</option>
                  <option value="I08">I08 - Equipo de computo y accesorios</option>
                  <option value="S01">S01 - Sin efectos fiscales</option>
                </select>
              </div>

              {error && (
                <div className={`ui-r-sm ui-fs-sm ${css.box14}`}>
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                disabled={!isEditable || isSubmitting}
                className={`ui-r-md ui-fs-lg ui-fw-bold ${css.btn2} ${(!isEditable || !formComplete) ? css.btnOn2 : css.btnOff} ${(!isEditable || !formComplete || isSubmitting) ? css.btnOn3 : css.btnOff2}`}
              >
                {isSubmitting ? 'Enviando...' : isRequested ? 'Factura solicitada' : !isPaid ? 'Esperando Pago' : isReopened ? 'Reenviar Datos' : 'Solicitar Factura'}
              </button>
              {(hasSaved || forgotMsg) && (
                <button type="button" onClick={handleForget} disabled={!hasSaved} className={`ui-center ui-gap-2 ui-fs-sm ${css.center5} ${(forgotMsg) ? css.centerOn : css.centerOff} ${(hasSaved) ? css.btnOff2 : css.centerOff2}`}>
                  <Icon icon={forgotMsg ? 'lucide:check' : 'lucide:trash-2'} />
                  {forgotMsg ? 'Datos borrados de este dispositivo.' : 'Olvidar mis datos'}
                </button>
              )}
              {legal?.privacy && <small className={css.small}>Al enviar aceptas el <LegalLinks client={supabase} only="privacy" />.</small>}
            </form>
          )}

        </div>
      </div>
      <footer className={`ui-fs-sm ${css.footer}`}>
        <LegalLinks client={supabase} />
      </footer>
      </div>
    </div>
  );
}

export default PublicCFDI;
