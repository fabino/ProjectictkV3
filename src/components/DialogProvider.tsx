import React, { createContext, useContext, useState, useCallback } from 'react';
import Dialog from './Dialog';

type DialogType = 'info' | 'success' | 'warning' | 'error' | 'confirm';

interface DialogOptions {
  title: string;
  message: string;
  type?: DialogType;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
}

interface DialogContextType {
  showDialog: (options: DialogOptions) => void;
  showAlert: (message: string, title?: string) => void;
  showSuccess: (message: string, title?: string) => void;
  showError: (message: string, title?: string) => void;
  showConfirm: (message: string, onConfirm: () => void, title?: string) => void;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<DialogOptions>({ title: '', message: '' });

  const showDialog = useCallback((opts: DialogOptions) => {
    console.log('DialogProvider: Opening dialog', opts.title);
    setOptions(opts);
    setIsOpen(true);
  }, []);

  const showAlert = useCallback((message: string, title: string = 'Upozornenie') => {
    showDialog({ title, message, type: 'warning' });
  }, [showDialog]);

  const showSuccess = useCallback((message: string, title: string = 'Úspech') => {
    showDialog({ title, message, type: 'success' });
  }, [showDialog]);

  const showError = useCallback((message: string, title: string = 'Chyba') => {
    showDialog({ title, message, type: 'error' });
  }, [showDialog]);

  const showConfirm = useCallback((message: string, onConfirm: () => void, title: string = 'Potvrdenie') => {
    showDialog({ title, message, type: 'confirm', onConfirm, confirmText: 'Áno', cancelText: 'Nie' });
  }, [showDialog]);

  return (
    <DialogContext.Provider value={{ showDialog, showAlert, showSuccess, showError, showConfirm }}>
      {children}
      <Dialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        {...options}
      />
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider');
  }
  return context;
}
