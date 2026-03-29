import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Save, 
  Image as ImageIcon, 
  Eye, 
  EyeOff, 
  Plus, 
  Trash2, 
  Bell,
  Layout,
  Globe,
  Lock,
  Database,
  CheckCircle2
} from 'lucide-react';
import { useSettingsStore } from '../../../store/settingsStore';
import { clsx } from 'clsx';

const Settings: React.FC = () => {
  const { 
    bannerImage, 
    bannerLink,
    isBannerVisible, 
    selectedAvatarId,
    news, 
    globalPlan,
    setBannerImage, 
    setBannerLink,
    setBannerVisible, 
    setSelectedAvatarId,
    setGlobalPlan,
    addNews, 
    removeNews 
  } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<'general' | 'dashboard' | 'security' | 'database'>('general');
  const [isEditingBanner, setIsEditingBanner] = useState(false);
  const [newNews, setNewNews] = useState({ title: '', content: '', type: 'info' as const });

  const AVATARS = [
    { id: 1, url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4' },
    { id: 2, url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka&backgroundColor=c0aede' },
    { id: 3, url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jocelyn&backgroundColor=ffdfbf' },
    { id: 4, url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Robert&backgroundColor=d1d4f9' },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddNews = () => {
    if (newNews.title && newNews.content) {
      addNews(newNews);
      setNewNews({ title: '', content: '', type: 'info' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900">Nastavenia systému</h2>
          <p className="text-sm text-zinc-500">Spravujte globálne nastavenia aplikácie a dashboardu</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm">
          <Save size={18} />
          <span>Uložiť všetko</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-zinc-100 rounded-xl w-fit">
        {[
          { id: 'general', label: 'Všeobecné', icon: Globe },
          { id: 'dashboard', label: 'Dashboard', icon: Layout },
          { id: 'security', label: 'Bezpečnosť', icon: Lock },
          { id: 'database', label: 'Databáza', icon: Database },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={clsx(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === tab.id 
                ? "bg-white text-zinc-900 shadow-sm" 
                : "text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50"
            )}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden"
              >
                <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-zinc-900">Marketingový Banner</h3>
                    <p className="text-sm text-zinc-500">Nastavte obrázok, ktorý sa zobrazí v hornej časti dashboardu</p>
                  </div>
                  <button 
                    onClick={() => setIsEditingBanner(!isEditingBanner)}
                    className="px-4 py-2 text-sm font-medium text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  >
                    {isEditingBanner ? 'Zrušiť' : 'Upraviť'}
                  </button>
                </div>
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-zinc-900">Zobraziť banner</p>
                      <p className="text-xs text-zinc-500">Zapnite alebo vypnite viditeľnosť banneru na dashboarde</p>
                    </div>
                    <button
                      onClick={() => setBannerVisible(!isBannerVisible)}
                      className={clsx(
                        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
                        isBannerVisible ? "bg-emerald-500" : "bg-zinc-200"
                      )}
                    >
                      <span
                        className={clsx(
                          "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                          isBannerVisible ? "translate-x-6" : "translate-x-1"
                        )}
                      />
                    </button>
                  </div>

                  {isEditingBanner && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-4 pt-4 border-t border-zinc-100"
                    >
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-900">Odkaz banneru (URL)</label>
                        <input
                          type="url"
                          placeholder="https://..."
                          className="w-full px-4 py-2 rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                          value={bannerLink || ''}
                          onChange={(e) => setBannerLink(e.target.value || null)}
                        />
                      </div>
                      <p className="text-sm font-medium text-zinc-900">Obrázok banneru</p>
                      <div className="relative aspect-[3/1] rounded-xl border-2 border-dashed border-zinc-200 bg-zinc-50 flex flex-col items-center justify-center overflow-hidden group">
                        {bannerImage ? (
                          <>
                            <img src={bannerImage} alt="Banner preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <label className="cursor-pointer bg-white px-4 py-2 rounded-lg text-sm font-medium text-zinc-900 hover:bg-zinc-50 transition-colors">
                                Zmeniť obrázok
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                              </label>
                            </div>
                          </>
                        ) : (
                          <label className="cursor-pointer flex flex-col items-center gap-2">
                            <ImageIcon className="text-zinc-400" size={32} />
                            <span className="text-sm text-zinc-500">Kliknite pre nahranie obrázku (JPG, PNG)</span>
                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                          </label>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden"
              >
                <div className="p-6 border-b border-zinc-100">
                  <h3 className="text-lg font-medium text-zinc-900">Aktívny balík (Pre testovanie)</h3>
                  <p className="text-sm text-zinc-500">Nastavte globálny balík pre systém</p>
                </div>
                <div className="p-6">
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    value={globalPlan}
                    onChange={(e) => setGlobalPlan(e.target.value as 'free' | 'pro')}
                  >
                    <option value="free">Free (Základný)</option>
                    <option value="pro">Pro (Prémiový)</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-2">Táto zmena ovplyvňuje dostupné funkcie v celom systéme.</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden"
              >
                <div className="p-6 border-b border-zinc-100">
                  <h3 className="text-lg font-medium text-zinc-900">Aktuality z dashboardu</h3>
                  <p className="text-sm text-zinc-500">Pridajte dôležité informácie a novinky pre užívateľov</p>
                </div>
                <div className="p-6 space-y-6">
                  <div className="space-y-4 p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                    <p className="text-sm font-medium text-zinc-900">Pridať novú aktualitu</p>
                    <div className="grid grid-cols-1 gap-4">
                      <input
                        type="text"
                        placeholder="Titulok aktuality"
                        className="w-full px-4 py-2 rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                        value={newNews.title}
                        onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                      />
                      <textarea
                        placeholder="Obsah aktuality..."
                        rows={3}
                        className="w-full px-4 py-2 rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                        value={newNews.content}
                        onChange={(e) => setNewNews({ ...newNews, content: e.target.value })}
                      />
                      <div className="flex items-center justify-between">
                        <select
                          className="px-4 py-2 rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                          value={newNews.type}
                          onChange={(e) => setNewNews({ ...newNews, type: e.target.value as any })}
                        >
                          <option value="info">Informácia</option>
                          <option value="warning">Upozornenie</option>
                          <option value="success">Úspech</option>
                        </select>
                        <button
                          onClick={handleAddNews}
                          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors"
                        >
                          <Plus size={18} />
                          <span>Uložiť aktualitu</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium text-zinc-900">Zoznam aktualít</p>
                    {news.length === 0 ? (
                      <p className="text-sm text-zinc-500 italic p-4 text-center border border-dashed border-zinc-200 rounded-xl">Žiadne aktuality na zobrazenie</p>
                    ) : (
                      news.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-4 bg-white border border-zinc-200 rounded-xl">
                          <div className="flex items-center gap-4">
                            <div className={clsx(
                              "p-2 rounded-lg",
                              item.type === 'info' ? "bg-blue-50 text-blue-600" :
                              item.type === 'warning' ? "bg-amber-50 text-amber-600" :
                              "bg-emerald-50 text-emerald-600"
                            )}>
                              <Bell size={18} />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-zinc-900">{item.title}</p>
                              <p className="text-xs text-zinc-500">{item.date}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => removeNews(item.id)}
                            className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden p-6"
            >
              <h3 className="text-lg font-medium text-zinc-900 mb-4">Výber avatara</h3>
              <p className="text-sm text-zinc-500 mb-6">Zvoľte si avatara, ktorý sa bude zobrazovať na vašom dashboarde.</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {AVATARS.map((avatar) => (
                  <label 
                    key={avatar.id}
                    className={clsx(
                      "relative cursor-pointer rounded-2xl border-2 p-2 transition-all hover:border-emerald-200",
                      selectedAvatarId === avatar.id ? "border-emerald-500 bg-emerald-50/50" : "border-transparent bg-zinc-50"
                    )}
                  >
                    <input 
                      type="radio" 
                      name="avatar" 
                      className="hidden" 
                      checked={selectedAvatarId === avatar.id}
                      onChange={() => setSelectedAvatarId(avatar.id)}
                    />
                    <div className="aspect-square rounded-xl overflow-hidden bg-white border border-zinc-200 shadow-sm">
                      <img src={avatar.url} alt={`Avatar ${avatar.id}`} className="w-full h-full object-cover" />
                    </div>
                    {selectedAvatarId === avatar.id && (
                      <div className="absolute -top-2 -right-2 bg-emerald-500 text-white p-1 rounded-full shadow-sm">
                        <CheckCircle2 size={16} />
                      </div>
                    )}
                  </label>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
            <h4 className="text-sm font-medium text-zinc-900 mb-4">Informácie o systéme</h4>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">Verzia</span>
                <span className="text-zinc-900 font-medium">2.4.0-stable</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">Build</span>
                <span className="text-zinc-900 font-medium">20240319.1</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">Prostredie</span>
                <span className="text-emerald-600 font-medium uppercase text-xs bg-emerald-50 px-2 py-0.5 rounded">Production</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
