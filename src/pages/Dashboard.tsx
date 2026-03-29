import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Info, TrendingUp, Clock, CheckCircle2, AlertCircle, Megaphone, Calendar as CalendarIcon, DollarSign, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { useAuth } from '../auth';
import { useSettingsStore } from '../store/settingsStore';
import { api } from '../api';
import { Project, TimeEntry } from '../types';
import { format, differenceInDays, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval, isSameDay, isPast } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Cell, Pie } from 'recharts';
import { clsx } from 'clsx';

const AVATARS = [
  { id: 1, url: '/images/avatar1.png' },
  { id: 2, url: '/images/avatar2.png' },
  { id: 3, url: '/images/avatar3.png' },
  { id: 4, url: '/images/avatar4.png' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { news, bannerImage, bannerLink, isBannerVisible, setNews, setBannerImage, setBannerLink, setBannerVisible } = useSettingsStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsData, entriesData, settingsData] = await Promise.all([
          api.getProjects(),
          api.getEntries(),
          api.getDashboardSettings()
        ]);
        setProjects(projectsData);
        setEntries(entriesData);
        
        // Update store with data from database
        if (settingsData) {
          if (settingsData.news) setNews(settingsData.news);
          if (settingsData.bannerImage) setBannerImage(settingsData.bannerImage);
          if (settingsData.bannerLink !== undefined) setBannerLink(settingsData.bannerLink);
          if (settingsData.isBannerVisible !== undefined) setBannerVisible(settingsData.isBannerVisible);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const finishedProjectsCount = projects.filter(p => p.status === 'finished').length;
  const activeProjectsCount = projects.filter(p => p.status === 'active').length;

  // Calculate today's time
  const today = new Date().toISOString().split('T')[0];
  const todayEntries = entries.filter(e => e.start_time.startsWith(today));
  const todayTotalSeconds = todayEntries.reduce((acc, entry) => {
    if (!entry.end_time) {
      // If it's currently running, add the elapsed time so far
      return acc + Math.floor((new Date().getTime() - new Date(entry.start_time).getTime()) / 1000);
    }
    return acc + Math.floor((new Date(entry.end_time).getTime() - new Date(entry.start_time).getTime()) / 1000);
  }, 0);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  // Calculate profitability and time allocation
  const projectStats = projects.map(project => {
    const projectEntries = entries.filter(e => e.project_id === project.id && e.end_time);
    const totalSeconds = projectEntries.reduce((acc, entry) => {
      const start = new Date(entry.start_time).getTime();
      const end = new Date(entry.end_time!).getTime();
      return acc + Math.floor((end - start) / 1000);
    }, 0);
    const totalRevenue = projectEntries.reduce((acc, e) => acc + (e.amount_eur || 0), 0);
    
    return {
      name: project.name,
      revenue: totalRevenue,
      hours: totalSeconds / 3600,
      color: project.color,
      status: project.status
    };
  }).filter(s => s.revenue > 0 || s.hours > 0);

  const sortedByProfit = [...projectStats].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const sortedByTime = [...projectStats].sort((a, b) => b.hours - a.hours).slice(0, 5);

  const COLORS = ['#d8e22c', '#a4a4a4', '#444444', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  const getAvatarUrl = () => {
    if (!user?.avatar_url) return '/images/avatar1.png';
    if (typeof user.avatar_url === 'string') return user.avatar_url;
    if (typeof user.avatar_url === 'object' && (user.avatar_url as any).url) return (user.avatar_url as any).url;
    return '/images/avatar1.png';
  };

  const BannerWrapper = bannerLink ? 'a' : 'div';
  const bannerProps = bannerLink ? { href: bannerLink, target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Marketing Banner */}
      {isBannerVisible && bannerImage && (
        <BannerWrapper
          {...bannerProps}
          className={`block relative w-full aspect-[4/1] md:aspect-[5/1] rounded-3xl overflow-hidden shadow-lg border border-zinc-200 ${bannerLink ? 'group cursor-pointer' : ''}`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full h-full"
          >
            <img 
              src={bannerImage} 
              alt="Marketing Banner" 
              className={`w-full h-full object-cover transition-transform duration-700 ${bannerLink ? 'group-hover:scale-105' : ''}`}
              referrerPolicy="no-referrer"
            />
            
          </motion.div>
        </BannerWrapper>
      )}

      {/* News Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-brand-600" />
            Aktuality a novinky
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {news.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-2xl border ${
                item.type === 'warning' 
                  ? 'bg-amber-50 border-amber-100' 
                  : item.type === 'success'
                  ? 'bg-emerald-50 border-emerald-100'
                  : 'bg-blue-50 border-blue-100'
              } shadow-sm`}
            >
              <div className="flex gap-3">
                <div className={`p-2 rounded-xl ${
                  item.type === 'warning' ? 'bg-amber-100 text-amber-600' : 
                  item.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                  'bg-blue-100 text-blue-600'
                }`}>
                  {item.type === 'warning' ? <AlertCircle className="w-5 h-5" /> : 
                   item.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> :
                   <Info className="w-5 h-5" />}
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-900">{item.title}</h3>
                    <span className="text-xs font-medium text-gray-500">{item.date}</span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {item.content}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Welcome Section */}
      <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm relative overflow-hidden flex items-center gap-6">
        <motion.div 
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="relative z-10 w-24 h-24 rounded-2xl bg-gray-50 border border-gray-200 shadow-sm overflow-hidden shrink-0"
        >
          <img 
             src={getAvatarUrl()} 
             alt="User Avatar" 
             className="w-full h-full object-cover"
          />
        </motion.div>
        
        <div className="relative z-10 space-y-2">
          <h1 className="text-3xl font-black tracking-tight text-gray-900">
            Vitaj späť, {user?.name}! 👋
          </h1>
          <p className="text-gray-500 font-medium">
            Tu je prehľad tvojej dnešnej aktivity a dôležitých úloh.
          </p>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <TrendingUp className="w-32 h-32 text-brand-600" />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-brand-50 rounded-xl text-brand-600">
              <Clock className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
              Dnes
            </span>
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Dnešný čas</p>
            <p className="text-3xl font-black text-gray-900">{loading ? '...' : formatTime(todayTotalSeconds)}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
              Celkovo
            </span>
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Dokončené projekty</p>
            <p className="text-3xl font-black text-gray-900">{loading ? '...' : finishedProjectsCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
              Aktuálne
            </span>
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Aktívne projekty</p>
            <p className="text-3xl font-black text-gray-900">{loading ? '...' : activeProjectsCount}</p>
          </div>
        </div>
      </div>

      {/* Workload Timeline */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-brand-600" />
          Rozloženie práce v čase (Timeline)
        </h2>
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm overflow-x-auto">
          <div className="min-w-[800px] space-y-6">
            {projects.filter(p => p.status === 'active' && p.start_date).map((project) => {
              const start = parseISO(project.start_date!);
              const end = project.deadline ? parseISO(project.deadline) : (project.end_date ? parseISO(project.end_date) : new Date());
              const totalDays = Math.max(1, differenceInDays(end, start));
              const daysFromStart = differenceInDays(new Date(), start);
              const progress = Math.min(100, Math.max(0, (daysFromStart / totalDays) * 100));
              
              return (
                <div key={project.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
                      <span className="font-bold text-gray-900">{project.name}</span>
                    </div>
                    <span className="text-gray-500 font-medium">
                      {format(start, 'dd.MM')} - {project.deadline ? format(parseISO(project.deadline), 'dd.MM') : 'N/A'}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden relative">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ backgroundColor: project.color }}
                    />
                    {project.deadline && isPast(parseISO(project.deadline)) && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[8px] font-black text-red-600 bg-red-50 px-1 rounded">OMEŠKANÉ</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {projects.filter(p => p.status === 'active' && p.start_date).length === 0 && (
              <div className="text-center py-8 text-gray-500 font-medium">
                Žiadne aktívne projekty s dátumom začiatku.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profitability Chart */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-brand-600" />
            Najziskovejšie projekty (€)
          </h2>
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sortedByProfit} layout="vertical" margin={{ left: 40, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100} 
                  tick={{ fontSize: 12, fontWeight: 600, fill: '#4b5563' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: '#f9fafb' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`€${value.toFixed(2)}`, 'Zisk']}
                />
                <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                  {sortedByProfit.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Time Allocation Chart */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-brand-600" />
            Rozloženie času (Hodiny)
          </h2>
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm h-[350px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sortedByTime}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="hours"
                >
                  {sortedByTime.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`${value.toFixed(1)} h`, 'Čas']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 max-w-[150px]">
              {sortedByTime.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color || COLORS[index % COLORS.length] }} />
                  <span className="truncate font-medium text-gray-600">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Efficiency Analysis */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-brand-600" />
          Kde sa to "rozlieza" (Analýza efektivity)
        </h2>
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <p className="text-sm text-gray-500 font-medium">
              Projekty s najväčším počtom záznamov a celkovým časom.
            </p>
          </div>
          <div className="divide-y divide-gray-100">
            {sortedByTime.map((stat) => (
              <div key={stat.name} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold" style={{ backgroundColor: stat.color }}>
                    {stat.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{stat.name}</h3>
                    <p className="text-xs text-gray-500">Celkový odpracovaný čas</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-gray-900">{stat.hours.toFixed(1)} h</p>
                  <p className="text-xs font-bold text-brand-600">€{stat.revenue.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}