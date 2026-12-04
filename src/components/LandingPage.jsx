import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { translations } from '../utils/translations';

// The landing page only shows on a device with no store yet, so there is no
// saved language setting: use the visitor's pick from the toggle if they made
// one, else the browser language (Spanish or English).
const LANG_KEY = 'tinypos_landing_lang';
function initialLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch { /* storage blocked: fall through to the browser language */ }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

export default function LandingPage({ onSelectMode, onShowGuide }) {
  const [lang, setLang] = useState(initialLang);
  const t = (key) => translations[lang]?.[key] || translations.en?.[key] || key;
  const toggleLang = () => {
    const next = lang === 'es' ? 'en' : 'es';
    setLang(next);
    try { localStorage.setItem(LANG_KEY, next); } catch { /* not persisted */ }
  };

  return (
    <div className="ui-stack" style={{
      height: '100dvh',
      backgroundColor: '#fdfdfd',
      fontFamily: 'var(--font-main, system-ui)',
      color: '#0d3a66',
      overflowY: 'auto',
      WebkitOverflowScrolling: 'touch'
    }}>

      {/* NAVIGATION BAR */}
      <nav className="ui-row ui-spread" style={{ padding: '20px 5%', backgroundColor: 'white', borderBottom: '1px solid #f0f0f0' }}>
        <div className="ui-row ui-gap-4">
          <div className="ui-r-pill ui-center ui-fs-xl" style={{ width: '46px', height: '46px', background: 'linear-gradient(210deg, #0d3a66, #4770d6)', color: 'white' }}>
            <img
              src="/icon.svg"
              alt="tinypos"
              className="ui-r-md" style={{ width: '50px', height: '50px', top: "-5px" }}
            />
          </div>
          <h1 className="ui-fs-xl ui-fw-heavy" style={{ margin: 0, color: '#0d3a66', letterSpacing: '-0.5px' }}>tinypos</h1>
        </div>

        <div className="ui-row ui-gap-6">
        <button
          onClick={toggleLang}
          aria-label={t('landing.switchLangAria')}
          className="ui-r-pill ui-row ui-gap-2 ui-fs-md ui-fw-bold ui-clickable" style={{ background: 'none', border: '1px solid #e2e8f0', padding: '6px 14px', color: '#546e7a' }}
        >
          <Icon icon="lucide:globe" />
          {lang === 'es' ? 'English' : 'Español'}
        </button>
        <a
          href="https://github.com/AldaGs/coffee-system-pos"
          aria-label={t('landing.viewSource')}
          target="_blank"
          rel="noopener noreferrer"
          className="ui-row ui-gap-3 ui-fs-lg ui-fw-bold" style={{ color: '#546e7a', textDecoration: 'none' }}
        >
          <Icon icon="mdi:github" fontSize="1.4rem" aria-hidden />
          <span className="landing-hide-narrow">{t('landing.viewSource')}</span>
        </a>
        </div>
      </nav>

      {/* HERO SECTION */}
      <main className="ui-stack ui-flex-1" style={{ justifyContent: 'center', alignItems: 'center', padding: 'clamp(40px, 8vw, 80px) 5%', textAlign: 'center' }}>
        <div className="fade-in" style={{ maxWidth: '900px' }}>
          <h2 className="ui-fw-heavy" style={{ fontSize: 'clamp(2.4rem, 8vw, 4rem)', color: '#0d3a66', marginBottom: '24px', lineHeight: '1.05', letterSpacing: '-1px' }}>
            {t('landing.heroTitle')} <span style={{ color: 'var(--brand-color, #f28b05)' }}>{t('landing.heroHighlight')}</span>
          </h2>
          <p style={{ fontSize: 'clamp(1rem, 3vw, 1.35rem)', color: '#546e7a', marginBottom: '48px', maxWidth: '700px', margin: '0 auto 48px', lineHeight: '1.5' }}>
            {t('landing.heroSubtitle')}
          </p>

          {/* PRIMARY CTA: zero-infrastructure local start. */}
          <div className="ui-stack ui-gap-5" style={{ alignItems: 'center' }}>
            <button
              onClick={() => onSelectMode('local')}
              className="ui-r-lg ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable" style={{ padding: '20px 48px', backgroundColor: '#099b46', color: 'white', border: 'none', boxShadow: '0 6px 18px rgba(5, 78, 35, 0.3)', transition: 'transform 0.2s ease', display: 'inline-flex', alignItems: 'center' }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <Icon icon="lucide:rocket" />
              {t('landing.startLocal')}
            </button>
            <span className="ui-fs-md ui-fw-regular" style={{ color: '#94a3b8' }}>
              {t('landing.startLocalHint')}
            </span>
          </div>

          {/* RETURNING USERS: sign in to a cloud-backed store. Local stores can't be
              opened from another device, so say so right here. */}
          <p className="ui-fs-md" style={{ marginTop: '28px', marginBottom: '6px', color: '#0d3a66' }}>
            {t('landing.signInPrompt')}{' '}
            <button onClick={() => onSelectMode('connect')} style={linkButton}>{t('landing.signIn')}</button>
          </p>
          <p className="ui-fs-sm" style={{ margin: '0 auto', maxWidth: '520px', color: '#94a3b8', lineHeight: '1.4' }}>
            {t('landing.deviceNote')}
          </p>

          {/* NEW STORE ON THE CLOUD FROM DAY ONE (the original setup flow), demoted:
              local stores can upgrade later from General Settings. */}
          <p className="ui-fs-md" style={{ marginTop: '18px', color: '#546e7a' }}>
            <button onClick={() => onSelectMode('new')} style={{ ...linkButton, fontWeight: 600, color: '#546e7a' }}>{t('landing.createCloud')}</button>
          </p>

          {/* --- ADD THIS SECONDARY LINK --- */}
          <button
            onClick={onShowGuide}
            className="ui-gap-3 ui-fs-md ui-fw-bold ui-clickable" style={{
              background: 'none',
              border: 'none',
              color: '#546e7a',
              display: 'inline-flex',
              alignItems: 'center',
              textDecoration: 'underline',
              textUnderlineOffset: '4px',
              paddingTop: "20px",
              flexDirection: 'column'
            }}
          >
            <div className="ui-flex ui-gap-3 ui-fs-md ui-fw-bold" style={{ flexDirection: "row", alignItems: 'center' }}>
              <Icon icon="lucide:book-open" />
              <span style={{ textDecoration: 'underline', textUnderlineOffset: '4px' }}>
                {t('landing.guideLink')}
              </span>
            </div>
            <span className="ui-fs-md ui-fw-regular" style={{ color: '#94a3b8' }}>
              {t('landing.guideHint')}
            </span>
          </button>
        </div>

        {/* FEATURE HIGHLIGHTS */}
        <div className="ui-flex ui-wrap ui-gap-8" style={{ marginTop: '100px', justifyContent: 'center', maxWidth: '1100px' }}>
          <FeatureCard
            icon="lucide:printer"
            color="#3498db"
            title={t('landing.featHardwareTitle')}
            desc={t('landing.featHardwareDesc')}
          />
          <FeatureCard
            icon="lucide:database"
            color="#9b59b6"
            title={t('landing.featDataTitle')}
            desc={
              <>
                {t('landing.featDataDescPre')} <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="ui-fw-bold" style={{ color: '#f28b05', textDecoration: 'none' }}>Supabase</a> {t('landing.featDataDescPost')}
              </>
            }
          />
          <FeatureCard
            icon="lucide:zap"
            color="#f1c40f"
            title={t('landing.featOfflineTitle')}
            desc={t('landing.featOfflineDesc')}
          />
          <FeatureCard
            icon="lucide:calculator"
            color="#099b46"
            title={t('landing.featCalcTitle')}
            desc={t('landing.featCalcDesc')}
            href="/calculator"
            linkLabel={t('landing.featCalcCta')}
          />
        </div>
      </main>

      <footer className="ui-fs-sm" style={{ padding: '30px', textAlign: 'center', borderTop: '1px solid #f0f0f0', color: '#94a3b8' }}>
        &copy; {new Date().getFullYear()} tinypos. {t('landing.footer')}
      </footer>
    </div>
  );
}

const linkButton = { background: 'none', border: 'none', padding: 0, color: '#0d3a66', fontWeight: 800, fontSize: 'inherit', textDecoration: 'underline', textUnderlineOffset: '4px', cursor: 'pointer' };

function FeatureCard({ icon, title, desc, color, href, linkLabel }) {
  return (
    <div className="ui-r-xl ui-stack" style={{ flex: '1 1 300px', textAlign: 'center', padding: '32px', background: 'white', border: '1px solid #f0f0f0', transition: 'all 0.3s ease', alignItems: 'center' }}>
      <div className="ui-r-xl ui-center ui-fs-2xl" style={{
        width: '64px',
        height: '64px',
        background: `${color}15`,
        color: color,
        margin: '0 auto 20px'
      }}>
        <Icon icon={icon} />
      </div>
      <h3 className="ui-fs-lg ui-fw-heavy" style={{ color: '#0d3a66', marginBottom: '12px' }}>{title}</h3>
      <p className="ui-flex-1 ui-fs-md" style={{ color: '#546e7a', lineHeight: '1.6', margin: 0 }}>{desc}</p>
      {href && (
        <a
          href={href}
          className="ui-r-md ui-gap-2 ui-fs-md ui-fw-heavy" style={{ marginTop: '20px', display: 'inline-flex', alignItems: 'center', padding: '10px 22px', background: color, color: 'white', textDecoration: 'none' }}
        >
          {linkLabel}
        </a>
      )}
    </div>
  );
}
