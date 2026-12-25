import { useEffect } from 'react';
import type { MouseEventHandler, ReactNode } from 'react';

export type ModalProps = {
  onClose: () => void;
  onCardClick?: MouseEventHandler<HTMLDivElement>;
  onBackdropClick?: MouseEventHandler<HTMLDivElement>;
  zIndex?: number;
  widthClass?: string;
  children?: ReactNode;
};

const Modal = ({
  onCardClick,
  onClose,
  onBackdropClick,
  zIndex = 50,
  widthClass = 'max-w-sm',
  children,
}: ModalProps) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-slate-900/50 p-4"
      style={{ zIndex }}
      onClick={onBackdropClick}
    >
      <div
        className={`relative w-full ${widthClass} rounded-xl bg-white p-5 shadow-xl`}
        onClick={onCardClick}
      >
        <button
          type="button"
          aria-label="Закрыть модальное окно"
          className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-md text-lg leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          onClick={(event) => {
            event.stopPropagation();
            onClose();
          }}
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
