import React, { useState } from 'react';
import { Shield, Lock } from 'lucide-react';
import AdminSettings from '../components/admin/modules/Settings';
import { clsx } from 'clsx';
import { useAuth } from '../auth';
import AdminLayout from '../components/admin/AdminLayout';
import Overview from '../components/admin/modules/Overview';
import Users from '../components/admin/modules/Users';
import FeatureFlags from '../components/admin/modules/FeatureFlags';

// Placeholder components for other modules
const Content = () => (
  <div className="p-8 bg-white rounded-3xl border border-gray-200 shadow-sm text-center">
    <h2 className="text-xl font-bold text-gray-900">Správa obsahu</h2>
    <p className="text-gray-500 mt-2">Tento modul je momentálne vo vývoji.</p>
  </div>
);

const Billing = () => (
  <div className="p-8 bg-white rounded-3xl border border-gray-200 shadow-sm text-center">
    <h2 className="text-xl font-bold text-gray-900">Fakturácia</h2>
    <p className="text-gray-500 mt-2">Tento modul je momentálne vo vývoji.</p>
  </div>
);

const Analytics = () => (
  <div className="p-8 bg-white rounded-3xl border border-gray-200 shadow-sm text-center">
    <h2 className="text-xl font-bold text-gray-900">Analytika</h2>
    <p className="text-gray-500 mt-2">Tento modul je momentálne vo vývoji.</p>
  </div>
);

import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { format } from 'date-fns';
import { sk } from 'date-fns/locale';

const Logs = () => {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: api.getAuditLogs,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Systémové logy</h1>
          <p className="text-zinc-500 font-medium">Audit logy a záznamy o aktivite systému.</p>
        </div>
        <button className="px-4 py-2 bg-zinc-800 text-zinc-400 rounded-xl font-bold text-sm hover:bg-zinc-700 hover:text-white transition-all border border-zinc-700">
          Exportovať CSV
        </button>
      </div>

      <div className="bg-[#1a1c1e] rounded-3xl border border-zinc-800 shadow-xl overflow-hidden font-mono">
        <div className="p-4 border-b border-zinc-800 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
            <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/50" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/50" />
          </div>
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-2">system_audit.log</span>
        </div>
        <div className="p-6 space-y-3 max-h-[600px] overflow-y-auto">
          {isLoading ? (
            <div className="text-zinc-600 text-xs italic">Načítavam logy...</div>
          ) : logs.length === 0 ? (
            <div className="text-zinc-600 text-xs italic">Žiadne záznamy.</div>
          ) : logs.map((log: any) => (
            <div key={log.id} className="flex gap-4 text-xs">
              <span className="text-zinc-600 shrink-0">[{format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}]</span>
              <span className={clsx(
                "font-bold uppercase tracking-wider shrink-0 w-16",
                log.action === 'error' ? 'text-red-400' : 
                log.action === 'login' ? 'text-emerald-400' : 'text-blue-400'
              )}>
                {log.action}
              </span>
              <span className="text-emerald-400 shrink-0">[{log.user_email}]</span>
              <span className="text-zinc-300">{log.details || 'No details'}</span>
            </div>
          ))}
          <div className="pt-4 flex items-center gap-2 text-zinc-600 text-xs animate-pulse">
            <span className="w-2 h-2 bg-emerald-500 rounded-full" />
            <span>Listening for live events...</span>
          </div>
        </div>
      </div>
    </div>
  );
};


export default function Admin() {
  const { user } = useAuth();
  const [activeSubPage, setActiveSubPage] = useState('overview');

  // Simple check for admin role
  const isAdmin = user?.role === 'super_admin' || 
                  user?.role === 'content_admin' || 
                  user?.email === 'tomass.fabian@gmail.com';

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="p-4 bg-red-50 rounded-full text-red-600">
          <Lock className="w-12 h-12" />
        </div>
        <h1 className="text-2xl font-black text-gray-900">Prístup zamietnutý</h1>
        <p className="text-gray-500 font-medium">Na zobrazenie tejto stránky nemáte dostatočné oprávnenia.</p>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeSubPage) {
      case 'overview': return <Overview />;
      case 'users': return <Users />;
      case 'content': return <Content />;
      case 'billing': return <Billing />;
      case 'analytics': return <Analytics />;
      case 'logs': return <Logs />;
      case 'feature-flags': return <FeatureFlags />;
      case 'settings': return <AdminSettings />;
      default: return <Overview />;
    }
  };

  return (
    <AdminLayout activeSubPage={activeSubPage} setActiveSubPage={setActiveSubPage}>
      {renderContent()}
    </AdminLayout>
  );
}
