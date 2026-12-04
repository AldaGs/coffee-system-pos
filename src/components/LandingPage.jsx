import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { translations } from '../utils/translations';
import css from './LandingPage.module.css';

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
    <div className={`ui-stack ${css.stackSwitchLangAria}`}>

      {/* NAVIGATION BAR */}
      <nav className={`ui-row ui-spread ${css.rowSwitchLangAria}`}>
        <div className="ui-row ui-gap-4">
          <div className={`ui-r-pill ui-center ui-fs-xl ${css.center}`}>
            <img
              src="/icon.svg"
              alt="tinypos"
              className={`ui-r-md ${css.image}`}
            />
          </div>
          <h1 className={`ui-fs-xl ui-fw-heavy ${css.h1}`}>tinypos</h1>
        </div>

        <div className="ui-row ui-gap-6">
        <button
          onClick={toggleLang}
          aria-label={t('landing.switchLangAria')}
          className={`ui-r-pill ui-row ui-gap-2 ui-fs-md ui-fw-bold ui-clickable ${css.rowSwitchLangAria2}`}
        >
          <Icon icon="lucide:globe" />
          {lang === 'es' ? 'English' : 'Español'}
        </button>
        <a
          href="https://github.com/AldaGs/coffee-system-pos"
          aria-label={t('landing.viewSource')}
          target="_blank"
          rel="noopener noreferrer"
          className={`ui-row ui-gap-3 ui-fs-lg ui-fw-bold ${css.rowViewSource}`}
        >
          <Icon icon="mdi:github" fontSize="1.4rem" aria-hidden />
          <span className="landing-hide-narrow">{t('landing.viewSource')}</span>
        </a>
        </div>
      </nav>

      {/* HERO SECTION */}
      <main className={`ui-stack ui-flex-1 ${css.stackHeroTitle}`}>
        <div className={`fade-in ${css.boxHeroTitle}`}>
          <h2 className={`ui-fw-heavy ${css.heroTitle}`}>
            {t('landing.heroTitle')} <span className={css.heroHighlight}>{t('landing.heroHighlight')}</span>
          </h2>
          <p className={css.heroSubtitle}>
            {t('landing.heroSubtitle')}
          </p>

          {/* PRIMARY CTA: zero-infrastructure local start. */}
          <div className={`ui-stack ui-gap-5 ${css.stackStartLocal}`}>
            <button
              onClick={() => onSelectMode('local')}
              className={`ui-r-lg ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${css.startLocal}`}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <Icon icon="lucide:rocket" />
              {t('landing.startLocal')}
            </button>
            <span className={`ui-fs-md ui-fw-regular ${css.startLocalHint}`}>
              {t('landing.startLocalHint')}
            </span>
          </div>

          {/* RETURNING USERS: sign in to a cloud-backed store. Local stores can't be
              opened from another device, so say so right here. */}
          <p className={`ui-fs-md ${css.signInPrompt}`}>
            {t('landing.signInPrompt')}{' '}
            <button onClick={() => onSelectMode('connect')} style={linkButton}>{t('landing.signIn')}</button>
          </p>
          <p className={`ui-fs-sm ${css.deviceNote}`}>
            {t('landing.deviceNote')}
          </p>

          {/* NEW STORE ON THE CLOUD FROM DAY ONE (the original setup flow), demoted:
              local stores can upgrade later from General Settings. */}
          <p className={`ui-fs-md ${css.textCreateCloud}`}>
            <button onClick={() => onSelectMode('new')} style={{ ...linkButton, fontWeight: 600, color: '#546e7a' }}>{t('landing.createCloud')}</button>
          </p>

          {/* --- ADD THIS SECONDARY LINK --- */}
          <button
            onClick={onShowGuide}
            className={`ui-gap-3 ui-fs-md ui-fw-bold ui-clickable ${css.btnGuideLink}`}
          >
            <div className={`ui-flex ui-gap-3 ui-fs-md ui-fw-bold ${css.rowGuideLink}`}>
              <Icon icon="lucide:book-open" />
              <span className={css.guideLink}>
                {t('landing.guideLink')}
              </span>
            </div>
            <span className={`ui-fs-md ui-fw-regular ${css.startLocalHint}`}>
              {t('landing.guideHint')}
            </span>
          </button>
        </div>

        {/* FEATURE HIGHLIGHTS */}
        <div className={`ui-flex ui-wrap ui-gap-8 ${css.rowFeatHardwareTitle}`}>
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
                {t('landing.featDataDescPre')} <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className={`ui-fw-bold ${css.a}`}>Supabase</a> {t('landing.featDataDescPost')}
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

      <footer className={`ui-fs-sm ${css.footer}`}>
        &copy; {new Date().getFullYear()} tinypos. {t('landing.footer')}
      </footer>
    </div>
  );
}

const linkButton = { background: 'none', border: 'none', padding: 0, color: '#0d3a66', fontWeight: 800, fontSize: 'inherit', textDecoration: 'underline', textUnderlineOffset: '4px', cursor: 'pointer' };

function FeatureCard({ icon, title, desc, color, href, linkLabel }) {
  return (
    <div className={`ui-r-xl ui-stack ${css.stack}`}>
      <div className={`ui-r-xl ui-center ui-fs-2xl ${css.center2}`} style={{ background: `${color}15`, color: color }}>
        <Icon icon={icon} />
      </div>
      <h3 className={`ui-fs-lg ui-fw-heavy ${css.title}`}>{title}</h3>
      <p className={`ui-flex-1 ui-fs-md ${css.row}`}>{desc}</p>
      {href && (
        <a
          href={href}
          className={`ui-r-md ui-gap-2 ui-fs-md ui-fw-heavy ${css.a2}`} style={{ background: color }}
        >
          {linkLabel}
        </a>
      )}
    </div>
  );
}
