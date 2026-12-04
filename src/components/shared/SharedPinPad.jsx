import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Icon } from '@iconify/react';
import css from './SharedPinPad.module.css';

// Shared PIN pad. Auto-verifies on the 4th digit and locks down the whole
// modal (visual dim + pointer-events: none + keyboard blocked) while the
// onSubmit promise is pending, so a fast typist can't append extra digits or
// double-fire verification. On failure the parent flips `error` to true to
// trigger the shake; we treat that flip as "verification finished, let the
// user try again."
export default function SharedPinPad({
  variant = 'fullscreen', // 'fullscreen' | 'modal'
  title,
  subtitle,
  icon,         // Pass an icon name (e.g., 'lucide:lock')
  avatarText,   // OR pass a letter (e.g., 'A' for cashier)
  pin,
  setPin,
  error,
  setError,
  onSubmit,
  onCancel,
  submitText,
  submitIcon = 'lucide:log-in',
  lockoutUntil = null,   // epoch ms; while in the future the pad is frozen
  lockoutText,           // e.g. "Demasiados intentos. Intenta de nuevo en"
}) {

  // --- SERVER LOCKOUT COUNTDOWN ---
  // The database refuses PIN attempts after too many wrong ones (migration
  // 044). Without this the pad would keep saying "wrong PIN" at a cashier
  // whose PIN is right, so freeze the pad and show the time remaining.
  const [secondsLeft, setSecondsLeft] = useState(() =>
    lockoutUntil ? Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000)) : 0);

  useEffect(() => {
    if (!lockoutUntil) { setSecondsLeft(0); return; }
    const tick = () => setSecondsLeft(Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lockoutUntil]);

  const cooling = secondsLeft > 0;

  const [isVerifying, setIsVerifying] = useState(false);
  const verifyingRef = useRef(false);

  const handleSubmit = useCallback(async () => {
    if (!onSubmit || verifyingRef.current) return;
    verifyingRef.current = true;
    setIsVerifying(true);
    try {
      await onSubmit();
    } finally {
      verifyingRef.current = false;
      setIsVerifying(false);
    }
  }, [onSubmit]);

  // --- AUTO-VERIFY: as soon as the 4th digit has rendered ---
  // An effect, not the key handler: callers' onSubmit reads the PIN from their
  // own state, which only holds the 4th digit after this render. verifyingRef
  // stops a second run.
  useEffect(() => {
    if (pin.length === 4 && !error && !verifyingRef.current && !cooling) handleSubmit();
  }, [pin, error, handleSubmit, cooling]);

  // --- UNIVERSAL KEYBOARD LISTENER (also gated by isVerifying) ---
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isVerifying || cooling) return; // hard lockdown
      if (e.key >= '0' && e.key <= '9') {
        if (setError) setError(false);
        setPin(prev => prev.length < 4 ? prev + e.key : prev);
      } else if (e.key === 'Backspace') {
        setPin(prev => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (pin.length === 4) handleSubmit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onCancel?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pin, onCancel, setPin, setError, isVerifying, cooling, handleSubmit]);

  // Single guard for every interactive control inside the pad.
  const lockedOut = isVerifying || cooling;

  const pushDigit = (d) => {
    if (lockedOut) return;
    if (setError) setError(false);
    setPin(prev => prev.length < 4 ? prev + d : prev);
  };
  const backspace = () => {
    if (lockedOut) return;
    setPin(prev => prev.slice(0, -1));
  };
  const cancel = () => {
    // Cancel stays live during a cooldown: staff must be able to back out of
    // a frozen pad rather than wait it out.
    if (isVerifying) return;
    onCancel?.();
  };

  // --- INNER CONTENT ---
  const content = (
    <div
      className={`fade-in ${error ? 'shake' : ''} ${isVerifying ? 'verifying' : ''} ui-r-lg ${css.box} ${(error) ? css.boxOn : css.boxOff}`}
      aria-busy={isVerifying || undefined}

    >

      {/* Dynamic Header: Avatar OR Icon */}
      {avatarText ? (
        <div className={`ui-r-xl ui-center ui-shrink-0 ui-fw-heavy ${css.center}`}>
          {avatarText}
        </div>
      ) : (
        <div className={`ui-r-lg ui-center ui-shrink-0 ${css.center2}`}>
          <Icon icon={icon || "lucide:shield-alert"} className={css.Icon} />
        </div>
      )}

      <h2 className={`ui-fw-heavy ${css.title}`}>{title}</h2>
      <p className={`ui-text-muted ${css.text}`}>{subtitle}</p>

      {cooling && (
        <div
          role="status"
          className={`ui-r-md ui-center ui-gap-3 ui-fw-bold ${css.center3}`}
        >
          <Icon icon="lucide:timer" className={css.Icon2} />
          <span>{lockoutText} {secondsLeft}s</span>
        </div>
      )}

      <div className={`ui-r-xl ui-center ui-shrink-0 ui-fw-bold ${css.center4} ${(error) ? css.centerOn : css.centerOff}`}>
        {pin.replace(/./g, '●') || <span className={`ui-fs-lg ${css.text2}`}>••••</span>}
      </div>

      <div className={css.box2}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
          <button key={num} disabled={lockedOut} onClick={() => pushDigit(num)} className={`ui-border ui-r-md ui-text-main ui-fw-bold ${css.btn} ${(lockedOut) ? css.btnOn : css.btnOff}`} onMouseDown={(e) => { e.currentTarget.style.transform = 'translateY(2px)'; e.currentTarget.style.boxShadow = 'none'; }} onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 0 var(--border)'; }}>{num}</button>
        ))}
        <button disabled={lockedOut} onClick={cancel} className={`ui-border ui-r-md ui-center ui-fw-bold ${css.center5} ${(lockedOut) ? css.btnOn : css.btnOff}`}>
          <Icon icon="lucide:x" />
        </button>
        <button disabled={lockedOut} onClick={() => pushDigit(0)} className={`ui-border ui-r-md ui-text-main ui-fw-bold ${css.btn2} ${(lockedOut) ? css.btnOn : css.btnOff}`}>0</button>
        <button disabled={lockedOut} onClick={backspace} className={`ui-border ui-r-md ui-center ui-text-main ui-fw-bold ${css.center6} ${(lockedOut) ? css.btnOn : css.btnOff}`}>
          <Icon icon="lucide:delete" />
        </button>
      </div>

      <button
        onClick={handleSubmit}
        disabled={pin.length !== 4 || isVerifying || cooling}
        className={`ui-r-xl ui-center ui-gap-4 ui-fw-heavy ${css.center7} ${(pin.length !== 4 || isVerifying || cooling) ? css.btnOn : css.btnOff} ${(pin.length === 4) ? css.centerOn2 : css.centerOff2}`}
      >
        {isVerifying ? (
          <div className={`spinner ${css.box3}`} />
        ) : (
          <>
            <Icon icon={submitIcon} />
            {submitText}
          </>
        )}
      </button>
    </div>
  );

  // --- LAYOUT ROUTER ---
  if (variant === 'modal') {
    // safe center + overflow: on short viewports the pad scrolls instead of
    // getting its top and bottom clipped by the centering.
    return <div className={`modal-overlay ${css.box4}`}>{content}</div>;
  }

  return (
    <div className={`ui-flex ui-text-main ${css.row}`}>
      {content}
    </div>
  );
}
