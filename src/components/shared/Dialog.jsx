import { useState, useRef } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Icon } from '@iconify/react';
import css from './Dialog.module.css';

function Dialog({ uiDialog, closeDialog }) {
  const [inputValue, setInputValue] = useState(uiDialog.inputValue || '');
  const previousFocus = useRef(null);
  if (!uiDialog.isOpen) return null;

  const handleConfirm = () => {
    if (uiDialog.onConfirm) {
      if (uiDialog.type === 'prompt') {
        uiDialog.onConfirm(inputValue);
      } else {
        uiDialog.onConfirm();
      }
    }
    closeDialog();
  };

  return (
    <DialogPrimitive.Root open={uiDialog.isOpen} onOpenChange={(open) => { if (!open) closeDialog(); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="modal-overlay" style={{ zIndex: 'var(--z-dialog)' }}>
          <DialogPrimitive.Content
            className="modal-content fade-in"
            style={{ textAlign: 'center', maxWidth: '400px', background: 'var(--bg-surface)' }}
            role="alertdialog"
            aria-modal="true"
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              previousFocus.current = document.activeElement;
              const content = event.currentTarget;
              (content.querySelector('input') || content.querySelector('button:last-child'))?.focus();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              previousFocus.current?.focus();
            }}
            onPointerDownOutside={(event) => event.preventDefault()}
          >
            <div className={`ui-text-brand ${css.box}`} aria-hidden="true">
              {uiDialog.type === 'alert' && <Icon icon="lucide:alert-circle" />}
              {uiDialog.type === 'prompt' && <Icon icon="lucide:plus-circle" />}
              {uiDialog.type === 'confirm' && <Icon icon="lucide:alert-triangle" />}
            </div>
            <DialogPrimitive.Title asChild><h2 className={`ui-text-main ${css.title}`}>{uiDialog.title}</h2></DialogPrimitive.Title>
            <DialogPrimitive.Description asChild><p className={`ui-text-muted ui-fs-lg ${css.text} ${(uiDialog.type === 'prompt') ? css.textOn : css.textOff}`}>{uiDialog.message}</p></DialogPrimitive.Description>


            {uiDialog.type === 'prompt' && (
              <input
                type={uiDialog.inputMode === 'decimal' ? 'text' : 'text'}
                inputMode={uiDialog.inputMode || 'text'}
                value={inputValue}
                onChange={(e) => {
                  const val = e.target.value;
                  if (uiDialog.inputMode === 'decimal') {
                    // Allow only digits, one dot, up to 2 decimal places
                    if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
                      setInputValue(val);
                    }
                  } else {
                    setInputValue(val);
                  }
                }}
                onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); handleConfirm(); } }}
                className={`ui-r-sm ui-border ui-text-main ui-fs-xl ui-fw-bold ${css.input} ${(uiDialog.inputMode === 'decimal') ? css.inputOn : css.inputOff}`}
                placeholder={uiDialog.inputMode === 'decimal' ? '0.00' : '...'}
              />
            )}

            <div className={`ui-flex ui-gap-4 ${css.row}`}>
              {(uiDialog.type === 'confirm' || uiDialog.type === 'prompt') && (
                <button onClick={closeDialog} className={`ui-r-sm ui-flex-1 ui-text-main ui-fs-md ui-fw-bold ui-clickable ${css.row2}`}>
                  {uiDialog.cancelText || 'Cancel'}
                </button>
              )}
              <button onClick={handleConfirm} className={`ui-r-sm ui-flex-1 ui-fs-md ui-fw-bold ui-clickable ${css.row3}`}>
                {uiDialog.type === 'alert' ? 'OK' : uiDialog.confirmText || 'Confirm'}
              </button>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
export default Dialog;
