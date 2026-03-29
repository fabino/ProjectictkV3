import React, { useEffect, useState } from 'react';
import { 
  Activity, Users, FileText, CreditCard, 
  TrendingUp, AlertCircle, CheckCircle2, Clock,
  Server, Database, Globe, Cpu, Briefcase, CheckSquare
} from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '../../../api';
import { Project } from '../../../types';

export default function Overview() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await api.getProjects();
        setProjects(data);
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const finishedCount = projects.filter(p => p.status === 'finished').length;
  const activeCount = projects.filter(p => p.status !== 'finished').length;

  const stats = [
    { label: 'Aktívne projekty', value: loading ? '...' : activeCount.toString(), change: '+2', icon: Briefcase, color: 'blue' },
    { label: 'Dokončené projekty', value: loading ? '...' : finishedCount.toString(), change: '+1', icon: CheckSquare, color: 'emerald' },
    { label: 'Aktívni užívatelia', value: '1,284', change: '+12%', icon: Users, color: 'purple' },
    { label: 'Systémová záťaž', value: '24%', change: '-2%', icon: Activity, color: 'amber' },
  ];

  const alerts = [
    { id: 1, type: 'error', message: 'Zlyhanie synchronizácie s fakturačným systémom', time: 'pred 5 min' },
    { id: 2, type: 'warning', message: 'Vysoká latencia na API endpointoch (východný región)', time: 'pred 12 min' },
    { id: 3, type: 'success', message: 'Záloha databázy prebehla úspešne', time: 'pred 1 hod' },
  ];

  const healthMetrics = [
    { label: 'API Gateway', status: 'healthy', uptime: '99.99%' },
    { label: 'Auth Service', status: 'healthy', uptime: '100%' },
    { label: 'Database Cluster', status: 'healthy', uptime: '99.95%' },
    { label: 'Storage Service', status: 'warning', uptime: '98.2%' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Systémový prehľad</h1>
          <p className="text-zinc-500 font-medium">Aktuálny stav platformy a kľúčové metriky.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider">Všetky systémy funkčné</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-zinc-800 text-lime-400`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                stat.change.startsWith('+') ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
              }`}>
                {stat.change}
              </span>
            </div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider">{stat.label}</p>
            <p className="text-3xl font-black text-white mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Activity Chart */}
        <div className="lg:col-span-8">
          <div className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-sm h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-lime-400" />
                Aktivita v čase
              </h3>
              <select className="bg-zinc-800 border border-zinc-700 text-white text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-400">
                <option>Posledných 7 dní</option>
                <option>Posledných 30 dní</option>
                <option>Tento rok</option>
              </select>
            </div>
            <div className="flex-1 flex items-end gap-2 min-h-[200px]">
              {[40, 65, 45, 90, 55, 70, 85, 60, 75, 50, 65, 80].map((height, i) => (
                <div key={i} className="flex-1 bg-zinc-800 rounded-t-lg relative group">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    className="absolute bottom-0 left-0 right-0 bg-lime-400 rounded-t-lg group-hover:bg-lime-500 transition-colors"
                  />
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-zinc-950 text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {height}%
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>Maj</span>
              <span>Jun</span>
              <span>Jul</span>
              <span>Aug</span>
              <span>Sep</span>
              <span>Okt</span>
              <span>Nov</span>
              <span>Dec</span>
            </div>
          </div>
        </div>

        {/* Alerts & Notifications */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-sm">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-lime-400" />
              Systémové upozornenia
            </h3>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex gap-4 p-4 rounded-2xl bg-zinc-800/50 border border-zinc-800">
                  <div className={`mt-1 ${
                    alert.type === 'error' ? 'text-red-400' : 
                    alert.type === 'warning' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {alert.type === 'error' ? <AlertCircle className="w-5 h-5" /> : 
                     alert.type === 'warning' ? <Clock className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{alert.message}</p>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Health Metrics */}
          <div className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-sm">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-lime-400" />
              Health Check
            </h3>
            <div className="space-y-4">
              {healthMetrics.map((metric, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${metric.status === 'healthy' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    <span className="text-sm font-bold text-zinc-300">{metric.label}</span>
                  </div>
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{metric.uptime}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
