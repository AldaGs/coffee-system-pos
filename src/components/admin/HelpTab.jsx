import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { helpContent, helpGroupLabels } from '../../utils/helpContent';
import css from './HelpTab.module.css';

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
      className={`ui-r-pill ui-gap-1 ui-fs-xs ui-fw-bold ${css.text}`} style={{ background: s.bg, color: s.color }}
    >
      <Icon icon={s.icon} className={css.Icon} />
      {label}
    </span>
  );
}

function HelpSection({ section, badgeLabels, doLabel, fieldsLabel, isOpen, onToggle }) {
  return (
    <div
      id={`help-${section.id}`}
      className={`ui-border ui-r-md ${css.box}`}
    >
      <button
        onClick={onToggle}
        className={`ui-row ui-gap-4 ui-text-main ui-clickable ${css.row}`}
      >
        <Icon icon={section.icon} className={css.Icon2} />
        <span className="ui-flex-1 ui-fs-md ui-fw-bold">{section.title}</span>
        {(section.badges || []).map((b) => (
          <Badge key={b} kind={b} label={badgeLabels[b]} />
        ))}
        <Icon
          icon="lucide:chevron-down"
          className={css.Icon3} style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }}
        />
      </button>

      {isOpen && (
        <div className={`ui-stack ui-gap-5 ${css.stack}`}>
          <p className={`ui-text-main ${css.text2}`}>{section.what}</p>
          <p className={`ui-text-muted ui-fs-sm ${css.text2}`}>{section.how}</p>

          {section.fields && section.fields.length > 0 && (
            <div>
              <div className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.box2}`}>
                {fieldsLabel}
              </div>
              <dl className={`ui-stack ui-gap-4 ${css.stack2}`}>
                {section.fields.map((f, i) => (
                  <div key={i} className={css.box3}>
                    <dt className="ui-text-main ui-fs-md ui-fw-bold">{f.name}</dt>
                    <dd className={`ui-text-muted ui-fs-sm ${css.dd}`}>{f.desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div>
            <div className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.box2}`}>
              {doLabel}
            </div>
            <div className="ui-stack ui-gap-3">
              {section.do.map((step, i) => (
                <div key={i} className={`ui-flex ui-gap-4 ${css.row2}`}>
                  <Icon icon="lucide:check-circle-2" className={css.Icon4} />
                  <div className={css.box4}>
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
    <div className={css.boxTitle}>
      <div className={`ui-row ui-gap-4 ${css.rowTitle}`}>
        <Icon icon="lucide:life-buoy" className={css.Icon5} />
        <h2 className={`ui-text-main ui-fs-xl ui-fw-heavy ${css.stack2}`}>{t('help.title')}</h2>
      </div>
      <p className={`ui-text-muted ${css.intro}`}>{t('help.intro')}</p>

      <div className={css.boxSearchPlaceholder}>
        <Icon
          icon="lucide:search"
 className={css.Icon6}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('help.searchPlaceholder')}
          className={`ui-r-md ui-border ui-text-main ui-fs-md ${css.inputSearchPlaceholder}`}
        />
      </div>

      {groups.length === 0 && (
        <p className={`ui-text-muted ${css.noResults}`}>{t('help.noResults')}</p>
      )}

      {groups.map(({ group, items }) => (
        <div key={group} className={css.boxDoLabel}>
          <h3 className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.title}`}>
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
