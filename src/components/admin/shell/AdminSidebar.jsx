import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../../hooks/useTranslation';
import { CommandPalette } from '../../ui/arc';
import s from './AdminSidebar.module.css';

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
        <div className={`ui-row ui-spread ui-shrink-0 ${s.rowClose}`}>
          <h2 className={`ui-row ui-gap-3 ui-fs-lg ${s.row}`}>
            <Icon icon="lucide:store" className={s.Icon} />
            <span>{shopName} | admin</span>
          </h2>
          <button className={`desktop-hidden ui-flex ui-fs-xl ui-clickable ${s.rowClose2}`} onClick={onClose} aria-label={t('common.close')}>
            <Icon icon="lucide:x" />
          </button>
        </div>
        <button
          onClick={() => setIsPaletteOpen(true)}
          className={`ui-r-sm ui-row ui-gap-4 ui-shrink-0 ui-fs-md ui-clickable ${s.rowPaletteOpen}`}
        >
          <Icon icon="lucide:search" />
          <span>{t('admin.paletteOpen')}</span>
        </button>
        <nav className={`admin-aside-nav ui-stack ui-gap-1 ui-flex-1 ${s.stackAdvancedBadge}`}>
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onOpenTab(tab)}
                className={`ui-row ui-gap-4 ui-fs-md ui-clickable ${s.rowAdvancedBadge} ${(active) ? s.rowAdvancedBadgeOn : s.rowAdvancedBadgeOff} ${(isLocked(tab)) ? s.rowAdvancedBadgeOn2 : s.rowAdvancedBadgeOff2}`}
              >
                <Icon icon={tab.icon} className={s.Icon2} style={{ opacity: active ? 1 : 0.7 }} />
                <span className="ui-flex-1">{tab.label}</span>
                {isLocked(tab) && (
                  <span className={`ui-r-pill ui-row ui-gap-1 ui-fs-xs ui-fw-bold ${s.advancedBadge}`}>
                    <Icon icon="lucide:lock" className={s.Icon3} />
                    {t('settings.advancedBadge')}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className={`ui-stack ui-gap-4 ui-shrink-0 ${s.stackAdvancedMode}`}>
          {!isAdvanced && (
            <div
              onClick={onGoToSettings}
              className={`ui-r-md ui-row ui-gap-3 ui-fs-sm ui-clickable ${s.rowAdvancedMode}`}
              title={t('settings.advancedMode')}
            >
              <Icon icon="lucide:lock" className={s.Icon4} />
              <span>{t('settings.liteMode')}{t('settings.advancedMode')}</span>
            </div>
          )}
          <button onClick={onLogout} className={`ui-r-sm ui-center ui-gap-3 ui-fw-bold ui-clickable ${s.centerSignOut}`}>
            <Icon icon="lucide:log-out" />
            <span>{t('admin.signOut')}</span>
          </button>
          <button onClick={onBackToRegister} className={`ui-r-sm ui-center ui-gap-3 ui-fw-bold ui-clickable ${s.centerBackToReg}`}>
            <Icon icon="lucide:layout-dashboard" />
            <span>{t('admin.backToReg')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
