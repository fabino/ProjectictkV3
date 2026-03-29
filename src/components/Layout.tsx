import React, { useState, useEffect, useRef } from 'react';
import { hasAccessToFeature, Feature } from '../config/permissions';
import { useAuth } from '../auth';
import { LayoutDashboard, FolderKanban, BarChart3, Settings, LogOut, Clock, UserPlus, Archive, Bell, Users, Building2, ChevronDown, Plus, X, Trash2, Menu, ChevronLeft, ChevronRight, Shield, FileText, Sun, Moon } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { isToday } from 'date-fns';
import { useTeamStore } from '../store/teamStore';
import { TimeEntry, Project } from '../types';
import ConsentModal from './ConsentModal';
import CookieConsent from './CookieConsent';

import { useSettingsStore } from '../store/settingsStore';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
}

export default function Layout({ children, activePage, setActivePage }: LayoutProps) {
  const { user, logout, isLoading } = useAuth();
  const { globalPlan, theme, setTheme } = useSettingsStore();
  const { data: entries, refetch: refetchEntries } = useQuery<TimeEntry[]>({ 
    queryKey: ['entries'], 
    queryFn: () => api.getEntries() 
  });
  const { data: projects } = useQuery<Project[]>({ 
    queryKey: ['projects'], 
    queryFn: () => api.getProjects() 
  });

  const safeEntries = entries || [];
  const safeProjects = projects || [];

  const [liveTotals, setLiveTotals] = useState({ minutes: 0, earnings: 0 });
  const [activeTimer, setActiveTimer] = useState('00:00:00');
  const [showNotification, setShowNotification] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const lastCheckTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Audio for notification
  const playNotificationSound = () => {
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play().catch(e => console.error("Audio play failed:", e));
    } catch (e) {
      console.error("Audio error:", e);
    }
  };

  useEffect(() => {
    if (user?.notifications_enabled !== 1) {
      setShowNotification(false);
      lastCheckTimeRef.current = null;
      return;
    }

    const checkInterval = setInterval(() => {
      const activeEntry = safeEntries.find(e => !e.end_time);
      if (!activeEntry) {
        lastCheckTimeRef.current = null;
        return;
      }

      const startTime = new Date(activeEntry.start_time).getTime();
      const now = Date.now();
      
      if (lastCheckTimeRef.current === null) {
        lastCheckTimeRef.current = startTime;
        return;
      }

      const intervalMinutes = user?.notification_interval || 60;
      const intervalMs = intervalMinutes * 60 * 1000;
      
      if (now - lastCheckTimeRef.current >= intervalMs) {
        setShowNotification(true);
        playNotificationSound();
        lastCheckTimeRef.current = now;
      }
    }, 10000); // Check every 10 seconds for better precision

    return () => clearInterval(checkInterval);
  }, [user?.notifications_enabled, user?.notification_interval, entries]);

  const handleStopTimer = async () => {
    const activeEntry = safeEntries.find(e => !e.end_time);
    if (activeEntry) {
      await api.updateEntry(activeEntry.id, {
        end_time: new Date().toISOString(),
      });
      refetchEntries();
    }
    setShowNotification(false);
    lastCheckTimeRef.current = null;
  };

  useEffect(() => {
    const calculate = () => {
      // Filter entries that belong to today
      const todayEntries = safeEntries.filter(e => {
        if (!e.start_time) return false;
        const d = new Date(e.start_time);
        return !isNaN(d.getTime()) && isToday(d);
      });
      
      let minutes = todayEntries.reduce((acc, e) => acc + (e.duration_minutes || 0), 0);
      let earnings = todayEntries.reduce((acc, e) => acc + (e.amount_eur || 0), 0);

      // Add active entry if it exists and started today
      const activeEntry = safeEntries.find(e => !e.end_time);
      if (activeEntry && activeEntry.start_time) {
        const d = new Date(activeEntry.start_time);
        if (!isNaN(d.getTime()) && isToday(d)) {
          const start = d.getTime();
          const elapsedSec = Math.floor((Date.now() - start) / 1000);
          const elapsedMin = elapsedSec / 60;
          
          minutes += elapsedMin;
          
          if (activeEntry.billable) {
            const project = safeProjects.find(p => p.id === activeEntry.project_id);
            const rate = project?.hourly_rate || activeEntry.hourly_rate || 0;
            earnings += (elapsedMin / 60) * rate;
          }
        }
      }

      setLiveTotals(prev => {
        if (prev.minutes === minutes && prev.earnings === earnings) return prev;
        return { minutes, earnings };
      });
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [entries, projects]);

  useEffect(() => {
    const updateTimer = () => {
      const activeEntry = safeEntries.find(e => !e.end_time);
      if (activeEntry && activeEntry.start_time) {
        const start = new Date(activeEntry.start_time).getTime();
        const diff = Math.floor((Date.now() - start) / 1000);
        const h = Math.floor(diff / 3600);
        const m = Math.floor((diff % 3600) / 60);
        const s = diff % 60;
        const newTimer = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        setActiveTimer(prev => prev === newTimer ? prev : newTimer);
      } else {
        setActiveTimer(prev => prev === '00:00:00' ? prev : '00:00:00');
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [entries]);

  const formatDuration = (totalMinutes: number) => {
    const h = Math.floor(totalMinutes / 60);
    const m = Math.floor(totalMinutes % 60);
    return `${h}h ${m}m`;
  };

  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'timer', label: 'Timer', icon: Clock },
    { id: 'projects', label: 'Projekty', icon: FolderKanban },
    { id: 'archive', label: 'Archív', icon: Archive },
    { id: 'clients', label: 'Klienti', icon: UserPlus },
    { id: 'reports', label: 'Reporty', icon: BarChart3 },
    { id: 'invoices', label: 'Faktúry', icon: FileText },
    { id: 'notifications', label: 'Notifikácie', icon: Bell },
    { id: 'settings', label: 'Nastavenia', icon: Settings },
  ];

  // Filter items based on user plan
  const navItems = allNavItems.filter(item => hasAccessToFeature(globalPlan || user?.plan, item.id as Feature));

  // Add Admin panel for admin users
  if (user?.role === 'admin' || user?.role === 'super_admin' || user?.email === 'tomass.fabian@gmail.com' || user?.email === 'kimexadm@gmail.com') {
    navItems.push({ id: 'admin', label: 'Admin', icon: Shield });
  }

  const themeColor = user?.theme_color || '#d9e021'; // Default brand-500

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 font-sans overflow-hidden">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-all duration-300 fixed inset-y-0 left-0 z-50 lg:relative",
        isCollapsed ? "w-20" : "w-64",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className={cn("p-6 flex items-center", isCollapsed ? "justify-center" : "justify-between")}>
          <div className={cn("flex items-center gap-3 p-2 rounded-xl overflow-hidden", isCollapsed ? "p-0" : "")}>
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shrink-0 shadow-sm"
              style={{ backgroundColor: themeColor }}
            >
              {user?.company_name?.charAt(0) || 'P'}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                  {user?.company_name || 'Personal'}
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Workspace</p>
              </div>
            )}
          </div>
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors group relative",
                activePage === item.id 
                  ? "text-white shadow-sm" 
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50",
                isCollapsed ? "justify-center px-0" : ""
              )}
              style={activePage === item.id ? { backgroundColor: themeColor } : {}}
              title={isCollapsed ? item.label : undefined}
            >
              <item.icon className={cn("w-5 h-5 shrink-0", activePage === item.id ? "text-white" : "text-gray-400 group-hover:text-gray-600")} />
              {!isCollapsed && <span>{item.label}</span>}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
                  {item.label}
                </div>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <div className={cn("flex items-center gap-3 px-3 py-2 mb-2", isCollapsed ? "justify-center px-0" : "")}>
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-400 shrink-0">
              {user?.name?.charAt(0) || '?'}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.company_name || 'Personal'}</p>
              </div>
            )}
          </div>
          <button
            onClick={logout}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors",
              isCollapsed ? "justify-center px-0" : ""
            )}
            title={isCollapsed ? "Logout" : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden w-full">
        <header className="h-16 bg-brand border-b border-brand-600 flex items-center justify-between px-4 lg:px-8 shrink-0">
          <div className="flex items-center gap-2 lg:gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-black hover:bg-black/5 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-base lg:text-lg font-bold capitalize text-black truncate max-w-[120px] sm:max-w-none">{activePage}</h1>
            {activeTimer !== '00:00:00' && (
              <div className="flex items-center gap-2 px-2 lg:px-3 py-1 bg-black/10 rounded-full shrink-0">
                <Clock className="w-3.5 h-3.5 lg:w-4 h-4 text-black animate-pulse" />
                <span className="text-xs lg:text-sm font-mono font-bold text-black">{activeTimer}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 lg:gap-6">
             <button
               onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
               className="p-2 text-black hover:bg-black/5 rounded-lg transition-colors"
               title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
             >
               {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
             </button>
             <div className="hidden sm:block text-xs lg:text-sm text-black/70">
               Total today: <span className="font-bold text-black">{formatDuration(liveTotals.minutes)}</span>
             </div>
             <div className="text-xs lg:text-sm text-black/70">
               Earnings: <span className="font-bold text-black">€{liveTotals.earnings.toFixed(2)}</span>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          {children}
        </div>

        <footer className="h-auto lg:h-12 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex flex-col lg:flex-row items-center justify-between px-4 lg:px-8 py-4 lg:py-0 gap-4 lg:gap-0 shrink-0">
          <div className="flex items-center gap-3 justify-center lg:justify-start">
            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium uppercase tracking-widest">
              Copyright ©2026 renders s.r.o.
            </p>
            <img 
              src="/images/gdpr.svg" 
              alt="GDPR" 
              className="h-4 w-auto opacity-60 hover:opacity-100 transition-opacity"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-wrap justify-center items-center gap-4 lg:gap-6">
            <button 
              onClick={() => setActivePage('terms')}
              className="text-[10px] text-gray-400 font-bold uppercase tracking-widest hover:text-brand-600 transition-colors"
            >
              Zmluvné podmienky
            </button>
            <button 
              onClick={() => setActivePage('privacy')}
              className="text-[10px] text-gray-400 font-bold uppercase tracking-widest hover:text-brand-600 transition-colors"
            >
              Ochrana osobných údajov
            </button>
            <button 
              onClick={() => setActivePage('security')}
              className="text-[10px] text-gray-400 font-bold uppercase tracking-widest hover:text-brand-600 transition-colors"
            >
              Bezpečnosť a súkromie
            </button>
          </div>
        </footer>
      </main>

      {/* Notification Modal */}
      {showNotification && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <img src="/images/logo.svg" alt="Logo" className="w-10 h-10 animate-pulse" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Are you still working?</h3>
              <p className="text-gray-500 mb-8">Your timer has been running for an hour since the last check.</p>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowNotification(false)}
                  className="bg-brand-500 text-white font-bold py-3 rounded-xl hover:bg-brand-600 transition-all shadow-lg shadow-brand-100"
                >
                  Yes, I am
                </button>
                <button
                  onClick={handleStopTimer}
                  className="bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-all"
                >
                  No, stop it
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CookieConsent setActivePage={setActivePage} />

      {/* Consent Modal - Temporarily disabled
      {!isLoading && user && !user.terms_accepted && (
        <ConsentModal 
          onAccept={() => {}} 
          setActivePage={setActivePage} 
        />
      )}
      */}
    </div>
  );
}
