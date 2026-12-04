import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../../hooks/useTranslation';
import { CommandPalette } from '../../ui/arc';

export default function AdminSidebar({
  tabs, activeTab, isAdvanced, shopName, isOpen, onClose, onOpenTab, onGoToSettings, onLogout, onBackToRegister,
}) {
  const { t } = useTranslation();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Ctrl/⌘+K opens the section search from anywhere in the dashboard.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const isLocked = (tab) => tab.advancedOnly && !isAdvanced;

  return (
    <>
      {isPaletteOpen && (
        <div className="arc-palette-overlay" onClick={(e) => { if (e.target === e.currentTarget) setIsPaletteOpen(false); }}>
          <div className="arc">
            <CommandPalette
              autoFocus
              label={t('admin.paletteSearch')}
              placeholder={t('admin.paletteSearch')}
              emptyTitle={t('admin.paletteEmpty')}
              emptyHint={t('admin.paletteEmptyHint')}
              items={tabs.map((tab) => ({
                id: tab.id,
                label: tab.label,
                group: t('admin.paletteGroup'),
                // Also match without accents, so "analiticas" finds "Analíticas".
                keywords: [tab.id, tab.label.normalize('NFD').replace(/\p{Diacritic}/gu, '')],
                description: isLocked(tab) ? t('admin.paletteLocked') : undefined,
                icon: <Icon icon={tab.icon} />,
              }))}
              onSelect={(item) => { setIsPaletteOpen(false); onOpenTab(tabs.find((tab) => tab.id === item.id)); }}
              onClose={() => setIsPaletteOpen(false)}
            />
          </div>
        </div>
      )}
      <div className={`admin-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}></div>

      <aside className={`admin-aside ${isOpen ? 'open' : ''}`}>
        <div className="ui-row ui-spread ui-shrink-0" style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <h2 className="ui-row ui-gap-3 ui-fs-lg" style={{ margin: 0 }}>
            <Icon icon="lucide:store" style={{ color: 'var(--brand-color)' }} />
            <span>{shopName} | admin</span>
          </h2>
          <button className="desktop-hidden ui-flex ui-fs-xl ui-clickable" onClick={onClose} aria-label={t('common.close')} style={{ background: 'transparent', border: 'none', color: 'white' }}>
            <Icon icon="lucide:x" />
          </button>
        </div>
        <button
          onClick={() => setIsPaletteOpen(true)}
          className="ui-r-sm ui-row ui-gap-4 ui-shrink-0 ui-fs-md ui-clickable" style={{ margin: '12px 16px 0', padding: '10px 14px', background: 'rgba(255,255,255,0.08)', color: 'inherit', border: '1px solid rgba(255,255,255,0.15)' }}
        >
          <Icon icon="lucide:search" />
          <span>{t('admin.paletteOpen')}</span>
        </button>
        <nav className="admin-aside-nav ui-stack ui-gap-1 ui-flex-1" style={{ padding: '16px 0', overflowY: 'auto', minHeight: 0, WebkitOverflowScrolling: 'touch' }}>
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onOpenTab(tab)}
                className="ui-row ui-gap-4 ui-fs-md ui-clickable" style={{
                  padding: '12px 24px',
                  textAlign: 'left',
                  background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
                  border: 'none',
                  color: 'white',
                  opacity: isLocked(tab) ? 0.45 : 1,
                  borderLeft: active ? '2px solid var(--brand-color)' : '2px solid transparent',
                  transition: 'all 0.2s'
                }}
              >
                <Icon icon={tab.icon} style={{ fontSize: '1.2rem', opacity: active ? 1 : 0.7 }} />
                <span className="ui-flex-1">{tab.label}</span>
                {isLocked(tab) && (
                  <span className="ui-r-pill ui-row ui-gap-1 ui-fs-xs ui-fw-bold" style={{ padding: '2px 8px', background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    <Icon icon="lucide:lock" style={{ fontSize: '0.7rem' }} />
                    {t('settings.advancedBadge')}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="ui-stack ui-gap-4 ui-shrink-0" style={{ padding: '24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {!isAdvanced && (
            <div
              onClick={onGoToSettings}
              className="ui-r-md ui-row ui-gap-3 ui-fs-sm ui-clickable" style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', border: '1px dashed rgba(255,255,255,0.2)' }}
              title={t('settings.advancedMode')}
            >
              <Icon icon="lucide:lock" style={{ fontSize: '1rem' }} />
              <span>{t('settings.liteMode')}{t('settings.advancedMode')}</span>
            </div>
          )}
          <button onClick={onLogout} className="ui-r-sm ui-center ui-gap-3 ui-fw-bold ui-clickable" style={{ width: '100%', padding: '12px', background: 'transparent', color: '#ccc', border: '1px solid rgba(255,255,255,0.3)' }}>
            <Icon icon="lucide:log-out" />
            <span>{t('admin.signOut')}</span>
          </button>
          <button onClick={onBackToRegister} className="ui-r-sm ui-center ui-gap-3 ui-fw-bold ui-clickable" style={{ width: '100%', padding: '12px', background: '#bd301e', color: 'white', border: 'none', boxShadow: '0 4px 10px rgba(41, 128, 185, 0.3)' }}>
            <Icon icon="lucide:layout-dashboard" />
            <span>{t('admin.backToReg')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
