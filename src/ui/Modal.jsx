import React, { useEffect } from 'react';

const Modal = ({ onCardClick, onClose, onBackdropClick, children }) => {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    }
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onBackdropClick}
    >
      <div
        className="relative w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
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