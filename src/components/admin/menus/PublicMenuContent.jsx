import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import InfoTip from '../../shared/InfoTip';
import { useTranslation } from '../../../hooks/useTranslation';

// Per-item public-menu metadata (roast date + WhatsApp link), edited here in
// the Menús Públicos tab rather than the catalog/register item form — these
// fields only affect the customer-facing menu. Values persist onto the item's
// menu_items.data jsonb via onSet (Admin.handleSetItemPublicFields), so the
// public-menu RPCs pick them up without any catalog-form changes.
export function PublicMenuContent({ menuData, onSet }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  if (!onSet) return null;

  const categories = menuData?.categories || {};
  const categoryOrder = (menuData?.categoryOrder && menuData.categoryOrder.length)
    ? menuData.categoryOrder
    : Object.keys(categories);
  const hasItems = categoryOrder.some(c => (categories[c] || []).length > 0);

  return (
    <div className="ui-border ui-r-card" style={{ background: 'var(--bg-surface)', marginTop: 24, overflow: 'hidden' }}>
      <button onClick={() => setExpanded(e => !e)} className="ui-row ui-spread ui-gap-4 ui-text-main ui-clickable" style={{ width: '100%', padding: 20, background: 'transparent', border: 'none' }}>
        <span className="ui-row ui-gap-4 ui-fs-md ui-fw-heavy">
          <Icon icon="lucide:calendar-clock" style={{ color: 'var(--brand-color)' }} />
          {t('menusTab.contentTitle')}
        </span>
        <Icon icon={expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'} />
      </button>
      {expanded && (
        <div className="ui-sep-t ui-stack ui-gap-6" style={{ padding: 20 }}>
          <p className="ui-text-muted ui-fs-sm" style={{ margin: 0 }}>
            {t('menusTab.contentDesc')}{' '}
            <InfoTip text={t('menusTab.contentInfo')} section="menus" />
          </p>
          {!hasItems && <p className="ui-text-muted" style={{ margin: 0 }}>{t('menusTab.noItems')}</p>}
          {categoryOrder.map(cat => {
            const items = categories[cat] || [];
            if (items.length === 0) return null;
            return (
              <div key={cat} className="ui-stack ui-gap-4">
                <div className="ui-text-muted ui-fs-sm ui-fw-heavy" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>{cat}</div>
                {items.map(item => <PublicItemRow key={item.id} item={item} onSet={onSet} />)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// One item's roast date + WhatsApp inputs. Local draft for the URL so typing is
// smooth and only commits on blur (each commit is a cloud write); the date is a
// discrete value so it commits on change.
function PublicItemRow({ item, onSet }) {
  const { t } = useTranslation();
  const [wa, setWa] = useState(item.whatsappUrl || '');
  useEffect(() => { setWa(item.whatsappUrl || ''); }, [item.whatsappUrl]);

  const commitWa = () => {
    const next = wa.trim();
    if (next !== (item.whatsappUrl || '')) onSet(item.id, { whatsappUrl: next });
  };

  return (
    <div className="ui-r-md ui-border ui-row ui-wrap ui-gap-4" style={{ padding: '10px 12px', background: 'var(--bg-main)' }}>
      <div className="ui-row ui-gap-3" style={{ minWidth: 160, flex: '1 1 160px' }}>
        <span className="ui-fs-lg" aria-hidden>{item.emoji || '•'}</span>
        <span className="ui-text-main ui-fw-bold" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
      </div>
      <input
        type="date"
        value={item.roastDate || ''}
        onChange={(e) => onSet(item.id, { roastDate: e.target.value })}
        title={t('menusTab.dateTitle')}
        className="ui-r-md ui-border ui-text-main ui-fw-bold" style={{ padding: '10px 12px', background: 'var(--bg-surface)', outline: 'none' }}
      />
      <input
        type="url"
        inputMode="url"
        value={wa}
        onChange={(e) => setWa(e.target.value)}
        onBlur={commitWa}
        placeholder="https://wa.me/52..."
        title={t('menusTab.waTitle')}
        className="ui-r-md ui-border ui-text-main ui-fw-bold" style={{ flex: '2 1 220px', minWidth: 180, padding: '10px 12px', background: 'var(--bg-surface)', outline: 'none' }}
      />
    </div>
  );
}
