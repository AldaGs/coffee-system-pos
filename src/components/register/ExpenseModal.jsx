import { useTranslation } from '../../hooks/useTranslation';

function ExpenseModal({ isExpenseModalOpen, setIsExpenseModalOpen, expenseForm, setExpenseForm, handleSaveExpense, isSavingExpense = false }) {
  const { t } = useTranslation();

  if (!isExpenseModalOpen) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 100 }}>
      <div className="modal-content fade-in" style={{ maxWidth: '400px' }}>
        <div className="ui-row ui-spread" style={{ marginBottom: '20px' }}>
          <h2 className="ui-text-main" style={{ margin: 0 }}>{t('exp.title')}</h2>
          <button onClick={() => setIsExpenseModalOpen(false)} aria-label={t('common.close')} className="ui-icon-btn ui-text-main">✕</button>
        </div>
        <p className="ui-text-muted" style={{ marginBottom: '20px' }}>{t('exp.subtitle')}</p>
        <div className="ui-stack ui-gap-5">
          <div>
            <label className="ui-text-main ui-fw-bold" style={{ display: 'block', marginBottom: '8px' }}>{t('exp.amount')}</label>
            <input type="number" step="0.01" placeholder={t('expense.amountPlaceholder')} value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} className="ui-input ui-r-sm ui-fs-lg" style={{ padding: '15px' }} />
          </div>
          <div>
            <label className="ui-text-main ui-fw-bold" style={{ display: 'block', marginBottom: '8px' }}>{t('expense.categoryLabel')}</label>
            <select value={expenseForm.category || 'General'} onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })} className="ui-input ui-r-sm ui-fs-lg" style={{ padding: '15px' }}>
              <option value="General">{t('expense.catGeneral')}</option>
              <option value="Inventario">{t('expense.catInventory')}</option>
              <option value="Marketing">{t('expense.catMarketing')}</option>
              <option value="Operativo">{t('expense.catOperational')}</option>
              <option value="Nómina">{t('expense.catPayroll')}</option>
            </select>
          </div>
          <div>
            <label className="ui-text-main ui-fw-bold" style={{ display: 'block', marginBottom: '8px' }}>{t('exp.reason')}</label>
            <input type="text" placeholder={t('exp.reasonPlaceholder')} value={expenseForm.reason} onChange={(e) => setExpenseForm({ ...expenseForm, reason: e.target.value })} className="ui-input ui-r-sm ui-fs-lg" style={{ padding: '15px' }} />
          </div>
          <button
            onClick={handleSaveExpense}
            disabled={isSavingExpense}
            className="ui-btn ui-btn--lg ui-btn--block ui-btn--solid"
            style={{ marginTop: '10px', ...(isSavingExpense && { '--tone': 'var(--text-muted)' }) }}
          >
            {isSavingExpense ? t('expense.saving') : t('exp.btnWithdraw')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExpenseModal;