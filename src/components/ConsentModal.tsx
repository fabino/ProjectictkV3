import React, { useState } from 'react';
import { Shield, Check, ExternalLink } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth';

interface ConsentModalProps {
  onAccept: () => void;
  setActivePage: (page: string) => void;
}

export default function ConsentModal({ onAccept, setActivePage }: ConsentModalProps) {
  const { user, updateUser } = useAuth();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [cookies, setCookies] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    if (!terms || !privacy || !cookies) return;
    
    setLoading(true);
    try {
      await api.updateProfile({ terms_accepted: true });
      if (user) {
        updateUser({ ...user, terms_accepted: true });
      }
      onAccept();
    } catch (error) {
      console.error('Failed to update consent:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[200] p-6">
      <div className="bg-zinc-900 rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-500 border border-zinc-800">
        <div className="p-10">
          <div className="w-20 h-20 bg-brand-500/10 rounded-3xl flex items-center justify-center mb-8">
            <Shield className="w-10 h-10 text-brand-500" />
          </div>
          
          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">
            Súhlas so spracovaním
          </h2>
          <p className="text-zinc-400 mb-10 leading-relaxed font-medium">
            Predtým, než začnete využívať naše služby, potrebujeme váš súhlas s obchodnými podmienkami a ochranou osobných údajov.
          </p>

          <div className="space-y-4 mb-10">
            {/* Terms */}
            <label className="flex items-start gap-5 p-5 rounded-2xl border border-zinc-800 hover:bg-zinc-800/50 transition-all cursor-pointer group">
              <div className="relative flex items-center mt-1">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  className="peer h-6 w-6 cursor-pointer appearance-none rounded-lg border border-zinc-700 bg-zinc-800 transition-all checked:border-brand-500 checked:bg-brand-500"
                />
                <Check className="absolute h-4 w-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity left-1" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-white">Obchodné podmienky</span>
                  <button 
                    onClick={(e) => { e.preventDefault(); setActivePage('terms'); }}
                    className="text-zinc-500 hover:text-brand-500 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-zinc-500 mt-1 font-medium">Súhlasím so zmluvnými podmienkami používania aplikácie.</p>
              </div>
            </label>

            {/* Privacy */}
            <label className="flex items-start gap-5 p-5 rounded-2xl border border-zinc-800 hover:bg-zinc-800/50 transition-all cursor-pointer group">
              <div className="relative flex items-center mt-1">
                <input
                  type="checkbox"
                  checked={privacy}
                  onChange={(e) => setPrivacy(e.target.checked)}
                  className="peer h-6 w-6 cursor-pointer appearance-none rounded-lg border border-zinc-700 bg-zinc-800 transition-all checked:border-brand-500 checked:bg-brand-500"
                />
                <Check className="absolute h-4 w-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity left-1" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-white">Ochrana osobných údajov</span>
                  <button 
                    onClick={(e) => { e.preventDefault(); setActivePage('privacy'); }}
                    className="text-zinc-500 hover:text-brand-500 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-zinc-500 mt-1 font-medium">Súhlasím so spracovaním osobných údajov podľa GDPR.</p>
              </div>
            </label>

            {/* Cookies */}
            <label className="flex items-start gap-5 p-5 rounded-2xl border border-zinc-800 hover:bg-zinc-800/50 transition-all cursor-pointer group">
              <div className="relative flex items-center mt-1">
                <input
                  type="checkbox"
                  checked={cookies}
                  onChange={(e) => setCookies(e.target.checked)}
                  className="peer h-6 w-6 cursor-pointer appearance-none rounded-lg border border-zinc-700 bg-zinc-800 transition-all checked:border-brand-500 checked:bg-brand-500"
                />
                <Check className="absolute h-4 w-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity left-1" />
              </div>
              <div className="flex-1">
                <span className="text-sm font-black text-white">Súbory cookies</span>
                <p className="text-xs text-zinc-500 mt-1 font-medium">Beriem na vedomie, že aplikácia využíva súbory cookies pre správne fungovanie.</p>
              </div>
            </label>
          </div>

          <button
            onClick={handleAccept}
            disabled={!terms || !privacy || !cookies || loading}
            className="w-full bg-brand-500 text-white font-black py-5 rounded-2xl hover:bg-brand-600 transition-all shadow-xl shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-3 active:scale-95"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Potvrdiť a pokračovať'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
