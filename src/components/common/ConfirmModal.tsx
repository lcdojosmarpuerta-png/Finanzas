import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  isDestructive = false,
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative neo-surface border border-slate-700/80 rounded-3xl w-full max-w-md p-6 shadow-[10px_10px_35px_rgba(10,13,20,0.95),-8px_-8px_25px_rgba(45,57,80,0.35)] z-10 animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="neo-circle absolute top-4 right-4 text-slate-400 hover:text-white w-8 h-8 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 neo-inset ${
              isDestructive
                ? 'text-[#FF5B68] border border-red-500/30'
                : 'text-[#00F0D1] border border-[#00F0D1]/30'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-white tracking-tight">{title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="neo-surface px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white rounded-xl transition-colors cursor-pointer border border-slate-700"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-5 py-2 text-xs font-bold rounded-xl shadow transition-all cursor-pointer ${
              isDestructive
                ? 'bg-gradient-to-r from-[#FF5B68] to-red-600 text-white shadow-red-500/20'
                : 'bg-gradient-to-r from-[#00F0D1] to-[#0099FF] text-[#19202D] font-black shadow-[0_0_12px_rgba(0,240,209,0.35)]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
