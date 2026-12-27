import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '../atoms/Button';

interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  closeDisabled?: boolean;
  size?: 'sm' | 'md';
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({
  isOpen,
  title,
  onClose,
  closeDisabled = false,
  size = 'md',
  children,
  footer,
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // تمرکز اولیه روی پنجره دیالوگ برای ناوبری کیبورد
    dialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !closeDisabled) {
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen, closeDisabled]);

  if (!isOpen) return null;

  return (
    <div
      className="kube-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !closeDisabled) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={`kube-modal kube-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="kube-modal__header">
          <h2 id={titleId} className="kube-card__title">
            {title}
          </h2>
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={closeDisabled}
            aria-label="بستن پنجره"
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </div>

        <div className="kube-modal__body">{children}</div>

        {footer && <div className="kube-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
