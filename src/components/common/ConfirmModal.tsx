import { Check, HelpCircle, X } from 'lucide-react';
import type { ReactNode } from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  children,
  confirmLabel = 'Ya, Mulai Permainan',
  cancelLabel = 'Tidak, Periksa Lagi',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-3xl border border-cream-200 bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2
              id="confirm-modal-title"
              className="font-display text-lg font-extrabold text-ink-900"
            >
              {title}
            </h2>
            <div className="mt-2 text-sm text-ink-700">{children}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cream-200 bg-cream-50 px-4 py-2.5 text-sm font-bold text-ink-700 transition-colors hover:bg-cream-100"
          >
            <X className="h-4 w-4" />
            <span>{cancelLabel}</span>
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FBBF24] px-5 py-2.5 text-sm font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5"
          >
            <Check className="h-4 w-4" />
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
