import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';

function EditDrinkModal({ editingDrink, setEditingDrink, menuData, toggleModifierForDrink }) {
  const { t } = useTranslation();

  if (!editingDrink) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 'var(--z-overlay)', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
      <div className="modal-content fade-in ui-r-2xl ui-border" style={{ maxWidth: '500px', background: 'var(--bg-surface)', padding: '32px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div className="ui-row ui-spread" style={{ marginBottom: '24px' }}>
          <div className="ui-row ui-gap-4">
            <div className="ui-r-lg ui-border ui-center" style={{ height: '48px', width: '48px', background: 'var(--bg-main)' }}>
              <Icon icon="lucide:settings-2" style={{ fontSize: '1.5rem', color: 'var(--brand-color)' }} />
            </div>
            <h2 className="ui-text-main ui-fs-xl ui-fw-heavy" style={{ margin: 0 }}>{t('edit.title')}</h2>
          </div>
          <button 
            onClick={() => setEditingDrink(null)} 
            className="ui-border ui-r-md ui-center ui-text-main ui-clickable" style={{ background: 'var(--bg-main)', width: '40px', height: '40px' }}
          >
            <Icon icon="lucide:x" style={{ fontSize: '1.2rem' }} />
          </button>
        </div>

        <p className="ui-text-muted ui-fs-lg" style={{ marginBottom: '32px', lineHeight: '1.5' }}>
          {t('edit.subtitle')} <span className="ui-text-brand ui-fw-heavy">{editingDrink.drink.name}</span>.
        </p>

        <div className="ui-stack ui-gap-4" style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '8px' }}>
          {Object.keys(menuData.modifierGroups).map(groupKey => {
            const isAssigned = editingDrink.drink.allowedModifiers.includes(groupKey);
            return (
              <label 
                key={groupKey} 
                className="ui-r-xl ui-row ui-gap-5 ui-clickable" style={{
                  padding: '20px',
                  border: `1px solid ${isAssigned ? 'var(--brand-color)' : 'var(--border)'}`,
                  background: isAssigned ? 'rgba(52, 152, 219, 0.05)' : 'var(--bg-main)',
                  transition: 'all 0.2s',
                  boxShadow: isAssigned ? '0 4px 12px rgba(52, 152, 219, 0.1)' : 'none'
                }}
              >
                <div className="ui-center" style={{ position: 'relative' }}>
                  <input 
                    type="checkbox" 
                    checked={isAssigned} 
                    onChange={() => toggleModifierForDrink(groupKey)} 
                    className="ui-clickable" style={{ width: '24px', height: '24px', accentColor: 'var(--brand-color)' }} 
                  />
                </div>
                <span className="ui-fs-lg ui-fw-heavy" style={{ textTransform: 'capitalize', color: isAssigned ? 'var(--text-main)' : 'var(--text-muted)' }}>
                  {groupKey.replace('_', ' ')}
                </span>
                {isAssigned && (
                  <Icon icon="lucide:check" style={{ marginLeft: 'auto', color: 'var(--brand-color)', fontSize: '1.2rem' }} />
                )}
              </label>
            );
          })}
        </div>

        <button 
          onClick={() => setEditingDrink(null)} 
          className="ui-r-xl ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable" style={{ width: '100%', padding: '18px', background: 'var(--brand-color)', color: 'white', border: 'none', marginTop: '32px', boxShadow: '0 10px 25px rgba(52, 152, 219, 0.3)' }}
        >
          <Icon icon="lucide:save" />
          {t('edit.btnDone')}
        </button>
      </div>
    </div>
  );
}

export default EditDrinkModal;