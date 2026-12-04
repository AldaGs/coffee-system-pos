import { useTranslation } from '../../hooks/useTranslation';
import HelpTab from '../admin/HelpTab';
import css from './HelpModal.module.css';

// Register-facing wrapper around HelpTab so cashiers can open the same help
// content without entering the Admin panel. HelpTab renders its own heading,
// search, and sections; this just frames it in a scrollable modal.
function HelpModal({ isOpen, onClose }) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className={`modal-overlay ${css.boxClose}`} onClick={onClose}>
      <div
        className={`modal-content fade-in ${css.boxClose2}`}

        onClick={(e) => e.stopPropagation()}
      >
        <div className={`ui-flex ${css.rowClose}`}>
          <button
            onClick={onClose}
            aria-label={t('common.close')}
            className={`ui-text-main ui-fs-xl ui-clickable ${css.btnClose}`}
          >
            ✕
          </button>
        </div>
        <HelpTab />
      </div>
    </div>
  );
}

export default HelpModal;
