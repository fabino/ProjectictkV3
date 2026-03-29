import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth';
import { api } from '../api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Building2, Palette, Save, Loader2, AlertCircle, CheckCircle2, UserCircle, LayoutDashboard, Image as ImageIcon, Link as LinkIcon, Eye, Bell } from 'lucide-react';
import { clsx } from 'clsx'; 
import { useSettingsStore } from '../store/settingsStore';

import { useDialog } from '../components/DialogProvider';
import { useDebounce } from '../hooks/useDebounce';

// Predpripravení avatari (môžeš si pridať ďalších)
 const AVATARS = [
    { id: 1, url: '/images/avatar1.png' },
    { id: 2, url: '/images/avatar2.png' },
    { id: 3, url: '/images/avatar3.png' },
    { id: 4, url: '/images/avatar4.png' },
    { id: 5, url: '/images/avatar5.png' },
    { id: 6, url: '/images/avatar6.png' },
  ];

export default function Settings() {
  const { user, updateUser, logout } = useAuth();
  const { showSuccess, showError, showConfirm } = useDialog();
  const queryClient = useQueryClient();
  const { setNews, setBannerImage, setBannerLink, setBannerVisible } = useSettingsStore();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    company_name: user?.company_name || '',
    job_position: user?.job_position || '',
    logo_url: user?.logo_url || '',
    theme_color: user?.theme_color || '#d9e021',
    ico: user?.ico || '',
    dic: user?.dic || '',
    street: user?.street || '',
    zip: user?.zip || '',
    city: user?.city || '',
    phone: user?.phone || '',
    plan: user?.plan || 'free',
    avatar_url: user?.avatar_url || AVATARS[0].url, 
  });

  const [dashSettings, setDashSettings] = useState({
    bannerImage: '',
    bannerLink: '',
    isBannerVisible: true,
    news: [] as any[]
  });

  const isAdmin = user?.role === 'super_admin' || user?.role === 'content_admin';

  useEffect(() => {
    if (isAdmin) {
      api.getDashboardSettings().then(data => {
        if (data) setDashSettings(data);
      }).catch(console.error);
    }
  }, [isAdmin]);

  const [loadingIco, setLoadingIco] = useState(false);
  const [errorIco, setErrorIco] = useState<string | null>(null);
  const [successIco, setSuccessIco] = useState(false);

  const debouncedIco = useDebounce(formData.ico, 800);

  useEffect(() => {
    if (debouncedIco && debouncedIco.trim().length >= 6) {
      fetchCompanyData(debouncedIco.trim());
    }
  }, [debouncedIco]);

  const fetchCompanyData = async (ico: string) => {
    setLoadingIco(true);
    setErrorIco(null);
    setSuccessIco(false);

    try {
      const API_URL = `https://api.statistics.sk/rpo/v1/search?identifier=${encodeURIComponent(ico)}`; 
      
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Nepodarilo sa načítať údaje z registra.');
      }

      const data = await response.json();
      
      if (!data.results || data.results.length === 0) {
        throw new Error('Spoločnosť s týmto IČO sa nenašla.');
      }

      const company = data.results[0];
      
      const activeName = company.fullNames?.find((n: any) => !n.validTo) || company.fullNames?.[company.fullNames.length - 1];
      const name = activeName?.value || '';

      const activeAddress = company.addresses?.find((a: any) => !a.validTo) || company.addresses?.[company.addresses.length - 1];
      
      let street = '';
      let zip = '';
      let city = '';

      if (activeAddress) {
        street = activeAddress.street || activeAddress.municipality?.value || '';
        let numbers = [];
        if (activeAddress.regNumber && activeAddress.regNumber !== 0) {
          numbers.push(activeAddress.regNumber);
        }
        if (activeAddress.buildingNumber) {
          numbers.push(activeAddress.buildingNumber);
        }
        if (numbers.length > 0) {
          street += ' ' + numbers.join('/');
        }
        
        zip = activeAddress.postalCodes?.[0] || '';
        city = activeAddress.municipality?.value || '';
      }
      
      setFormData(prev => ({
        ...prev,
        company_name: name || prev.company_name,
        street: street || prev.street,
        zip: zip || prev.zip,
        city: city || prev.city
      }));
      
      setSuccessIco(true);
    } catch (err: any) {
      console.error('RPO API Error:', err);
      setErrorIco(err.message || 'Nastala neočakávaná chyba pri načítavaní údajov.');
    } finally {
      setLoadingIco(false);
    }
  };

  const updateMutation = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      if (data) updateUser(data);
      showSuccess('Profil bol úspešne aktualizovaný!');
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: api.deleteAccount,
    onSuccess: () => {
      showSuccess('Účet bol úspešne vymazaný.');
      logout();
    },
    onError: (error: any) => {
      showError(error.message || 'Nepodarilo sa vymazať účet.');
    }
  });

  const handleDeleteAccount = () => {
    showConfirm(
      'Naozaj chcete vymazať svoj účet? Táto akcia je nenávratná a vymaže všetky vaše projekty, klientov a časové záznamy.',
      () => deleteAccountMutation.mutate(),
      'Vymazať účet'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync(formData);
      
      if (isAdmin) {
        await api.updateDashboardSettings(dashSettings);
        // Update local store as well
        setNews(dashSettings.news);
        setBannerImage(dashSettings.bannerImage);
        setBannerLink(dashSettings.bannerLink);
        setBannerVisible(dashSettings.isBannerVisible);
      }
    } catch (err) {
      // Error handled by mutation
    }
  };

  const handleIcoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, ico: e.target.value });
    setErrorIco(null);
    setSuccessIco(false);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-2xl font-bold text-gray-900">Nastavenia</h2>
          <p className="text-gray-500 mt-1">Spravujte svoj profil a firemné údaje</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Personal Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <User className="w-5 h-5 text-brand-500" />
                Osobné údaje
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Celé meno</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pracovná pozícia</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={formData.job_position}
                  onChange={(e) => setFormData({ ...formData, job_position: e.target.value })}
                />
              </div>
            </div>

            {/* Company Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Building2 className="w-5 h-5 text-brand-500" />
                Firemné údaje
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">IČO</label>
                <div className="relative">
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={formData.ico}
                    onChange={handleIcoChange}
                    placeholder="Napr. 45628912"
                  />
                  <div className="absolute right-3 top-2.5">
                    {loadingIco && <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />}
                    {successIco && !loadingIco && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  </div>
                </div>
                {errorIco && (
                  <div className="mt-1 flex items-center text-xs text-red-600">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {errorIco}
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-1">Zadajte IČO pre automatické načítanie údajov z RÚZ.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Názov firmy</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">DIČ</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={formData.dic}
                  onChange={(e) => setFormData({ ...formData, dic: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ulica a číslo</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">PSČ</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={formData.zip}
                    onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mesto</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefón / Kontakt</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-gray-100">
            {/* Visual Customization */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Palette className="w-5 h-5 text-brand-500" />
                Vzhľad
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Farba témy</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="color" 
                    className="w-12 h-12 rounded-lg border border-gray-200 cursor-pointer p-1"
                    value={formData.theme_color}
                    onChange={(e) => setFormData({ ...formData, theme_color: e.target.value })}
                  />
                  <span className="text-sm font-mono text-gray-500 uppercase">{formData.theme_color}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL loga firmy</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="text" 
                    placeholder="https://example.com/logo.png"
                    className="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={formData.logo_url}
                    onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                  />
                  {formData.logo_url && (
                    <div className="w-12 h-12 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center p-2">
                      <img src={formData.logo_url} alt="Logo Preview" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* NOVÁ ČASŤ: Nastavenia Dashboardu (iba pre adminov) */}
          {isAdmin && (
            <div className="pt-8 border-t border-gray-100 space-y-6">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <LayoutDashboard className="w-5 h-5 text-brand-500" />
                Globálne nastavenia Dashboardu
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" />
                      URL marketingového banneru
                    </label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      value={dashSettings.bannerImage}
                      onChange={(e) => setDashSettings({ ...dashSettings, bannerImage: e.target.value })}
                      placeholder="https://example.com/banner.png"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                      <LinkIcon className="w-4 h-4" />
                      Odkaz banneru (voliteľné)
                    </label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      value={dashSettings.bannerLink}
                      onChange={(e) => setDashSettings({ ...dashSettings, bannerLink: e.target.value })}
                      placeholder="https://example.com/promo"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="bannerVisible"
                      className="w-4 h-4 text-brand-500 border-gray-300 rounded focus:ring-brand-500"
                      checked={dashSettings.isBannerVisible}
                      onChange={(e) => setDashSettings({ ...dashSettings, isBannerVisible: e.target.checked })}
                    />
                    <label htmlFor="bannerVisible" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      Zobraziť banner na dashboarde
                    </label>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-3">Náhľad banneru</p>
                  {dashSettings.bannerImage ? (
                    <div className="aspect-[3/1] rounded-xl overflow-hidden border border-gray-200 bg-white">
                      <img src={dashSettings.bannerImage} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  ) : (
                    <div className="aspect-[3/1] rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-sm">
                      Žiadny obrázok
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Bell className="w-4 h-4" />
                    Aktuality a novinky
                  </label>
                  <button 
                    type="button"
                    onClick={() => setDashSettings({
                      ...dashSettings,
                      news: [
                        { id: Date.now().toString(), title: 'Nová správa', content: '', type: 'info', date: new Date().toISOString().split('T')[0] },
                        ...dashSettings.news
                      ]
                    })}
                    className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                  >
                    + Pridať novinku
                  </button>
                </div>
                
                <div className="space-y-3">
                  {dashSettings.news.map((item, idx) => (
                    <div key={item.id} className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
                      <div className="flex gap-3">
                        <div className="flex-1 space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <input 
                              type="text" 
                              className="w-full px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold"
                              value={item.title}
                              onChange={(e) => {
                                const newNews = [...dashSettings.news];
                                newNews[idx].title = e.target.value;
                                setDashSettings({ ...dashSettings, news: newNews });
                              }}
                              placeholder="Titulok novinky"
                            />
                            <select 
                              className="w-full px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                              value={item.type}
                              onChange={(e) => {
                                const newNews = [...dashSettings.news];
                                newNews[idx].type = e.target.value;
                                setDashSettings({ ...dashSettings, news: newNews });
                              }}
                            >
                              <option value="info">Informácia (Modrá)</option>
                              <option value="success">Úspech (Zelená)</option>
                              <option value="warning">Upozornenie (Oranžová)</option>
                            </select>
                          </div>
                          <textarea 
                            className="w-full px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[60px]"
                            value={item.content}
                            onChange={(e) => {
                              const newNews = [...dashSettings.news];
                              newNews[idx].content = e.target.value;
                              setDashSettings({ ...dashSettings, news: newNews });
                            }}
                            placeholder="Obsah novinky..."
                          />
                        </div>
                        <button 
                          type="button"
                          onClick={() => {
                            const newNews = dashSettings.news.filter((_, i) => i !== idx);
                            setDashSettings({ ...dashSettings, news: newNews });
                          }}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <AlertCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* NOVÁ ČASŤ: Výber avatara */}
          <div className="pt-8 border-t border-gray-100">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
              <UserCircle className="w-5 h-5 text-brand-500" />
              Výber avatara
            </h3>
            <p className="text-sm text-gray-500 mb-6">Tento avatar sa bude zobrazovať na vašom dashboarde a vo vašom profile.</p>
            
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
              {AVATARS.map((avatar) => (
                <label 
                  key={avatar.id}
                  className={clsx(
                    "relative cursor-pointer rounded-2xl border-2 p-1.5 transition-all hover:border-brand-300",
                    formData.avatar_url === avatar.url ? "border-brand-500 bg-brand-50/50 shadow-sm" : "border-transparent bg-gray-50"
                  )}
                >
                  <input 
                    type="radio" 
                    name="avatar" 
                    className="hidden" 
                    checked={formData.avatar_url === avatar.url}
                    onChange={() => setFormData({ ...formData, avatar_url: avatar.url })}
                  />
                  <div className="aspect-square rounded-xl overflow-hidden bg-white border border-gray-200">
                    <img src={avatar.url} alt={`Avatar ${avatar.id}`} className="w-full h-full object-cover" />
                  </div>
                  {formData.avatar_url === avatar.url && (
                    <div className="absolute -top-2 -right-2 bg-brand-500 text-white p-0.5 rounded-full shadow-sm">
                      <CheckCircle2 size={16} />
                    </div>
                  )}
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-between pt-8 border-t border-gray-100">
            <button 
              type="button"
              onClick={handleDeleteAccount}
              disabled={deleteAccountMutation.isPending}
              className="flex items-center gap-2 px-6 py-3 text-red-600 font-medium rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              {deleteAccountMutation.isPending ? 'Mažem...' : 'Zmazať účet'}
            </button>
            <button 
              type="submit"
              disabled={updateMutation.isPending}
              className="flex items-center gap-2 px-8 py-3 bg-brand-500 text-white font-bold rounded-xl hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/20 disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {updateMutation.isPending ? 'Ukladám...' : 'Uložiť zmeny'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}