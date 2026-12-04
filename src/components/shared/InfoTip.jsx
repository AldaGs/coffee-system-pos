import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { HelpLinkContext } from '../../contexts/help-link-context';
import css from './InfoTip.module.css';

// Small ⓘ button that opens a short explanation on click/tap (never hover, so it
// works on tablets). Closes on outside click, Esc, scroll or resize. Optional
// `section` (a helpContent id) adds a "Learn more →" link into the Help tab.
//
// The popover is position: fixed and clamped to the viewport, so it never
// overflows a card edge or causes horizontal scroll on phones. It is portaled to
// <body> so a tip placed inside a <label> never toggles that label's control.

const POPOVER_WIDTH = 260;
const GUTTER = 12;

function InfoTip({ text, section, label }) {
  const { t } = useTranslation();
  const openHelp = useContext(HelpLinkContext);
  const onLearnMore = openHelp && section ? () => openHelp(section) : null;
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const popRef = useRef(null);
  const popId = useId();

  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const width = Math.min(POPOVER_WIDTH, window.innerWidth - GUTTER * 2);
    const left = Math.max(GUTTER, Math.min(r.left + r.width / 2 - width / 2, window.innerWidth - width - GUTTER));
    setPos({ top: r.bottom + 8, left, width });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (popRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); }
    };
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={label || t('common.moreInfo')}
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen((o) => !o); }}
        className={`ui-shrink-0 ui-clickable ${css.btn} ${(open) ? css.btnOn : css.btnOff}`}
      >
        <Icon icon="lucide:info" className={css.Icon} />
      </button>
      {open && pos && createPortal(
        <div
          ref={popRef}
          id={popId}
          role="dialog"
          className={`ui-border ui-r-md ui-text-main ui-fs-sm ui-fw-regular ${css.boxLearnMore}`} style={{ top: pos.top, left: pos.left, width: pos.width }}
        >
          <p className={css.text}>{text}</p>
          {onLearnMore && (
            <button
              type="button"
              onClick={() => { setOpen(false); onLearnMore(); }}
              className={`ui-text-brand ui-fs-sm ui-fw-bold ui-clickable ${css.learnMore}`}
            >
              {t('common.learnMore')} →
            </button>
          )}
        </div>,
        document.body
      )}
    </>
  );
}

export default InfoTip;
