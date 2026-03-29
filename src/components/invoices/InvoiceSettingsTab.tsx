import React, { useState } from 'react';
import { useInvoiceStore, defaultInvoiceSettings } from '../../store/invoiceStore';
import { Save, Plus, Trash2, GripVertical } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../auth';

export default function InvoiceSettingsTab() {
  const { user } = useAuth();
  const { settingsByUserId, updateSettings, projects, addProject, deleteProject } = useInvoiceStore();
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectPrice, setNewProjectPrice] = useState('');

  const settings = user ? (settingsByUserId[user.id] || defaultInvoiceSettings) : defaultInvoiceSettings;
  const userProjects = projects.filter(p => p.userId === user?.id || !p.userId);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const formData = new FormData(e.target as HTMLFormElement);
    
    updateSettings(user.id, {
      defaultDueDays: Number(formData.get('defaultDueDays')),
      defaultVat: Number(formData.get('defaultVat')),
      iban: formData.get('iban') as string,
      swift: formData.get('swift') as string,
      bankName: formData.get('bankName') as string,
      logoUrl: formData.get('logoUrl') as string,
      watermarkUrl: formData.get('watermarkUrl') as string,
    });
    
    toast.success('Nastavenia boli uložené.');
  };

  const handleAddProject = () => {
    if (!newProjectName.trim() || !newProjectPrice.trim() || !user) return;
    
    addProject({
      name: newProjectName,
      defaultPrice: Number(newProjectPrice),
      userId: user.id
    });
    
    setNewProjectName('');
    setNewProjectPrice('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      {/* Hlavné nastavenia */}
      <div className="bg-gray-900 border border-gray-800 rounded-[2.5rem] p-8 shadow-sm">
        <h2 className="text-xl font-black text-white mb-8 uppercase tracking-widest flex items-center gap-3">
          <div className="w-2 h-8 bg-brand-500 rounded-full" />
          Globálne nastavenia
        </h2>
        
        <form onSubmit={handleSaveSettings} className="space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                Predvolená splatnosť (dni)
              </label>
              <input
                type="number"
                name="defaultDueDays"
                defaultValue={settings.defaultDueDays}
                className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                Predvolená DPH (%)
              </label>
              <input
                type="number"
                name="defaultVat"
                defaultValue={settings.defaultVat}
                className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold"
              />
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-[10px] font-black text-brand-500 uppercase tracking-[0.2em] border-b border-gray-800 pb-3">Bankové spojenie</h3>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">IBAN</label>
              <input
                type="text"
                name="iban"
                defaultValue={settings.iban}
                className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">SWIFT / BIC</label>
                <input
                  type="text"
                  name="swift"
                  defaultValue={settings.swift}
                  className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Názov banky</label>
                <input
                  type="text"
                  name="bankName"
                  defaultValue={settings.bankName}
                  className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-[10px] font-black text-brand-500 uppercase tracking-[0.2em] border-b border-gray-800 pb-3">Vzhľad faktúry</h3>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">URL loga</label>
              <input
                type="url"
                name="logoUrl"
                defaultValue={settings.logoUrl}
                placeholder="https://..."
                className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold placeholder:text-gray-600"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">URL vodoznaku (pozadie)</label>
              <input
                type="url"
                name="watermarkUrl"
                defaultValue={settings.watermarkUrl}
                placeholder="https://..."
                className="w-full px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold placeholder:text-gray-600"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-gray-800">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 bg-brand-500 text-brand-dark px-6 py-4 rounded-2xl hover:bg-brand-600 transition-all font-black uppercase tracking-widest text-sm shadow-lg shadow-brand-500/20"
            >
              <Save className="w-5 h-5" />
              Uložiť nastavenia
            </button>
          </div>
        </form>
      </div>

      {/* Projekty / Položky */}
      <div className="bg-gray-900 border border-gray-800 rounded-[2.5rem] p-8 shadow-sm flex flex-col h-[750px]">
        <h2 className="text-xl font-black text-white mb-8 uppercase tracking-widest flex items-center gap-3">
          <div className="w-2 h-8 bg-brand-500 rounded-full" />
          Preddefinované položky
        </h2>
        
        <div className="flex gap-3 mb-8">
          <input
            type="text"
            placeholder="Názov položky..."
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            className="flex-1 px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold placeholder:text-gray-600"
          />
          <input
            type="number"
            placeholder="Cena"
            value={newProjectPrice}
            onChange={(e) => setNewProjectPrice(e.target.value)}
            className="w-32 px-5 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-brand-500 transition-all font-bold placeholder:text-gray-600"
          />
          <button
            onClick={handleAddProject}
            disabled={!newProjectName.trim() || !newProjectPrice.trim()}
            className="bg-brand-500 text-brand-dark p-4 rounded-2xl hover:bg-brand-600 disabled:opacity-50 disabled:hover:bg-brand-500 transition-all shadow-lg shadow-brand-500/10"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
          {userProjects.length === 0 ? (
            <div className="text-center text-gray-500 py-12 font-medium italic">
              Zatiaľ nemáte žiadne preddefinované položky.
            </div>
          ) : (
            userProjects.map((project) => (
              <div 
                key={project.id}
                className="flex items-center justify-between p-5 bg-gray-800/50 border border-gray-800 rounded-2xl group hover:border-brand-500/30 transition-all"
              >
                <div className="flex items-center gap-4">
                  <GripVertical className="w-5 h-5 text-gray-600 group-hover:text-brand-500/50 transition-colors" />
                  <div>
                    <p className="font-bold text-white uppercase tracking-tight">{project.name}</p>
                    <p className="text-sm text-brand-500 font-black tracking-widest">{project.defaultPrice.toFixed(2)} €</p>
                  </div>
                </div>
                <button
                  onClick={() => deleteProject(project.id)}
                  className="p-2.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
