import React from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

type DialogType = 'info' | 'success' | 'warning' | 'error' | 'confirm';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  message: string;
  type?: DialogType;
  confirmText?: string;
  cancelText?: string;
}

export default function Dialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'info',
  confirmText = 'OK',
  cancelText = 'Zrušiť'
}: DialogProps) {
  if (!isOpen) return null;

  const icons = {
    info: <Info className="w-8 h-8 text-brand-500" />,
    success: <CheckCircle className="w-8 h-8 text-emerald-500" />,
    warning: <AlertTriangle className="w-8 h-8 text-amber-500" />,
    error: <AlertCircle className="w-8 h-8 text-red-500" />,
    confirm: <AlertTriangle className="w-8 h-8 text-brand-500" />
  };

  const buttonColors = {
    info: 'bg-brand-600 hover:bg-brand-700 text-brand-dark shadow-brand-500/20',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20',
    warning: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-500/20',
    error: 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/20',
    confirm: 'bg-brand-600 hover:bg-brand-700 text-brand-dark shadow-brand-500/20'
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-300">
        <div className="p-10 flex flex-col items-center text-center gap-6">
          <div className={clsx(
            "shrink-0 p-5 rounded-3xl bg-gray-50",
            type === 'success' && "bg-emerald-50",
            type === 'error' && "bg-red-50",
            type === 'warning' && "bg-amber-50",
            (type === 'info' || type === 'confirm') && "bg-brand-50"
          )}>
            {icons[type]}
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">{title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed font-medium px-2">{message}</p>
          </div>
        </div>
        
        <div className="p-8 pt-0 flex flex-col gap-3">
          <button
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
            className={clsx(
              "w-full px-6 py-4 text-sm font-black rounded-2xl transition-all active:scale-95 shadow-xl",
              buttonColors[type]
            )}
          >
            {confirmText}
          </button>
          {type === 'confirm' && (
            <button
              onClick={onClose}
              className="w-full px-6 py-4 text-sm font-bold text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all active:scale-95"
            >
              {cancelText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
