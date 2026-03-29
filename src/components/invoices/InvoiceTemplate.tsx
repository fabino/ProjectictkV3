import React from 'react';
import { format } from 'date-fns';
import { GripVertical, Trash2, Plus } from 'lucide-react';
import { Droppable, Draggable } from '@hello-pangea/dnd';

interface InvoiceTemplateProps {
  id?: string;
  invoiceData: any;
  user: any;
  settings: any;
  totals: { totalWithoutVat: number; totalVat: number; totalWithVat: number };
  isEditable?: boolean;
  onUpdateData?: (field: string, value: any) => void;
  onUpdateItem?: (id: string, field: string, value: any) => void;
  onRemoveItem?: (id: string) => void;
  onAddItem?: () => void;
}

export default function InvoiceTemplate({
  id,
  invoiceData,
  user,
  settings,
  totals,
  isEditable = false,
  onUpdateData,
  onUpdateItem,
  onRemoveItem,
  onAddItem
}: InvoiceTemplateProps) {
  return (
    <div 
      id={id}
      className="bg-[#ffffff]  relative flex text-[#3f3f3f] font-sans"
      style={{ width: '210mm', minHeight: '297mm', boxSizing: 'border-box' }}
    >
      <div className="w-12 bg-[#ffffff] flex flex-col justify-between py-12 border-r border-[#f9fafb] shrink-0">
        <div className="sidebar-label text-[10px] font-bold text-[#0ea5e9] tracking-widest uppercase" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', whiteSpace: 'nowrap' }}>Identifikačné údaje</div>
        <div className="sidebar-label text-[10px] font-bold text-[#0ea5e9] tracking-widest uppercase" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', whiteSpace: 'nowrap' }}>Platobné údaje</div>
        <div className="sidebar-label text-[10px] font-bold text-[#0ea5e9] tracking-widest uppercase text-center" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', whiteSpace: 'nowrap' }}>Fakturované položky</div>
        <div className="sidebar-label text-[10px] font-bold text-[#0ea5e9] tracking-widest uppercase" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', whiteSpace: 'nowrap' }}>Rekapitulácia</div>
      </div>

      <div className="flex-1 p-[15mm] flex flex-col min-w-0" style={{ maxWidth: 'calc(210mm - 3rem)' }}>
        
        {/* Hlavička - Dodávateľ a Odberateľ */}
        <div className="flex justify-between items-start mb-10">
          <div className="w-1/2 pr-4">
            <p className="text-[10px] font-bold text-[#a0a0a0] uppercase mb-2">Dodávateľ</p>
            <p className="font-bold text-xl leading-tight text-[#000000]">{user?.company_name || user?.name}</p>
            <p className="text-sm mt-2">{user?.street}</p>
            <p className="text-sm">{user?.zip} {user?.city}</p>
            <p className="text-sm font-medium">Slovenská republika</p>
            
            <div className="mt-4 text-sm space-y-0.5">
              <p><span className="text-[#a0a0a0] w-10 inline-block">IČO:</span> <span className="text-[#000000] font-medium">{user?.ico}</span></p>
              <p><span className="text-[#a0a0a0] w-10 inline-block">DIČ:</span> <span className="text-[#000000] font-medium">{user?.dic}</span></p>
            </div>
          </div>

          <div className="w-1/2 text-right">
            <h1 className="text-2xl font-black text-[#000000] uppercase tracking-tighter">Faktúra</h1>
            <div className="inline-block border-2 border-[#0ea5e9] px-4 py-1 mt-2 text-xl font-bold bg-[#ffffff] text-[#000000]">
              {invoiceData.number}
            </div>
            
            <div className="mt-8">
              <p className="text-[10px] font-bold text-[#a0a0a0] uppercase mb-2">Odberateľ</p>
              {isEditable ? (
                <>
                  <input 
                    type="text" 
                    placeholder="Meno spoločnosti"
                    className="w-full text-right font-bold text-base text-[#000000] bg-transparent border-none p-0 focus:ring-0 mb-1"
                    value={invoiceData.clientName}
                    onChange={e => onUpdateData?.('clientName', e.target.value)}
                  />
                  <textarea 
                    placeholder="Adresa (Ulica, PSČ, Mesto)"
                    className="w-full text-right text-sm text-[#3f3f3f] bg-transparent border-none p-0 focus:ring-0 resize-none h-10 mb-1"
                    value={invoiceData.clientAddress}
                    onChange={e => onUpdateData?.('clientAddress', e.target.value)}
                  />
                  <input 
                    type="text" 
                    placeholder="Štát"
                    className="w-full text-right text-sm font-medium text-[#3f3f3f] bg-transparent border-none p-0 focus:ring-0 mb-3"
                    value={invoiceData.clientState}
                    onChange={e => onUpdateData?.('clientState', e.target.value)}
                  />
                </>
              ) : (
                <>
                  <div className="w-full text-right font-bold text-base text-[#000000] mb-1">{invoiceData.clientName}</div>
                  <div className="w-full text-right text-sm text-[#3f3f3f] mb-1 whitespace-pre-wrap">{invoiceData.clientAddress}</div>
                  <div className="w-full text-right text-sm font-medium text-[#3f3f3f] mb-3">{invoiceData.clientState || 'Slovenská republika'}</div>
                </>
              )}
              
              <div className="text-sm space-y-0.5 flex flex-col items-end">
                <div className="flex justify-end items-center gap-2 w-full">
                  <span className="text-[#a0a0a0]">IČO:</span>
                  {isEditable ? (
                    <input type="text" className="w-32 text-right text-[#000000] font-medium bg-transparent border-none p-0 focus:ring-0" value={invoiceData.clientIco} onChange={e => onUpdateData?.('clientIco', e.target.value)} />
                  ) : (
                    <span className="w-32 text-right text-[#000000] font-medium">{invoiceData.clientIco}</span>
                  )}
                </div>
                <div className="flex justify-end items-center gap-2 w-full">
                  <span className="text-[#a0a0a0]">DIČ:</span>
                  {isEditable ? (
                    <input type="text" className="w-32 text-right text-[#000000] font-medium bg-transparent border-none p-0 focus:ring-0" value={invoiceData.clientDic} onChange={e => onUpdateData?.('clientDic', e.target.value)} />
                  ) : (
                    <span className="w-32 text-right text-[#000000] font-medium">{invoiceData.clientDic}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dátumy */}
        <div className="flex justify-between w-full mb-6 py-3 border-y border-[#f9fafb] text-sm">
          <div className="flex items-center gap-2">
            <span className="text-[#a0a0a0]">Dátum vystavenia:</span>
            {isEditable ? (
              <input 
                type="date" 
                className="font-bold text-[#000000] bg-transparent border-none p-0 focus:ring-0 cursor-pointer"
                value={invoiceData.issueDate}
                onChange={e => onUpdateData?.('issueDate', e.target.value)}
              />
            ) : (
              <span className="font-bold text-[#000000]">{format(new Date(invoiceData.issueDate), 'dd.MM.yyyy')}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#a0a0a0]">Dátum splatnosti:</span>
            {isEditable ? (
              <input 
                type="date" 
                className="font-bold text-[#000000] bg-transparent border-none p-0 focus:ring-0 cursor-pointer"
                value={invoiceData.dueDate}
                onChange={e => onUpdateData?.('dueDate', e.target.value)}
              />
            ) : (
              <span className="font-bold text-[#000000]">{format(new Date(invoiceData.dueDate), 'dd.MM.yyyy')}</span>
            )}
          </div>
        </div>

        {/* ROZŠÍRENÝ ZELENÝ OBDĹŽNIK - 100% Flexbox */}
        <div className="bg-[#0ea5e9] text-white mb-8 rounded-sm  w-full flex overflow-hidden">
          
          {/* Blok 1: Banka (cca 40% šírky) */}
          <div className="w-[40%] flex flex-col gap-3 p-4 border-r border-white/10">
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold opacity-70 block mb-0.5">Banka:</span>
              <span className="font-bold text-sm block truncate">{settings.bankName || 'Názov banky'}</span>
            </div>
            
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold opacity-70 block mb-0.5">Číslo účtu:</span>
              <span className="font-bold text-sm block truncate">{settings.bankAccount || settings.iban?.substring(4) || 'Vyplňte v nastaveniach'}</span>
            </div>
            
            <div className="min-w-0 w-full overflow-hidden">
              <span className="text-[10px] uppercase font-bold opacity-70 block mb-0.5">IBAN:</span>
              <div className="font-bold text-sm truncate" style={{ wordBreak: 'break-all' }}>{settings.iban}</div>
            </div>
            
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold opacity-70 block mb-0.5">SWIFT:</span>
              <span className="font-bold text-sm block truncate">{settings.swift}</span>
            </div>
          </div>

          {/* Blok 2: Symboly (cca 35% šírky) */}
          <div className="w-[35%] flex flex-col gap-3 p-4 border-r border-white/10">
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold opacity-70 block mb-0.5">Variabilný symbol:</span>
              {isEditable ? (
                <input 
                  type="text" 
                  className="font-bold text-sm bg-transparent border-none p-0 focus:ring-0 w-full text-white h-auto leading-normal" 
                  value={invoiceData.variableSymbol} 
                  onChange={e => onUpdateData?.('variableSymbol', e.target.value)} 
                />
              ) : (
                <span className="font-bold text-sm text-white block">{invoiceData.variableSymbol || invoiceData.number.replace(/\D/g, '')}</span>
              )}
            </div>
            
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold opacity-70 block mb-0.5">Konštantný symbol:</span>
              {isEditable ? (
                <input 
                  type="text" 
                  className="font-bold text-sm bg-transparent border-none p-0 focus:ring-0 w-full text-white h-auto leading-normal" 
                  value={invoiceData.constantSymbol} 
                  onChange={e => onUpdateData?.('constantSymbol', e.target.value)} 
                />
              ) : (
                <span className="font-bold text-sm text-white block">{invoiceData.constantSymbol || '0308'}</span>
              )}
            </div>
          </div>

          {/* Blok 3: Platba & Suma (cca 25% šírky) */}
          <div className="w-[25%] flex flex-col justify-between text-right p-4">
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold opacity-70 block mb-1">Spôsob platby:</span>
              {isEditable ? (
                <select 
                  className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm font-bold text-right appearance-none cursor-pointer text-white"
                  value={invoiceData.paymentMethod}
                  onChange={e => onUpdateData?.('paymentMethod', e.target.value)}
                >
                  <option value="Prevodom" className="text-black">Prevodom</option>
                  <option value="Hotovosť" className="text-black">Hotovosť</option>
                </select>
              ) : (
                <span className="text-sm font-bold text-white block">{invoiceData.paymentMethod || 'Prevodom'}</span>
              )}
            </div>
            
            <div className="mt-4 min-w-0">
              <span className="text-[10px] uppercase font-bold opacity-70 block mb-1">Suma k úhrade:</span>
              <p className="text-xl font-black text-white leading-none truncate">{totals.totalWithVat.toFixed(2)} €</p>
            </div>
          </div>

        </div>

        {/* TABUĽKA POLOŽIEK */}
        <div className="flex-1">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] font-bold text-[#a0a0a0] uppercase border-b-2 border-[#f3f4f6]">
                <th className="text-left py-3">Popis položky</th>
                <th className="text-right py-3 w-20">Množstvo</th>
                <th className="text-right py-3 w-24">Cena/MJ</th>
                <th className="text-right py-3 w-20">DPH %</th>
                <th className="text-right py-3 w-32">Spolu</th>
                {isEditable && <th className="w-8"></th>}
              </tr>
            </thead>
            
            {isEditable ? (
              <Droppable droppableId="invoice-items">
                {(provided, snapshot) => (
                  <tbody 
                    ref={provided.innerRef} 
                    {...provided.droppableProps}
                    className={`divide-y divide-[#f9fafb] transition-colors ${snapshot.isDraggingOver ? 'bg-[#f9fafb]' : ''}`}
                  >
                    {invoiceData.items.length === 0 && (
                       <tr>
                         <td colSpan={6} className="py-10">
                           <div className="border-2 border-dashed border-[#e5e7eb] rounded-lg p-6 text-center text-[#9ca3af] text-xs font-medium">
                             Potiahnite položky z ľavého panelu sem
                           </div>
                         </td>
                       </tr>
                    )}
                    
                    {invoiceData.items.map((item: any, index: number) => (
                      // @ts-ignore
                      <Draggable key={item.id} draggableId={item.id} index={index}>
                        {(provided) => (
                          <tr 
                            ref={provided.innerRef} 
                            {...provided.draggableProps}
                            className="group bg-[#ffffff]"
                          >
                            <td className="py-2 font-medium text-[#000000] flex items-center gap-1">
                              <div {...provided.dragHandleProps} className="cursor-grab p-1 opacity-20 hover:opacity-100 transition-opacity">
                                <GripVertical className="w-4 h-4" />
                              </div>
                              <input 
                                type="text" 
                                value={item.description}
                                onChange={e => onUpdateItem?.(item.id, 'description', e.target.value)}
                                className="w-full bg-transparent border-none p-1 focus:ring-0 text-[#000000]"
                              />
                            </td>
                            <td className="text-right">
                              <input 
                                type="number" 
                                value={item.quantity}
                                onChange={e => onUpdateItem?.(item.id, 'quantity', Number(e.target.value))}
                                className="w-full text-right bg-transparent border-none p-1 focus:ring-0 text-[#000000]"
                              />
                            </td>
                            <td className="text-right">
                              <input 
                                type="number" 
                                value={item.price}
                                onChange={e => onUpdateItem?.(item.id, 'price', Number(e.target.value))}
                                className="w-full text-right bg-transparent border-none p-1 focus:ring-0 text-[#000000]"
                              />
                            </td>
                            <td className="text-right">
                              <input 
                                type="number" 
                                value={item.vat}
                                onChange={e => onUpdateItem?.(item.id, 'vat', Number(e.target.value))}
                                className="w-12 text-right bg-transparent border-none p-1 focus:ring-0 text-[#000000] inline-block"
                              /> %
                            </td>
                            <td className="text-right font-bold text-[#000000]">
                              {(item.quantity * item.price * (1 + item.vat/100)).toFixed(2)} €
                            </td>
                            <td className="text-right">
                              <button 
                                onClick={() => onRemoveItem?.(item.id)}
                                className="p-1 text-[#f87171] opacity-0 group-hover:opacity-100 hover:bg-[#fef2f2] rounded transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </tbody>
                )}
              </Droppable>
            ) : (
              <tbody className="divide-y divide-[#f9fafb]">
                {invoiceData.items.map((item: any) => (
                  <tr key={item.id} className="bg-[#ffffff]">
                    <td className="py-2 font-medium text-[#000000]">{item.description}</td>
                    <td className="text-right text-[#000000]">{item.quantity}</td>
                    <td className="text-right text-[#000000]">{item.price.toFixed(2)}</td>
                    <td className="text-right text-[#000000]">{item.vat} %</td>
                    <td className="text-right font-bold text-[#000000]">
                      {(item.quantity * item.price * (1 + item.vat/100)).toFixed(2)} €
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
          
          {isEditable && (
            <button onClick={onAddItem} className="mt-4 flex items-center gap-1 text-[10px] font-bold text-[#0ea5e9] uppercase hover:underline ml-6">
              <Plus className="w-3 h-3" /> Pridať položku
            </button>
          )}
        </div>

        {/* REKAPITULÁCIA DPH A PODPIS */}
        <div className="mt-12 pt-8 border-t border-[#f3f4f6] flex justify-between items-end">
          <div className="w-1/3">
            <div className="h-20 w-full border-b border-dashed border-[#a0a0a0] flex items-end justify-center pb-2">
               <span className="text-[9px] text-[#a0a0a0] uppercase tracking-[0.2em]">Pečiatka a podpis</span>
            </div>
          </div>
          
          <div className="w-7/12 bg-[#f9fafb] p-5 rounded-lg border border-[#f3f4f6]">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] text-[#a0a0a0] uppercase border-b border-[#e5e7eb]">
                  <th className="text-left pb-2">Sadzba DPH</th>
                  <th className="text-right pb-2">Základ</th>
                  <th className="text-right pb-2">Výška DPH</th>
                  <th className="text-right pb-2 text-[#000000] font-bold">Celkom</th>
                </tr>
              </thead>
              <tbody className="text-[#000000]">
                <tr>
                  <td className="py-2 font-medium">{settings.defaultVat} %</td>
                  <td className="text-right">{totals.totalWithoutVat.toFixed(2)} €</td>
                  <td className="text-right">{totals.totalVat.toFixed(2)} €</td>
                  <td className="text-right font-bold">{totals.totalWithVat.toFixed(2)} €</td>
                </tr>
                <tr className="font-black text-xl border-t-2 border-[#e5e7eb] text-[#000000]">
                  <td colSpan={2} className="pt-4 uppercase text-xs text-[#3f3f3f]">Celkom k úhrade:</td>
                  <td colSpan={2} className="text-right pt-4">{totals.totalWithVat.toFixed(2)} €</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-16 pt-4 border-t border-[#f9fafb] flex justify-between items-center text-[10px] text-[#a0a0a0]">
          <p className="italic font-medium">Faktúra bola vygenerovaná v aplikácií ProjecTick</p>
          <p className="font-bold tracking-widest">Strana 1 / 1</p>
        </div>
      </div>
    </div>
  );
}
