import React, { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface CompanyData {
  name: string;
  ico: string;
  dic: string;
  street: string;
  zip: string;
  city: string;
}

export function CompanyProfileForm() {
  const [formData, setFormData] = useState<CompanyData>({
    name: '',
    ico: '',
    dic: '',
    street: '',
    zip: '',
    city: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Debounce the IČO input by 800ms
  const debouncedIco = useDebounce(formData.ico, 800);

  useEffect(() => {
    // Standard IČO has 8 digits, but let's start searching from 6 characters
    if (debouncedIco.trim().length >= 6) {
      fetchCompanyData(debouncedIco.trim());
    }
  }, [debouncedIco]);

  const fetchCompanyData = async (ico: string) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Použijeme oficiálne verejné API Štatistického úradu SR (RPO), ktoré podporuje CORS
      // a nevyžaduje žiadny API kľúč ani proxy server.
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
      
      // Získanie aktívneho názvu
      const activeName = company.fullNames?.find((n: any) => !n.validTo) || company.fullNames?.[company.fullNames.length - 1];
      const name = activeName?.value || '';

      // Získanie aktívnej adresy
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
      
      // Update form data with fetched values, keeping the IČO as typed by user
      // Note: RPO API does not return DIČ or IČ DPH, so we leave them as they are
      setFormData(prev => ({
        ...prev,
        name: name || prev.name,
        street: street || prev.street,
        zip: zip || prev.zip,
        city: city || prev.city
      }));
      
      setSuccess(true);
    } catch (err: any) {
      console.error('RPO API Error:', err);
      setError(err.message || 'Nastala neočakávaná chyba pri načítavaní údajov.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Reset states when user types in the IČO field
    if (name === 'ico') {
      setError(null);
      setSuccess(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically save the profile data
    console.log('Saving profile data:', formData);
    // Use custom modal or toast instead of alert
  };

  return (
    <div className="max-w-2xl mx-auto p-8 lg:p-10 bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-800">
      <div className="mb-10">
        <h2 className="text-3xl font-black text-white tracking-tight">Firemné údaje</h2>
        <p className="text-sm text-zinc-500 mt-2 font-medium leading-relaxed">
          Zadajte IČO a ostatné údaje sa automaticky doplnia z Registra účtovných závierok (RÚZ).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* IČO Input with Status Indicators */}
        <div>
          <label htmlFor="ico" className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 ml-1">
            IČO
          </label>
          <div className="relative group">
            <input
              type="text"
              id="ico"
              name="ico"
              value={formData.ico}
              onChange={handleChange}
              className="w-full px-5 py-4 bg-zinc-800/50 border border-zinc-700 rounded-2xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-lime-400/20 focus:border-lime-400 transition-all font-bold"
              placeholder="Napr. 45628912"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              {loading && <Loader2 className="w-5 h-5 text-lime-400 animate-spin" />}
              {success && !loading && <CheckCircle2 className="w-5 h-5 text-lime-400" />}
            </div>
          </div>
          {error && (
            <div className="mt-3 flex items-center text-xs font-bold text-red-400 ml-1">
              <AlertCircle className="w-4 h-4 mr-2" />
              {error}
            </div>
          )}
        </div>

        {/* Company Name */}
        <div>
          <label htmlFor="name" className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 ml-1">
            Názov firmy
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full px-5 py-4 bg-zinc-800/50 border border-zinc-700 rounded-2xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-lime-400/20 focus:border-lime-400 transition-all font-bold"
            placeholder="Názov spoločnosti"
          />
        </div>

        {/* DIČ */}
        <div>
          <label htmlFor="dic" className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 ml-1">
            DIČ
          </label>
          <input
            type="text"
            id="dic"
            name="dic"
            value={formData.dic}
            onChange={handleChange}
            className="w-full px-5 py-4 bg-zinc-800/50 border border-zinc-700 rounded-2xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-lime-400/20 focus:border-lime-400 transition-all font-bold"
            placeholder="Daňové identifikačné číslo"
          />
        </div>

        {/* Address Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="md:col-span-2">
            <label htmlFor="street" className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 ml-1">
              Ulica a číslo
            </label>
            <input
              type="text"
              id="street"
              name="street"
              value={formData.street}
              onChange={handleChange}
              className="w-full px-5 py-4 bg-zinc-800/50 border border-zinc-700 rounded-2xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-lime-400/20 focus:border-lime-400 transition-all font-bold"
              placeholder="Napr. Hlavná 123/45"
            />
          </div>

          <div>
            <label htmlFor="zip" className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 ml-1">
              PSČ
            </label>
            <input
              type="text"
              id="zip"
              name="zip"
              value={formData.zip}
              onChange={handleChange}
              className="w-full px-5 py-4 bg-zinc-800/50 border border-zinc-700 rounded-2xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-lime-400/20 focus:border-lime-400 transition-all font-bold"
              placeholder="Napr. 811 01"
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 ml-1">
              Mesto
            </label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              className="w-full px-5 py-4 bg-zinc-800/50 border border-zinc-700 rounded-2xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-lime-400/20 focus:border-lime-400 transition-all font-bold"
              placeholder="Napr. Bratislava"
            />
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            className="w-full md:w-auto px-10 py-4 bg-lime-400 hover:bg-lime-500 text-zinc-950 font-black rounded-2xl transition-all shadow-lg shadow-lime-400/10 active:scale-95"
          >
            Uložiť zmeny
          </button>
        </div>
      </form>
    </div>
  );
}
