import React, { useState, useEffect } from 'react';
import { FileText, History, Settings } from 'lucide-react';
import CreateInvoiceTab from '../components/invoices/CreateInvoiceTab';
import InvoiceHistoryTab from '../components/invoices/InvoiceHistoryTab';
import InvoiceSettingsTab from '../components/invoices/InvoiceSettingsTab';
import { useInvoiceStore } from '../store/invoiceStore';
import { useAuth } from '../auth';

export default function Invoices() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'create' | 'history' | 'settings'>('create');
  const { editingInvoice, setEditingInvoice, invoices, updateInvoice } = useInvoiceStore();

  useEffect(() => {
    // Clear editing invoice when user changes
    setEditingInvoice(null);
    
    // Migrate unassigned invoices to the current user (prefer admin to avoid test users stealing them)
    if (user && (user.role === 'super_admin' || user.role === 'content_admin' || user.email === 'tomass.fabian@gmail.com')) {
      const unassignedInvoices = invoices.filter(inv => !inv.userId);
      if (unassignedInvoices.length > 0) {
        unassignedInvoices.forEach(inv => {
          updateInvoice(inv.id, { userId: user.id });
        });
      }

      // Migrate custom projects (id > 3) that don't have a userId
      const { projects, updateProject } = useInvoiceStore.getState();
      const unassignedProjects = projects.filter(p => !p.userId && !['1', '2', '3'].includes(p.id));
      if (unassignedProjects.length > 0) {
        unassignedProjects.forEach(p => {
          updateProject(p.id, { userId: user.id });
        });
      }
    }
  }, [user?.id, setEditingInvoice, invoices, updateInvoice, user]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter">Faktúry</h1>
          <p className="text-gray-500 font-medium mt-1">Správa faktúr a nastavení</p>
        </div>
      </div>

      <div className="bg-gray-900 rounded-[2.5rem] shadow-sm border border-gray-800 overflow-hidden">
        <div className="flex border-b border-gray-800 overflow-x-auto scrollbar-hide">
          <button
            onClick={() => {
              setEditingInvoice(null);
              setActiveTab('create');
            }}
            className={`flex items-center gap-3 px-8 py-5 text-[10px] font-black transition-all whitespace-nowrap uppercase tracking-widest ${
              activeTab === 'create'
                ? 'bg-sky-500/10 text-sky-500 border-b-2 border-sky-500'
                : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
            }`}
          >
            <FileText className="w-4 h-4" />
            {editingInvoice ? 'Upraviť faktúru' : 'Vytvoriť faktúru'}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-3 px-8 py-5 text-[10px] font-black transition-all whitespace-nowrap uppercase tracking-widest ${
              activeTab === 'history'
                ? 'bg-sky-500/10 text-sky-500 border-b-2 border-sky-500'
                : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
            }`}
          >
            <History className="w-4 h-4" />
            História faktúr
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-3 px-8 py-5 text-[10px] font-black transition-all whitespace-nowrap uppercase tracking-widest ${
              activeTab === 'settings'
                ? 'bg-sky-500/10 text-sky-500 border-b-2 border-sky-500'
                : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
            }`}
          >
            <Settings className="w-4 h-4" />
            Nastavenie faktúr
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'create' && <CreateInvoiceTab />}
          {activeTab === 'history' && <InvoiceHistoryTab onEditComplete={() => setActiveTab('create')} />}
          {activeTab === 'settings' && <InvoiceSettingsTab />}
        </div>
      </div>
    </div>
  );
}
