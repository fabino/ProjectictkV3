import React, { useState } from 'react';
import { 
  Flag, Search, Plus, Filter, 
  CheckCircle2, XCircle, AlertCircle, 
  Trash2, Edit2, Globe, Shield, 
  Zap, Info, MoreVertical
} from 'lucide-react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';

export default function FeatureFlags() {
  const [searchQuery, setSearchQuery] = useState('');

  const flags = [
    { id: 'new-dashboard', name: 'Nový Dashboard', description: 'Povoliť prepracovaný dashboard pre všetkých užívateľov.', status: 'active', environment: 'prod', percentage: 100, updated: '2024-03-15' },
    { id: 'dark-mode-beta', name: 'Tmavý režim (Beta)', description: 'Tmavý režim pre vybranú skupinu testerov.', status: 'active', environment: 'stage', percentage: 25, updated: '2024-03-10' },
    { id: 'ai-summaries', name: 'AI Sumarizácia', description: 'Automatické generovanie reportov pomocou AI.', status: 'inactive', environment: 'dev', percentage: 0, updated: '2024-03-05' },
    { id: 'billing-v2', name: 'Fakturácia v2', description: 'Nový systém fakturácie s podporou viacerých mien.', status: 'active', environment: 'stage', percentage: 50, updated: '2024-03-12' },
    { id: 'mobile-app-sync', name: 'Synchronizácia s mobilnou apkou', description: 'Real-time synchronizácia dát s mobilnou aplikáciou.', status: 'inactive', environment: 'prod', percentage: 0, updated: '2024-03-18' },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'inactive': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  const getEnvBadge = (env: string) => {
    switch (env) {
      case 'prod': return 'bg-emerald-500 text-zinc-950';
      case 'stage': return 'bg-amber-500 text-zinc-950';
      case 'dev': return 'bg-blue-500 text-white';
      default: return 'bg-zinc-500 text-white';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Feature Flags</h1>
          <p className="text-zinc-500 font-medium">Správa prepínačov funkcií a postupné nasadzovanie.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-lime-400 text-zinc-950 rounded-xl font-black text-sm hover:bg-lime-500 transition-all shadow-lg shadow-lime-400/10 active:scale-95">
          <Plus className="w-4 h-4" />
          Nový flag
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-500/5 border border-blue-500/20 p-6 rounded-[2rem] flex items-start gap-5 shadow-inner">
        <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-400 shadow-sm">
          <Info className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-black text-blue-400 uppercase tracking-widest">Postupné nasadzovanie (Canary Releases)</p>
          <p className="text-xs text-zinc-400 font-medium mt-2 leading-relaxed">
            Feature flags umožňujú bezpečne testovať nové funkcie v produkcii bez rizika pre všetkých užívateľov. 
            Môžete nastaviť percentuálne nasadenie alebo povoliť funkciu len pre špecifické role.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-sm">
        <div className="flex-1 flex items-center gap-3 bg-zinc-800 px-4 py-3 rounded-2xl border border-transparent focus-within:border-lime-400 focus-within:bg-zinc-900 transition-all">
          <Search className="w-4 h-4 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Hľadať podľa názvu, ID..." 
            className="bg-transparent text-sm text-white placeholder-zinc-600 focus:outline-none w-full font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-6 py-3 bg-zinc-800 text-zinc-300 rounded-2xl font-black text-sm hover:bg-zinc-700 hover:text-white transition-all border border-zinc-700">
            <Filter className="w-4 h-4" />
            Filtre
          </button>
          <select className="bg-zinc-800 border border-zinc-700 text-white text-sm font-black rounded-2xl px-6 py-3 focus:outline-none focus:ring-2 focus:ring-lime-400">
            <option>Všetky prostredia</option>
            <option>Production</option>
            <option>Staging</option>
            <option>Development</option>
          </select>
        </div>
      </div>

      {/* Flags Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {flags.map((flag) => (
          <motion.div
            key={flag.id}
            whileHover={{ y: -6 }}
            className="bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-800 shadow-sm hover:shadow-xl hover:shadow-lime-400/5 transition-all group"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className={clsx("p-4 rounded-2xl shadow-inner", 
                  flag.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                )}>
                  <Zap className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">{flag.name}</h3>
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-0.5">{flag.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={clsx("px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm", getEnvBadge(flag.environment))}>
                  {flag.environment}
                </span>
                <button className="p-2.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-xl transition-all active:scale-90">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-sm text-zinc-400 font-medium mb-8 leading-relaxed">
              {flag.description}
            </p>

            <div className="space-y-5">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-zinc-500">Nasadzovanie</span>
                <span className="text-lime-400 bg-lime-400/10 px-2 py-0.5 rounded-md border border-lime-400/20">{flag.percentage}%</span>
              </div>
              <div className="h-3 bg-zinc-800 rounded-full overflow-hidden shadow-inner p-0.5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${flag.percentage}%` }}
                  className="h-full bg-lime-400 rounded-full shadow-[0_0_15px_rgba(163,230,53,0.3)]"
                />
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={clsx("w-2.5 h-2.5 rounded-full shadow-sm", flag.status === 'active' ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-red-500 shadow-red-500/20')} />
                <span className={clsx("text-[10px] font-black uppercase tracking-widest", flag.status === 'active' ? 'text-emerald-400' : 'text-red-400')}>
                  {flag.status === 'active' ? 'Aktívny' : 'Neaktívny'}
                </span>
              </div>
              <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                Aktualizované: {flag.updated}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
