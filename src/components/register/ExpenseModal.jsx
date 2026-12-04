import { useTranslation } from '../../hooks/useTranslation';
import css from './ExpenseModal.module.css';

function ExpenseModal({ isExpenseModalOpen, setIsExpenseModalOpen, expenseForm, setExpenseForm, handleSaveExpense, isSavingExpense = false }) {
  const { t } = useTranslation();

  if (!isExpenseModalOpen) return null;

  return (
    <div className={`ui-overlay ${css.overlay}`}>
      <div className={`ui-modal fade-in ${css.modal}`}>
        <div className={`ui-row ui-spread ${css.rowTitle}`}>
          <h2 className={`ui-text-main ${css.title}`}>{t('exp.title')}</h2>
          <button onClick={() => setIsExpenseModalOpen(false)} aria-label={t('common.close')} className="ui-icon-btn ui-text-main">✕</button>
        </div>
        <p className={`ui-text-muted ${css.rowTitle}`}>{t('exp.subtitle')}</p>
        <div className="ui-stack ui-gap-5">
          <div>
            <label className={`ui-text-main ui-fw-bold ${css.amount}`}>{t('exp.amount')}</label>
            <input type="number" step="0.01" placeholder={t('expense.amountPlaceholder')} value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} className={`ui-input ui-r-sm ui-fs-lg ${css.inputAmountPlaceholder}`} />
          </div>
          <div>
            <label className={`ui-text-main ui-fw-bold ${css.amount}`}>{t('expense.categoryLabel')}</label>
            <select value={expenseForm.category || 'General'} onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })} className={`ui-input ui-r-sm ui-fs-lg ${css.inputAmountPlaceholder}`}>
              <option value="General">{t('expense.catGeneral')}</option>
              <option value="Inventario">{t('expense.catInventory')}</option>
              <option value="Marketing">{t('expense.catMarketing')}</option>
              <option value="Operativo">{t('expense.catOperational')}</option>
              <option value="Nómina">{t('expense.catPayroll')}</option>
            </select>
          </div>
          <div>
            <label className={`ui-text-main ui-fw-bold ${css.amount}`}>{t('exp.reason')}</label>
            <input type="text" placeholder={t('exp.reasonPlaceholder')} value={expenseForm.reason} onChange={(e) => setExpenseForm({ ...expenseForm, reason: e.target.value })} className={`ui-input ui-r-sm ui-fs-lg ${css.inputAmountPlaceholder}`} />
          </div>
          <button
            onClick={handleSaveExpense}
            disabled={isSavingExpense}
            className={`ui-btn ui-btn--lg ui-btn--block ui-btn--solid ${css.saveBtn}`}
            data-saving={isSavingExpense || undefined}
          >
            {isSavingExpense ? t('expense.saving') : t('exp.btnWithdraw')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExpenseModal;