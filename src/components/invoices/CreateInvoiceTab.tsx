import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api';
import { useInvoiceStore, defaultInvoiceSettings } from '../../store/invoiceStore';
import { useAuth } from '../../auth';
import { Trash2, Plus, Download, Save, GripVertical, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { generatePDF } from '../../utils/pdfExport';
import InvoiceTemplate from './InvoiceTemplate';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function CreateInvoiceTab() {
  const { user } = useAuth();
  const { settingsByUserId, projects, addInvoice, invoices, editingInvoice, setEditingInvoice, updateInvoice } = useInvoiceStore();
  const queryClient = useQueryClient();

  const settings = user ? (settingsByUserId[user.id] || defaultInvoiceSettings) : defaultInvoiceSettings;
  const userProjects = projects.filter(p => p.userId === user?.id || !p.userId);
  const userInvoices = invoices.filter(inv => inv.userId === user?.id);

  const { data: allProjects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: api.getProjects
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients
  });

  // Uložíme si vygenerované číslo, aby sme z neho mohli odvodiť predvolený variabilný symbol
  const initialNumber = `FAV-${new Date().getFullYear()}-${String(userInvoices.length + 1).padStart(3, '0')}`;

  const [invoiceData, setInvoiceData] = useState({
    number: initialNumber,
    issueDate: format(new Date(), 'yyyy-MM-dd'),
    dueDate: format(new Date(Date.now() + settings.defaultDueDays * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    clientName: '',
    clientAddress: '',
    clientState: 'Slovenská republika',
    clientIco: '',
    clientDic: '',
    constantSymbol: '',
    variableSymbol: initialNumber.replace(/\D/g, ''), // Automaticky vytiahne len čísla
    paymentMethod: 'Prevodom',
    items: [] as any[],
  });

  useEffect(() => {
    if (editingInvoice) {
      setInvoiceData({
        number: editingInvoice.number,
        issueDate: editingInvoice.issueDate,
        dueDate: editingInvoice.dueDate,
        clientName: editingInvoice.clientName,
        clientAddress: editingInvoice.clientAddress,
        clientState: editingInvoice.clientState || 'Slovenská republika',
        clientIco: editingInvoice.clientIco || '',
        clientDic: editingInvoice.clientDic || '',
        constantSymbol: editingInvoice.constantSymbol || '',
        variableSymbol: editingInvoice.variableSymbol || editingInvoice.number.replace(/\D/g, ''),
        paymentMethod: editingInvoice.paymentMethod || 'Prevodom',
        items: editingInvoice.items || [],
      });
    } else {
      const newNumber = `FAV-${new Date().getFullYear()}-${String(userInvoices.length + 1).padStart(3, '0')}`;
      setInvoiceData({
        number: newNumber,
        issueDate: format(new Date(), 'yyyy-MM-dd'),
        dueDate: format(new Date(Date.now() + settings.defaultDueDays * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
        clientName: '',
        clientAddress: '',
        clientState: 'Slovenská republika',
        clientIco: '',
        clientDic: '',
        constantSymbol: '0308',
        variableSymbol: newNumber.replace(/\D/g, ''),
        paymentMethod: 'Prevodom',
        items: [],
      });
    }
  }, [editingInvoice, userInvoices.length, settings.defaultDueDays]);

  const finishedProjects = allProjects.filter(p => p.status === 'finished');
  
  const availableFinishedProjects = finishedProjects.filter(
    p => !invoiceData.items.some(item => item.linked_project_id === p.id)
  );

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }: { id: string | number, data: any }) => api.updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const [isExporting, setIsExporting] = useState(false);

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const { source, destination } = result;

    if (source.droppableId === 'projects' && destination.droppableId === 'invoice-items') {
      const project = userProjects[source.index];
      setInvoiceData(prev => ({
        ...prev,
        items: [...prev.items, { id: uuidv4(), description: project.name, quantity: 1, price: project.defaultPrice, vat: settings.defaultVat }]
      }));
    } else if (source.droppableId === 'real-projects' && destination.droppableId === 'invoice-items') {
      const project = availableFinishedProjects[source.index];
      const price = project.billing_type === 'fixed' ? (project.fixed_price || 0) : (project.hourly_rate || 0);
      const client = clients.find(c => c.id === project.client_id);
      
      setInvoiceData(prev => {
        const isFirstItem = prev.items.length === 0;
        return {
          ...prev,
          clientName: (isFirstItem && client) ? client.name : prev.clientName,
          clientAddress: (isFirstItem && client) ? (client.address || '') : prev.clientAddress,
          clientIco: (isFirstItem && client) ? (client.ico || '') : prev.clientIco,
          clientDic: (isFirstItem && client) ? (client.dic || '') : prev.clientDic,
          items: [
            ...prev.items, 
            { 
              id: uuidv4(), 
              description: project.name, 
              quantity: 1, 
              price: price, 
              vat: settings.defaultVat, 
              linked_project_id: project.id 
            }
          ]
        };
      });
    } else if (source.droppableId === 'invoice-items' && destination.droppableId === 'invoice-items') {
      const newItems = Array.from(invoiceData.items);
      const [reorderedItem] = newItems.splice(source.index, 1);
      newItems.splice(destination.index, 0, reorderedItem);
      setInvoiceData(prev => ({ ...prev, items: newItems }));
    }
  };

  const updateItem = (id: string, field: string, value: any) => {
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const removeItem = (id: string) => {
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const calculateTotals = () => {
    let totalWithoutVat = 0;
    let totalVat = 0;
    invoiceData.items.forEach(item => {
      const itemTotal = item.quantity * item.price;
      const itemVat = itemTotal * (item.vat / 100);
      totalWithoutVat += itemTotal;
      totalVat += itemVat;
    });
    return {
      totalWithoutVat,
      totalVat,
      totalWithVat: totalWithoutVat + totalVat
    };
  };

  const totals = calculateTotals();

  const handleSave = () => {
    if (!invoiceData.clientName) {
      toast.error('Zadajte meno klienta');
      return;
    }
    
    if (editingInvoice) {
      updateInvoice(editingInvoice.id, { ...invoiceData, ...totals });
      toast.success('Faktúra bola upravená');
      setEditingInvoice(null);
    } else {
      addInvoice({ ...invoiceData, ...totals, status: 'draft', userId: user?.id });
      toast.success('Faktúra bola uložená');
    }
    
    invoiceData.items.forEach(item => {
      if (item.linked_project_id) {
        updateProjectMutation.mutate({ id: item.linked_project_id, data: { status: 'invoiced' } });
      }
    });
  };

  const exportPDF = async () => {
    setIsExporting(true);
    try {
      await generatePDF('invoice-preview', `${invoiceData.number}.pdf`);
      toast.success('PDF bolo úspešne vygenerované');
    } catch (error: any) {
      console.error('Error generating PDF', error);
      toast.error(`Chyba pri generovaní PDF: ${error.message || 'Neznáma chyba'}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <style>{`
        .sidebar-label {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          white-space: nowrap;
        }
        /* Skrytie defaultnej šípky kalendára pre čistejší dizajn */
        input[type="date"]::-webkit-calendar-picker-indicator {
          cursor: pointer;
          opacity: 0.6;
        }
      `}</style>
      
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex flex-col lg:flex-row gap-6">
          
          {/* SIDEBAR */}
          <div className="w-full lg:w-64 shrink-0 space-y-4">
            
            <div className="bg-gray-900 p-6 rounded-[2rem] border border-gray-800 shadow-sm">
              <h3 className="text-[10px] font-black text-gray-500 mb-4 uppercase tracking-widest">Dokončené projekty</h3>
              <p className="text-[10px] text-gray-600 mb-6 italic">Potiahnutím pridáte do faktúry</p>
              
              <Droppable droppableId="real-projects" isDropDisabled={true}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-3 min-h-[50px]">
                    {availableFinishedProjects.length === 0 ? (
                      <div className="text-[10px] font-black text-center text-gray-700 py-8 border-2 border-dashed border-gray-800 rounded-2xl uppercase tracking-widest">
                        Žiadne projekty
                      </div>
                    ) : (
                      availableFinishedProjects.map((project, index) => (
                        // @ts-ignore
                        <Draggable key={`real-${project.id}`} draggableId={`real-project-${project.id}`} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="bg-gray-800/50 p-4 rounded-2xl border border-gray-700 shadow-sm cursor-grab hover:border-sky-500/50 transition-all group active:scale-95"
                            >
                              <div className="font-bold text-sm text-white group-hover:text-sky-500 transition-colors uppercase tracking-tight">{project.name}</div>
                              {project.client_name && (
                                <div className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">{project.client_name}</div>
                              )}
                              <div className="text-xs text-sky-500 font-black mt-2 bg-sky-500/10 px-2 py-1 rounded-lg inline-block">
                                {project.billing_type === 'fixed' ? project.fixed_price || 0 : project.hourly_rate || 0} €
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>

            <div className="bg-gray-900 p-6 rounded-[2rem] border border-gray-800 shadow-sm">
              <h3 className="text-[10px] font-black text-gray-500 mb-6 uppercase tracking-widest">Preddefinované položky</h3>
              
              <Droppable droppableId="projects" isDropDisabled={true}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-3 min-h-[50px]">
                    {userProjects.map((project, index) => (
                      // @ts-ignore
                      <Draggable key={`template-${project.id}`} draggableId={`project-${project.id}`} index={index}>
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="bg-gray-800/50 p-4 rounded-2xl border border-gray-700 shadow-sm cursor-grab hover:border-sky-500/50 transition-all group active:scale-95"
                          >
                            <div className="font-bold text-sm text-white group-hover:text-sky-500 transition-colors uppercase tracking-tight">{project.name}</div>
                            <div className="text-xs text-sky-500 font-black mt-2 bg-sky-500/10 px-2 py-1 rounded-lg inline-block">{project.defaultPrice} €</div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>

              <div className="mt-10 space-y-4">
                <button 
                  onClick={handleSave} 
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gray-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-700 hover:text-sky-500 transition-all border border-gray-700 active:scale-95"
                >
                  <Save className="w-4 h-4" /> {editingInvoice ? 'Uložiť zmeny' : 'Uložiť'}
                </button>
                {editingInvoice && (
                  <button 
                    onClick={() => setEditingInvoice(null)} 
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gray-800 text-gray-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-700 hover:text-white transition-all border border-gray-700 active:scale-95"
                  >
                    <X className="w-4 h-4" /> Zrušiť úpravy
                  </button>
                )}
                <button 
                  onClick={exportPDF} 
                  disabled={isExporting} 
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-sky-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-sky-600 transition-all shadow-lg shadow-sky-500/10 active:scale-95 disabled:opacity-50"
                >
                  <Download className="w-4 h-4" /> {isExporting ? 'Generujem...' : 'Export PDF'}
                </button>
              </div>
            </div>
          </div>

          {/* A4 PREVIEW AREA */}
          <div className="flex-1 overflow-x-auto bg-gray-950 p-12 rounded-[3rem] border border-gray-800 flex justify-center">
            <InvoiceTemplate 
              id="invoice-preview"
              invoiceData={invoiceData}
              user={user}
              settings={settings}
              totals={totals}
              isEditable={true}
              onUpdateData={(field, value) => setInvoiceData(prev => ({ ...prev, [field]: value }))}
              onUpdateItem={updateItem}
              onRemoveItem={removeItem}
              onAddItem={() => setInvoiceData(prev => ({
                ...prev,
                items: [...prev.items, { id: uuidv4(), description: 'Nová položka', quantity: 1, price: 0, vat: settings.defaultVat }]
              }))}
            />
          </div>
        </div>
      </DragDropContext>
    </>
  );
}
