import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, Info, X } from 'lucide-react';

interface CookieConsentProps {
  setActivePage: (page: string) => void;
}

export default function CookieConsent({ setActivePage }: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('projectick_cookie_consent');
    if (consent) {
      try {
        const { timestamp } = JSON.parse(consent);
        const daysPassed = (new Date().getTime() - timestamp) / (1000 * 60 * 60 * 24);
        if (daysPassed < 30) {
          return; // Still valid
        }
      } catch (e) {
        // Invalid JSON, show banner
      }
    }
    // Show banner with a small delay for better UX
    const timer = setTimeout(() => setIsVisible(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleConsent = (type: 'all' | 'necessary') => {
    localStorage.setItem('projectick_cookie_consent', JSON.stringify({
      type,
      timestamp: new Date().getTime()
    }));
    setIsVisible(false);
    
    // Here you would typically initialize analytics if type === 'all'
    if (type === 'all') {
      // Initialize analytics/marketing scripts
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-8 pointer-events-none flex justify-center">
      <div className="bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-800 p-8 pointer-events-auto w-full max-w-5xl flex flex-col gap-6 animate-in slide-in-from-bottom-10 duration-500">
        
        <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
          <div className="flex-shrink-0 p-5 bg-brand-500/10 text-brand-500 rounded-3xl hidden sm:flex items-center justify-center">
            <Cookie className="w-10 h-10" />
          </div>
          
          <div className="flex-1 space-y-3">
            <h3 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
              <Cookie className="w-6 h-6 sm:hidden text-brand-500" />
              Pomôžte nám rásť bezpečne
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed font-medium">
              Súbory cookies používame na analýzu návštevnosti a zabezpečenie správneho fungovania vášho používateľského konta. Vaše údaje sú u nás v bezpečí a spracúvame ich v súlade s nariadením GDPR. Kliknutím na „Prijať všetko“ nám pomáhate neustále sa zlepšovať.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto shrink-0">
            <button
              onClick={() => handleConsent('necessary')}
              className="px-8 py-4 text-sm font-black text-zinc-400 bg-zinc-800 hover:bg-zinc-700 hover:text-white rounded-2xl transition-all active:scale-95 whitespace-nowrap"
            >
              Odmietnuť voliteľné
            </button>
            <button
              onClick={() => handleConsent('all')}
              className="px-8 py-4 text-sm font-black text-white bg-brand-500 hover:bg-brand-600 shadow-lg shadow-brand-500/20 rounded-2xl transition-all active:scale-95 whitespace-nowrap"
            >
              Prijať všetko
            </button>
          </div>
        </div>

        {/* Expandable Details */}
        <div className="pt-6 border-t border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <button 
              onClick={() => setShowDetails(!showDetails)}
              className="text-sm font-black text-zinc-500 hover:text-white flex items-center gap-2 transition-colors"
            >
              <Info className="w-4 h-4" />
              {showDetails ? 'Skryť detaily' : 'Zobraziť detaily o cookies'}
            </button>
            
            <button 
              onClick={() => {
                setActivePage('privacy');
              }}
              className="text-sm font-black text-brand-500 hover:text-brand-400 underline underline-offset-8 transition-colors"
            >
              Podmienky spracovania osobných údajov
            </button>
          </div>

          {showDetails && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-zinc-400 bg-zinc-800/30 p-6 rounded-3xl border border-zinc-800">
              <div className="space-y-3">
                <h4 className="font-black text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-brand-500" />
                  Nevyhnutné (Vždy zapnuté)
                </h4>
                <p className="leading-relaxed font-medium">
                  Potrebné pre bezpečnosť (Cloudflare) a prihlásenie. Tieto cookies zabezpečujú základné fungovanie stránky a nie je možné ich vypnúť.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="font-black text-white flex items-center gap-2">
                  <Cookie className="w-4 h-4 text-brand-500" />
                  Analytické/Marketingové
                </h4>
                <p className="leading-relaxed font-medium">
                  Spúšťajú sa až PO udelení súhlasu. Tieto cookies slúžia na ukladanie jedinečného identifikátora profilu a predvolieb pre skvalitňovanie našich služieb.
                </p>
              </div>
              <div className="md:col-span-2 mt-2 pt-6 border-t border-zinc-800">
                <p className="italic text-zinc-500 flex items-start gap-3 font-medium">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Zabezpečenie:</strong> Cookies nepredstavujú nebezpečenstvo pre váš počítač a nezhromažďujú osobné údaje bez vášho vedomia. (Prevádzkovateľ: renders s.r.o.)
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
