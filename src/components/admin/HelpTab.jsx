import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { helpContent, helpGroupLabels } from '../../utils/helpContent';

// In-app help / user guide. Renders the bilingual articles from helpContent.js
// for whichever language the shop has selected (settings.language). Used both as
// an Admin tab and, wrapped in HelpModal, from the Register.
//
// Layout: intro → search box → collapsible sections grouped Register then Admin.
// Mode badges (Advanced / Cloud) explain why a tab may be hidden in Lite/Local.

const BADGE_STYLES = {
  advanced: { icon: 'lucide:zap', bg: 'rgba(234,179,8,0.15)', color: '#b45309' },
  cloud: { icon: 'lucide:cloud', bg: 'rgba(59,130,246,0.15)', color: '#2563eb' },
};

function Badge({ kind, label }) {
  const s = BADGE_STYLES[kind] || BADGE_STYLES.advanced;
  return (
    <span
      className="ui-r-pill ui-gap-1 ui-fs-xs ui-fw-bold" style={{
        display: 'inline-flex',
        alignItems: 'center',
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
        padding: '2px 8px',
        background: s.bg,
        color: s.color
      }}
    >
      <Icon icon={s.icon} style={{ fontSize: '0.75rem' }} />
      {label}
    </span>
  );
}

function HelpSection({ section, badgeLabels, doLabel, fieldsLabel, isOpen, onToggle }) {
  return (
    <div
      id={`help-${section.id}`}
      className="ui-border ui-r-md" style={{
        scrollMarginTop: '16px',
        background: 'var(--bg-surface)',
        overflow: 'hidden'
      }}
    >
      <button
        onClick={onToggle}
        className="ui-row ui-gap-4 ui-text-main ui-clickable" style={{
          width: '100%',
          padding: '14px 16px',
          background: 'transparent',
          border: 'none',
          textAlign: 'left'
        }}
      >
        <Icon icon={section.icon} style={{ fontSize: '1.25rem', color: 'var(--brand-color)', flexShrink: 0 }} />
        <span className="ui-flex-1 ui-fs-md ui-fw-bold">{section.title}</span>
        {(section.badges || []).map((b) => (
          <Badge key={b} kind={b} label={badgeLabels[b]} />
        ))}
        <Icon
          icon="lucide:chevron-down"
          style={{ fontSize: '1.1rem', color: 'var(--text-muted)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}
        />
      </button>

      {isOpen && (
        <div className="ui-stack ui-gap-5" style={{ padding: '0 16px 18px' }}>
          <p className="ui-text-main" style={{ margin: 0, lineHeight: 1.55 }}>{section.what}</p>
          <p className="ui-text-muted ui-fs-sm" style={{ margin: 0, lineHeight: 1.55 }}>{section.how}</p>

          {section.fields && section.fields.length > 0 && (
            <div>
              <div className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                {fieldsLabel}
              </div>
              <dl className="ui-stack ui-gap-4" style={{ margin: 0 }}>
                {section.fields.map((f, i) => (
                  <div key={i} style={{ borderLeft: '1.5px solid var(--brand-color)', paddingLeft: '12px' }}>
                    <dt className="ui-text-main ui-fs-md ui-fw-bold">{f.name}</dt>
                    <dd className="ui-text-muted ui-fs-sm" style={{ margin: '2px 0 0', lineHeight: 1.5 }}>{f.desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div>
            <div className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
              {doLabel}
            </div>
            <div className="ui-stack ui-gap-3">
              {section.do.map((step, i) => (
                <div key={i} className="ui-flex ui-gap-4" style={{ alignItems: 'flex-start' }}>
                  <Icon icon="lucide:check-circle-2" style={{ fontSize: '1rem', color: 'var(--brand-color)', marginTop: '3px', flexShrink: 0 }} />
                  <div style={{ lineHeight: 1.5 }}>
                    <span className="ui-text-main ui-fw-bold">{step.action}. </span>
                    <span className="ui-text-muted">{step.steps}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HelpTab({ initialSection = null }) {
  const { t, lang } = useTranslation();
  const sections = helpContent[lang] || helpContent.en;
  const groupLabels = helpGroupLabels[lang] || helpGroupLabels.en;
  const badgeLabels = { advanced: t('help.badgeAdvanced'), cloud: t('help.badgeCloud') };

  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(initialSection);

  // Deep link from an InfoTip "Learn more" (or ?section=): open that article and scroll to it.
  useEffect(() => {
    if (!initialSection) return;
    setOpenId(initialSection);
    requestAnimationFrame(() => document.getElementById(`help-${initialSection}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [initialSection]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter((s) => {
      const hay = [
        s.title, s.what, s.how,
        ...(s.do || []).flatMap((d) => [d.action, d.steps]),
        ...(s.fields || []).flatMap((f) => [f.name, f.desc]),
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [sections, query]);

  const groups = useMemo(() => {
    const order = ['register', 'admin'];
    return order
      .map((g) => ({ group: g, items: filtered.filter((s) => s.group === g) }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  const toggle = (id) => setOpenId((cur) => (cur === id ? null : id));

  return (
    <div style={{ maxWidth: '860px' }}>
      <div className="ui-row ui-gap-4" style={{ marginBottom: '6px' }}>
        <Icon icon="lucide:life-buoy" style={{ fontSize: '1.8rem', color: 'var(--brand-color)' }} />
        <h2 className="ui-text-main ui-fs-xl ui-fw-heavy" style={{ margin: 0 }}>{t('help.title')}</h2>
      </div>
      <p className="ui-text-muted" style={{ marginTop: 0, marginBottom: '18px', lineHeight: 1.55 }}>{t('help.intro')}</p>

      <div style={{ position: 'relative', marginBottom: '20px' }}>
        <Icon
          icon="lucide:search"
          style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1.1rem', color: 'var(--text-muted)' }}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('help.searchPlaceholder')}
          className="ui-r-md ui-border ui-text-main ui-fs-md" style={{
            width: '100%',
            padding: '12px 14px 12px 42px',
            background: 'var(--bg-surface)',
            boxSizing: 'border-box'
          }}
        />
      </div>

      {groups.length === 0 && (
        <p className="ui-text-muted" style={{ textAlign: 'center', padding: '32px 0' }}>{t('help.noResults')}</p>
      )}

      {groups.map(({ group, items }) => (
        <div key={group} style={{ marginBottom: '26px' }}>
          <h3 className="ui-text-muted ui-fs-sm ui-fw-heavy" style={{ margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {groupLabels[group]}
          </h3>
          <div className="ui-stack ui-gap-4">
            {items.map((section) => (
              <HelpSection
                key={section.id}
                section={section}
                badgeLabels={badgeLabels}
                doLabel={t('help.doLabel')}
                fieldsLabel={t('help.fieldsLabel')}
                isOpen={openId === section.id}
                onToggle={() => toggle(section.id)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default HelpTab;
