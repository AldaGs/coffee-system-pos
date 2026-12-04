import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import css from './EditDrinkModal.module.css';

function EditDrinkModal({ editingDrink, setEditingDrink, menuData, toggleModifierForDrink }) {
  const { t } = useTranslation();

  if (!editingDrink) return null;

  return (
    <div className={`modal-overlay ${css.boxTitle}`}>
      <div className={`modal-content fade-in ui-r-2xl ui-border ${css.boxTitle2}`}>
        <div className={`ui-row ui-spread ${css.rowTitle}`}>
          <div className="ui-row ui-gap-4">
            <div className={`ui-r-lg ui-border ui-center ${css.center}`}>
              <Icon icon="lucide:settings-2" className={css.Icon} />
            </div>
            <h2 className={`ui-text-main ui-fs-xl ui-fw-heavy ${css.title}`}>{t('edit.title')}</h2>
          </div>
          <button 
            onClick={() => setEditingDrink(null)} 
            className={`ui-border ui-r-md ui-center ui-text-main ui-clickable ${css.center2}`}
          >
            <Icon icon="lucide:x" className={css.Icon2} />
          </button>
        </div>

        <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>
          {t('edit.subtitle')} <span className="ui-text-brand ui-fw-heavy">{editingDrink.drink.name}</span>.
        </p>

        <div className={`ui-stack ui-gap-4 ${css.stack}`}>
          {Object.keys(menuData.modifierGroups).map(groupKey => {
            const isAssigned = editingDrink.drink.allowedModifiers.includes(groupKey);
            return (
              <label 
                key={groupKey} 
                className={`ui-r-xl ui-row ui-gap-5 ui-clickable ${css.row} ${(isAssigned) ? css.rowOn : css.rowOff} ${(isAssigned) ? css.rowOn2 : css.rowOff2}`}
              >
                <div className={`ui-center ${css.center3}`}>
                  <input 
                    type="checkbox" 
                    checked={isAssigned} 
                    onChange={() => toggleModifierForDrink(groupKey)} 
                    className={`ui-clickable ${css.input}`} 
                  />
                </div>
                <span className={`ui-fs-lg ui-fw-heavy ${css.text} ${(isAssigned) ? css.textOn : css.textOff}`}>
                  {groupKey.replace('_', ' ')}
                </span>
                {isAssigned && (
                  <Icon icon="lucide:check" className={css.Icon3} />
                )}
              </label>
            );
          })}
        </div>

        <button 
          onClick={() => setEditingDrink(null)} 
          className={`ui-r-xl ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${css.btnDone}`}
        >
          <Icon icon="lucide:save" />
          {t('edit.btnDone')}
        </button>
      </div>
    </div>
  );
}

export default EditDrinkModal;