import React, { useState, useEffect } from 'react';
import { useInvoiceStore, Invoice, defaultInvoiceSettings } from '../../store/invoiceStore';
import { Download, Trash2, Search, Filter, Edit2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../auth';
import InvoiceTemplate from './InvoiceTemplate';
import { generatePDF } from '../../utils/pdfExport';

interface InvoiceHistoryTabProps {
  onEditComplete: () => void;
}

export default function InvoiceHistoryTab({ onEditComplete }: InvoiceHistoryTabProps) {
  const { user } = useAuth();
  const { invoices, deleteInvoice, setEditingInvoice, settingsByUserId, updateInvoiceStatus } = useInvoiceStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [downloadingInvoice, setDownloadingInvoice] = useState<Invoice | null>(null);

  const settings = user ? (settingsByUserId[user.id] || defaultInvoiceSettings) : defaultInvoiceSettings;

  const userInvoices = invoices.filter(inv => inv.userId === user?.id);

  useEffect(() => {
    if (downloadingInvoice) {
      const exportPDF = async () => {
        try {
          await generatePDF('hidden-invoice-preview', `${downloadingInvoice.number}.pdf`);
          updateInvoiceStatus(downloadingInvoice.id, 'issued');
          toast.success('PDF bolo úspešne stiahnuté');
        } catch (error: any) {
          console.error('Error generating PDF', error);
          toast.error(`Chyba pri sťahovaní PDF: ${error.message || 'Neznáma chyba'}`);
        } finally {
          setDownloadingInvoice(null);
        }
      };
      
      // Small timeout to ensure DOM is rendered before capturing
      setTimeout(exportPDF, 100);
    }
  }, [downloadingInvoice, updateInvoiceStatus]);

  const filteredInvoices = userInvoices.filter(inv => {
    const matchesSearch = 
      inv.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row gap-6 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Hľadať podľa čísla alebo klienta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-sky-500 transition-all font-bold placeholder:text-gray-600"
          />
        </div>
        
        <div className="flex items-center gap-4 bg-gray-800 px-4 py-2 rounded-2xl border border-gray-700">
          <Filter className="w-5 h-5 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-white text-sm font-black uppercase tracking-widest focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-gray-900">Všetky stavy</option>
            <option value="draft" className="bg-gray-900">Koncept</option>
            <option value="issued" className="bg-gray-900">Vystavená</option>
            <option value="paid" className="bg-gray-900">Zaplatená</option>
          </select>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Číslo faktúry</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Klient</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Dátum vystavenia</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">Suma s DPH</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest text-center">Stav</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">Akcie</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-12 text-center text-gray-500 font-medium italic">
                    Žiadne faktúry neboli nájdené.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-800/30 transition-all group">
                    <td className="px-8 py-5 font-bold text-white uppercase tracking-tight">
                      {invoice.number}
                    </td>
                    <td className="px-8 py-5 text-gray-400 font-medium">
                      {invoice.clientName}
                    </td>
                    <td className="px-8 py-5 text-gray-500 font-medium">
                      {format(new Date(invoice.issueDate), 'dd.MM.yyyy')}
                    </td>
                    <td className="px-8 py-5 text-right font-black text-white">
                      {invoice.totalWithVat.toFixed(2)} €
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                        invoice.status === 'paid' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                        invoice.status === 'issued' ? 'bg-blue-400/10 text-blue-400 border border-blue-400/20' :
                        'bg-gray-800 text-gray-400 border border-gray-700'
                      }`}>
                        {invoice.status === 'paid' ? 'Zaplatená' :
                         invoice.status === 'issued' ? 'Vystavená' : 'Koncept'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => {
                            setEditingInvoice(invoice);
                            onEditComplete();
                          }}
                          className="p-2.5 text-gray-500 hover:text-sky-500 hover:bg-sky-500/10 rounded-xl transition-all"
                          title="Upraviť faktúru"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setDownloadingInvoice(invoice)}
                          disabled={downloadingInvoice?.id === invoice.id}
                          className="p-2.5 text-gray-500 hover:text-sky-500 hover:bg-sky-500/10 rounded-xl transition-all disabled:opacity-50"
                          title="Stiahnuť PDF"
                        >
                          {downloadingInvoice?.id === invoice.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </button>
                        <button 
                          onClick={() => {
                            if (window.confirm('Naozaj chcete vymazať túto faktúru?')) {
                              deleteInvoice(invoice.id);
                              toast.success('Faktúra bola vymazaná');
                            }
                          }}
                          className="p-2.5 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                          title="Vymazať"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Hidden invoice preview for PDF generation */}
      {downloadingInvoice && (
        <HiddenInvoicePreview invoice={downloadingInvoice} user={user} settings={settings} />
      )}
    </div>
  );
}

function HiddenInvoicePreview({ invoice, user, settings }: { invoice: Invoice, user: any, settings: any }) {
  if (!invoice) return null;

  const totals = {
    totalWithoutVat: invoice.totalWithoutVat,
    totalVat: invoice.totalVat,
    totalWithVat: invoice.totalWithVat
  };

  return (
    <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
      <InvoiceTemplate
        id="hidden-invoice-preview"
        invoiceData={invoice}
        user={user}
        settings={settings}
        totals={totals}
        isEditable={false}
      />
    </div>
  );
}
