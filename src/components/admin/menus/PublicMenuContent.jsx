import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import InfoTip from '../../shared/InfoTip';
import { useTranslation } from '../../../hooks/useTranslation';
import css from './PublicMenuContent.module.css';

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
    <div className={`ui-border ui-r-card ${css.boxContentTitle}`}>
      <button onClick={() => setExpanded(e => !e)} className={`ui-row ui-spread ui-gap-4 ui-text-main ui-clickable ${css.rowContentTitle}`}>
        <span className="ui-row ui-gap-4 ui-fs-md ui-fw-heavy">
          <Icon icon="lucide:calendar-clock" className={css.Icon} />
          {t('menusTab.contentTitle')}
        </span>
        <Icon icon={expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'} />
      </button>
      {expanded && (
        <div className={`ui-sep-t ui-stack ui-gap-6 ${css.stackContentDesc}`}>
          <p className={`ui-text-muted ui-fs-sm ${css.contentDesc}`}>
            {t('menusTab.contentDesc')}{' '}
            <InfoTip text={t('menusTab.contentInfo')} section="menus" />
          </p>
          {!hasItems && <p className={`ui-text-muted ${css.contentDesc}`}>{t('menusTab.noItems')}</p>}
          {categoryOrder.map(cat => {
            const items = categories[cat] || [];
            if (items.length === 0) return null;
            return (
              <div key={cat} className="ui-stack ui-gap-4">
                <div className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.box}`}>{cat}</div>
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
    <div className={`ui-r-md ui-border ui-row ui-wrap ui-gap-4 ${css.rowDateTitle}`}>
      <div className={`ui-row ui-gap-3 ${css.row}`}>
        <span className="ui-fs-lg" aria-hidden>{item.emoji || '•'}</span>
        <span className={`ui-text-main ui-fw-bold ${css.text}`}>{item.name}</span>
      </div>
      <input
        type="date"
        value={item.roastDate || ''}
        onChange={(e) => onSet(item.id, { roastDate: e.target.value })}
        title={t('menusTab.dateTitle')}
        className={`ui-r-md ui-border ui-text-main ui-fw-bold ${css.inputDateTitle}`}
      />
      <input
        type="url"
        inputMode="url"
        value={wa}
        onChange={(e) => setWa(e.target.value)}
        onBlur={commitWa}
        placeholder="https://wa.me/52..."
        title={t('menusTab.waTitle')}
        className={`ui-r-md ui-border ui-text-main ui-fw-bold ${css.inputWaTitle}`}
      />
    </div>
  );
}
