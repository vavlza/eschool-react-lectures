import { useEffect } from 'react';

export type SnackbarProps = {
  id: number;
  text: string;
  onClose: (id: number) => void;
};

const Snack = ({ id, text, onClose }: SnackbarProps) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(id), 4000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  return (
    <div
      role="status"
      className="flex w-80 max-w-[calc(100vw-2rem)] items-start justify-between gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl"
    >
      <span>{text}</span>
      <button
        type="button"
        aria-label="Закрыть уведомление"
        className="shrink-0 rounded-md px-1 text-slate-400 transition hover:text-white"
        onClick={() => onClose(id)}
      >
        ×
      </button>
    </div>
  );
};

export default Snack;
