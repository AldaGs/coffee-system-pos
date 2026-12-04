import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import s from './EditDrinkModal.module.css';

function EditDrinkModal({ editingDrink, setEditingDrink, menuData, toggleModifierForDrink }) {
  const { t } = useTranslation();

  if (!editingDrink) return null;

  return (
    <div className={`modal-overlay ${s.boxTitle}`}>
      <div className={`modal-content fade-in ui-r-2xl ui-border ${s.boxTitle2}`}>
        <div className={`ui-row ui-spread ${s.rowTitle}`}>
          <div className="ui-row ui-gap-4">
            <div className={`ui-r-lg ui-border ui-center ${s.center}`}>
              <Icon icon="lucide:settings-2" className={s.Icon} />
            </div>
            <h2 className={`ui-text-main ui-fs-xl ui-fw-heavy ${s.title}`}>{t('edit.title')}</h2>
          </div>
          <button 
            onClick={() => setEditingDrink(null)} 
            className={`ui-border ui-r-md ui-center ui-text-main ui-clickable ${s.center2}`}
          >
            <Icon icon="lucide:x" className={s.Icon2} />
          </button>
        </div>

        <p className={`ui-text-muted ui-fs-lg ${s.subtitle}`}>
          {t('edit.subtitle')} <span className="ui-text-brand ui-fw-heavy">{editingDrink.drink.name}</span>.
        </p>

        <div className={`ui-stack ui-gap-4 ${s.stack}`}>
          {Object.keys(menuData.modifierGroups).map(groupKey => {
            const isAssigned = editingDrink.drink.allowedModifiers.includes(groupKey);
            return (
              <label 
                key={groupKey} 
                className={`ui-r-xl ui-row ui-gap-5 ui-clickable ${s.row} ${(isAssigned) ? s.rowOn : s.rowOff} ${(isAssigned) ? s.rowOn2 : s.rowOff2}`}
              >
                <div className={`ui-center ${s.center3}`}>
                  <input 
                    type="checkbox" 
                    checked={isAssigned} 
                    onChange={() => toggleModifierForDrink(groupKey)} 
                    className={`ui-clickable ${s.input}`} 
                  />
                </div>
                <span className={`ui-fs-lg ui-fw-heavy ${s.text} ${(isAssigned) ? s.textOn : s.textOff}`}>
                  {groupKey.replace('_', ' ')}
                </span>
                {isAssigned && (
                  <Icon icon="lucide:check" className={s.Icon3} />
                )}
              </label>
            );
          })}
        </div>

        <button 
          onClick={() => setEditingDrink(null)} 
          className={`ui-r-xl ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${s.btnDone}`}
        >
          <Icon icon="lucide:save" />
          {t('edit.btnDone')}
        </button>
      </div>
    </div>
  );
}

export default EditDrinkModal;