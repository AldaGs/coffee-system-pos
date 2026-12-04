import { useState } from 'react';
import { Icon } from '@iconify/react';
import css from './SupabaseGuide.module.css';
import guideCss from './SupabaseGuide.module.css';

// ─── Design tokens matching tinypos LandingPage ───────────────────────────────
const C = {
  brand: '#f28b05',
  brandLight: '#fff7ed',
  green: '#27ae60',
  greenLight: '#f0faf4',
  blue: '#2980b9',
  blueLight: '#eff6ff',
  red: '#e74c3c',
  text: '#0d3a66',
  muted: '#546e7a',
  border: '#e2e8f0',
  bg: '#fdfdfd',
  surface: '#ffffff',
  warn: '#d97706',
  warnLight: '#fffbeb',
};

const styles = {

  // ── Nav ──
  navLogo: {
    display: 'flex', alignItems: 'center', gap: '10px',
    textDecoration: 'none', color: C.text,
  },
  navBack: {
    display: 'flex', alignItems: 'center', gap: 6,
    color: C.muted, fontSize: '0.9rem', fontWeight: 600,
    textDecoration: 'none', cursor: 'pointer',
    padding: '8px 14px', borderRadius: 'var(--r-sm)',
    border: `1px solid ${C.border}`,
    background: C.surface,
    transition: 'all 0.15s',
  },

  // ── Hero ──

  // ── Main content ──

  // ── Section ──
  sectionLabel: {
    fontSize: '0.68rem', fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: '0.16em',
    color: C.brand, marginBottom: 8,
  },
  sectionTitle: {
    fontSize: '1.7rem', fontWeight: 900,
    color: C.text, marginBottom: 10, letterSpacing: '-0.5px',
  },
  sectionDesc: {
    fontSize: '0.95rem', color: C.muted,
    lineHeight: 1.7, marginBottom: 28,
    maxWidth: 640,
  },

  // ── Feature card ──
  featureCard: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 'var(--r-lg)',
    padding: '28px',
    marginBottom: 16,
    transition: 'box-shadow 0.2s',
  },
  featureIcon: (color) => ({
    width: 48, height: 48, borderRadius: 'var(--r-md)',
    background: `${color}15`, color,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1.4rem', marginBottom: 16,
  }),
  featureTitle: {
    fontSize: '1.15rem', fontWeight: 900,
    color: C.text, marginBottom: 8, letterSpacing: '-0.3px',
  },
  featureDesc: {
    fontSize: '0.9rem', color: C.muted, lineHeight: 1.7,
  },

  // ── Callout ──
  callout: (type) => ({
    display: 'flex', gap: 12,
    padding: '14px 18px', borderRadius: 'var(--r-md)',
    marginBottom: 14,
    background: type === 'warn' ? C.warnLight : type === 'tip' ? C.blueLight : C.greenLight,
    border: `1px solid ${type === 'warn' ? '#fde68a' : type === 'tip' ? '#bfdbfe' : '#bbf7d0'}`,
  }),
  calloutIcon: (type) => ({
    fontSize: '1.1rem', flexShrink: 0, marginTop: 1,
    color: type === 'warn' ? C.warn : type === 'tip' ? C.blue : C.green,
  }),
  calloutText: {
    fontSize: '0.85rem', lineHeight: 1.7, color: C.text, margin: 0,
  },

  // ── CTA ──
  btnPrimary: {
    padding: '16px 36px',
    background: C.green, color: 'white',
    border: 'none', borderRadius: 'var(--r-md)',
    fontWeight: 800, fontSize: '1rem',
    cursor: 'pointer',
    boxShadow: '0 8px 20px rgba(39,174,96,0.3)',
    display: 'inline-flex', alignItems: 'center', gap: 8,
    transition: 'transform 0.15s',
  },
  divider: {
    border: 'none', borderTop: `1px solid ${C.border}`,
    margin: '48px 0',
  },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function Callout({ type, icon, children }) {
  return (
    <div style={styles.callout(type)}>
      <Icon icon={icon} style={styles.calloutIcon(type)} />
      <p style={styles.calloutText}>{children}</p>
    </div>
  );
}

function FeatureCard({ icon, color, title, children }) {
  return (
    <div style={styles.featureCard}>
      <div style={styles.featureIcon(color)}>
        <Icon icon={icon} />
      </div>
      <div style={styles.featureTitle}>{title}</div>
      <div style={styles.featureDesc}>{children}</div>
    </div>
  );
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={css.box} style={{ borderBottom: `1px solid ${C.border}` }}>
      <button
        onClick={() => setOpen(o => !o)}
        className={`ui-row ui-spread ui-gap-5 ui-clickable ${css.row}`} style={{ color: C.text }}
      >
        <span className="ui-fs-md ui-fw-heavy">{q}</span>
        <Icon
          icon={open ? 'lucide:minus' : 'lucide:plus'}
          className={css.Icon} style={{ color: C.muted }}
        />
      </button>
      {open && (
        <p className={`ui-fs-sm ${css.text}`} style={{ color: C.muted }}>
          {a}
        </p>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function SupabaseGuide({ onBack }) {
  return (
    <div className={`${guideCss.page}`}>

      {/* Nav */}
      <nav className={`${guideCss.nav}`}>
        <a href="/" style={styles.navLogo}>
          <div className="ui-row ui-gap-4">
            <div className={`ui-r-pill ui-center ui-fs-xl ${css.center}`}>
              <img
                src="/icon.svg"
                alt="tinypos"
                className={`ui-r-md ${css.image}`}
              />
            </div>
            <span className={`${guideCss.navLogoText}`}>tinypos</span>
          </div>
        </a>
        <button
          onClick={onBack}
          style={styles.navBack}
          onMouseEnter={e => e.currentTarget.style.borderColor = C.text}
          onMouseLeave={e => e.currentTarget.style.borderColor = C.border}
        >
          <Icon icon="lucide:arrow-left" />
          Regresar
        </button>
      </nav>

      {/* Hero */}
      <div className={`${guideCss.hero}`}>
        <div className={`${guideCss.heroBadge}`}>
          <Icon icon="lucide:shield-check" />
          Tu nube privada
        </div>
        <h1 className={`${guideCss.heroTitle}`}>
          Tu negocio,<br />
          <span style={{ color: C.brand }}>tu propia nube segura</span>
        </h1>
        <p className={`${guideCss.heroSubtitle}`}>
          A diferencia de otros sistemas de punto de venta, tinypos conecta tu tienda a una
          base de datos que <strong>tú</strong> posees. Cero mensualidades, cero intermediarios,
          control total de tus datos.
        </p>
      </div>

      {/* Main content */}
      <div className={`${guideCss.main}`}>

        {/* Value Prop 1 — Own Your Data */}
        <div className={css.box2}>
          <p style={styles.sectionLabel}>Tu información, tus reglas</p>
          <h2 style={styles.sectionTitle}>Control total de tus datos</h2>
          <p style={styles.sectionDesc}>
            La mayoría de los sistemas de punto de venta guardan la información de tu negocio
            en sus servidores y te cobran por acceder a ella. Con tinypos es diferente:
            tu cuenta de Supabase es tuya, tus ventas son tuyas, tu historial y tus recetas son tuyos.
            Si algún día quieres irte, te llevas todo contigo.
          </p>

          <div className={`ui-gap-5 ${css.box3}`}>
            <FeatureCard icon="lucide:database" color={C.blue} title="Tu base de datos">
              Las ventas, el inventario y los clientes viven en una cuenta gratuita de Supabase a tu nombre.
            </FeatureCard>
            <FeatureCard icon="lucide:user-check" color={C.green} title="Tú eres el dueño">
              Nadie más puede leer, vender ni bloquear el acceso a la información de tu negocio.
            </FeatureCard>
            <FeatureCard icon="lucide:download" color={C.brand} title="Portabilidad real">
              Exporta o migra tu historial completo cuando quieras. Sin contratos, sin candados.
            </FeatureCard>
          </div>
        </div>

        <hr style={styles.divider} />

        {/* Value Prop 2 — Zero-Touch Automation */}
        <div className={css.box2}>
          <p style={styles.sectionLabel}>Automatización completa</p>
          <h2 style={styles.sectionTitle}>Un clic. Cero configuración.</h2>
          <p style={styles.sectionDesc}>
            Olvídate de copiar llaves, ejecutar comandos o tocar un panel técnico.
            Cuando hagas clic en <strong>"Conectar"</strong>, tinypos prepara tu nube
            automáticamente — listo en menos de un minuto.
          </p>

          <div className={`ui-r-md ${css.box4}`} style={{ background: C.greenLight, border: `1px solid #bbf7d0` }}>
            <div className={`ui-row ui-gap-3 ui-fw-heavy ${css.row2}`} style={{ color: C.green }}>
              <Icon icon="lucide:sparkles" />
              Lo que hacemos por ti, en automático
            </div>
            <ul className={`ui-fs-sm ${css.ul}`} style={{ color: C.text }}>
              <li>Construimos todas las tablas (ventas, menú, inventario, clientes…)</li>
              <li>Configuramos las reglas de seguridad de tu base de datos</li>
              <li>Cargamos los datos iniciales de tu tienda</li>
              <li>Dejamos todo listo para vender desde el primer minuto</li>
            </ul>
          </div>
        </div>

        <hr style={styles.divider} />

        {/* Value Prop 3 — Enterprise Security */}
        <div className={css.box2}>
          <p style={styles.sectionLabel}>Seguridad de nivel empresarial</p>
          <h2 style={styles.sectionTitle}>Conexión segura con Supabase OAuth</h2>
          <p style={styles.sectionDesc}>
            Te conectas a Supabase de la misma forma en que inicias sesión con Google:
            mediante <strong>OAuth oficial</strong>. Tinypos nunca ve ni guarda tu contraseña maestra,
            y solo accede a tu proyecto durante los segundos que tarda la instalación.
          </p>

          <div className={`ui-gap-5 ${css.box5}`}>
            <FeatureCard icon="lucide:key-round" color={C.blue} title="Sin contraseñas guardadas">
              Usamos OAuth oficial de Supabase. Tu contraseña maestra nunca pasa por nuestros servidores.
            </FeatureCard>
            <FeatureCard icon="lucide:timer" color={C.brand} title="Acceso temporal">
              El permiso se usa una sola vez para instalar la base de datos y se descarta inmediatamente después.
            </FeatureCard>
            <FeatureCard icon="lucide:lock" color={C.green} title="Cifrado siempre activo">
              Toda la comunicación viaja cifrada (TLS) y los datos se guardan cifrados en reposo.
            </FeatureCard>
          </div>

          <Callout type="tip" icon="lucide:info">
            Puedes revocar el acceso de tinypos a tu cuenta de Supabase en cualquier momento
            desde tu panel de Supabase. Tu base de datos seguirá funcionando con normalidad.
          </Callout>
        </div>

        <hr style={styles.divider} />

        {/* Value Prop 4 — Cost */}
        <div className={css.box2}>
          <p style={styles.sectionLabel}>Costo</p>
          <h2 style={styles.sectionTitle}>Tu ERP en la nube por <span style={{ color: C.green }}>$0</span></h2>
          <p style={styles.sectionDesc}>
            Supabase es <strong>100% gratis</strong> en su tier gratuito — y con margen de sobra
            para cualquier negocio pequeño o mediano. No pides tarjeta, no hay periodo de prueba,
            no hay cargos sorpresa.
          </p>

          <div className={`ui-r-lg ui-row ui-wrap ui-gap-7 ${css.row3}`} style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <div className={`ui-r-lg ui-center ui-shrink-0 ui-fs-2xl ${css.center2}`} style={{ background: `${C.green}15`, color: C.green }}>
              <Icon icon="lucide:gift" />
            </div>
            <div className={`ui-flex-1 ${css.row4}`}>
              <div className={`ui-fs-lg ui-fw-heavy ${css.box6}`} style={{ color: C.text }}>
                Tier gratuito de Supabase
              </div>
              <div className={`ui-fs-sm ${css.box7}`} style={{ color: C.muted }}>
                500 MB de base de datos, 5 GB de transferencia mensual y respaldos automáticos —
                suficiente para años de operación de un negocio típico.
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <hr style={styles.divider} />
        <div>
          <p style={styles.sectionLabel}>Preguntas frecuentes</p>
          <h2 style={{ ...styles.sectionTitle, marginBottom: 24 }}>¿Tienes dudas?</h2>

          {[
            {
              q: '¿Necesito saber de tecnología?',
              a: 'No. Solo tienes que iniciar sesión con tu cuenta de Supabase. Tinypos se encarga del resto — no escribirás una sola línea de código ni tocarás ningún panel técnico.',
            },
            {
              q: '¿Qué tan privado es realmente?',
              a: 'Tu base de datos vive en una cuenta de Supabase a tu nombre. Tinypos no tiene acceso permanente a tu información — solo durante los segundos de la instalación inicial, mediante OAuth oficial.',
            },
            {
              q: '¿Puedo usarlo en varias tablets o computadoras?',
              a: 'Sí. Puedes vincular todos los dispositivos que necesites a la misma tienda y todos se sincronizan automáticamente.',
            },
            {
              q: '¿Funciona sin internet?',
              a: 'Sí. Tinypos sigue vendiendo aunque se caiga el internet — guarda todo localmente y sincroniza con tu nube en cuanto vuelve la conexión.',
            },
            {
              q: '¿Y si algún día quiero cambiarme?',
              a: 'Tu información es tuya. Como la base de datos vive en tu propia cuenta de Supabase, puedes exportar o migrar todo cuando quieras, sin pedir permiso a nadie.',
            },
          ].map((item, i) => (
            <FAQItem key={i} q={item.q} a={item.a} />
          ))}
        </div>

        {/* CTA */}
        <div className={`${guideCss.ctaBox}`}>
          <div className={`ui-flex ${css.row5}`}>
            <div className={`ui-r-pill ui-center ui-fs-xl ${css.center3}`}>
              <img
                src="/icon.svg"
                alt="tinypos"
                className={`ui-r-md ${css.image2}`}
              />
            </div>
          </div>
          <h2 className={`${guideCss.ctaTitle}`}>Tu nube te está esperando</h2>
          <p className={`${guideCss.ctaDesc}`}>
            Un clic en <strong>Conectar</strong> y tendrás tu propia base de datos lista para vender.
          </p>
          <button
            style={styles.btnPrimary}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            onClick={onBack}
          >
            <Icon icon="lucide:rocket" />
            Entendido, ¡vamos!
          </button>
        </div>

      </div>
    </div>
  );
}
