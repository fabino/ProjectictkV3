import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, Users, FileText, CreditCard, BarChart3, 
  Settings, Shield, Activity, Flag, LogOut, ChevronLeft, 
  ChevronRight, Search, Bell, Globe, User, Menu, X,
  AlertCircle, CheckCircle2, Clock, TrendingUp, Terminal
} from 'lucide-react';
import { useAuth } from '../../auth';
import { clsx } from 'clsx';

interface AdminLayoutProps {
  children: React.ReactNode;
  activeSubPage: string;
  setActiveSubPage: (page: string) => void;
}

export default function AdminLayout({ children, activeSubPage, setActiveSubPage }: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [environment, setEnvironment] = useState<'dev' | 'stage' | 'prod'>('prod');

  const navGroups = [
    {
      title: 'Prehľad',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'content_admin', 'viewer'] },
        { id: 'analytics', label: 'Analytika', icon: BarChart3, roles: ['super_admin', 'viewer'] },
      ]
    },
    {
      title: 'Správa',
      items: [
        { id: 'users', label: 'Užívatelia', icon: Users, roles: ['super_admin', 'content_admin'] },
        { id: 'content', label: 'Obsah', icon: FileText, roles: ['super_admin', 'content_admin'] },
        { id: 'billing', label: 'Fakturácia', icon: CreditCard, roles: ['super_admin'] },
      ]
    },
    {
      title: 'Systém',
      items: [
        { id: 'logs', label: 'Logy', icon: Terminal, roles: ['super_admin'] },
        { id: 'feature-flags', label: 'Feature flags', icon: Flag, roles: ['super_admin'] },
        { id: 'settings', label: 'Nastavenia', icon: Settings, roles: ['super_admin'] },
      ]
    }
  ];

  const canSee = (roles: string[]) => {
    if (user?.email === 'tomass.fabian@gmail.com') return true; // Super admin by email
    return roles.includes(user?.role || 'viewer');
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className={clsx(
        "bg-zinc-900 text-zinc-400 border-r border-zinc-800 flex flex-col transition-all duration-300 fixed inset-y-0 left-0 z-50 lg:relative",
        isCollapsed ? "w-20" : "w-64",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-zinc-800">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-lime-400" />
              <span className="font-black tracking-tighter text-white text-lg">CONTROL CENTER</span>
            </div>
          )}
          {isCollapsed && <Shield className="w-6 h-6 text-lime-400 mx-auto" />}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex text-zinc-500 hover:text-white transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {navGroups.map((group, idx) => {
            const visibleItems = group.items.filter(item => canSee(item.roles));
            if (visibleItems.length === 0) return null;

            return (
              <div key={idx} className="space-y-1">
                {!isCollapsed && (
                  <h3 className="px-3 text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2">
                    {group.title}
                  </h3>
                )}
                {visibleItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSubPage(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={clsx(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all group relative",
                      activeSubPage === item.id 
                        ? "bg-lime-400 text-zinc-950 shadow-lg shadow-lime-400/10" 
                        : "hover:bg-zinc-800 hover:text-white"
                    )}
                  >
                    <item.icon className={clsx("w-5 h-5 shrink-0", activeSubPage === item.id ? "text-zinc-950" : "text-zinc-500 group-hover:text-white")} />
                    {!isCollapsed && <span>{item.label}</span>}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-zinc-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity border border-zinc-700">
                        {item.label}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-zinc-800 space-y-2">
          <button
            onClick={logout}
            className={clsx(
              "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-red-400 hover:bg-red-400/10 transition-colors",
              isCollapsed ? "justify-center" : ""
            )}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span>Odhlásiť sa</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-6 shrink-0 z-30">
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-zinc-400 hover:bg-zinc-800 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 bg-zinc-800 px-3 py-2 rounded-xl w-64 border border-transparent focus-within:border-lime-400 focus-within:bg-zinc-900 transition-all">
              <Search className="w-4 h-4 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Hľadať v systéme..." 
                className="bg-transparent text-sm text-white focus:outline-none w-full placeholder-zinc-500"
              />
            </div>

            {/* Environment Switcher */}
            <div className="flex items-center gap-1 bg-zinc-800 p-1 rounded-xl border border-zinc-700">
              {(['dev', 'stage', 'prod'] as const).map(env => (
                <button
                  key={env}
                  onClick={() => setEnvironment(env)}
                  className={clsx(
                    "px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all",
                    environment === env 
                      ? env === 'prod' ? "bg-emerald-500 text-white" : env === 'stage' ? "bg-amber-500 text-white" : "bg-blue-500 text-white"
                      : "text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {env}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-zinc-400 hover:bg-zinc-800 rounded-xl relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-zinc-900" />
            </button>
            <div className="h-8 w-px bg-zinc-800" />
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white leading-none">{user?.name}</p>
                <p className="text-[10px] font-bold text-lime-400 uppercase tracking-wider mt-1">
                  {user?.role || 'Viewer'}
                </p>
              </div>
              <div className="w-10 h-10 bg-zinc-800 rounded-xl border border-zinc-700 flex items-center justify-center text-lime-400 font-bold">
                {user?.name?.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-zinc-950">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSubPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="h-10 bg-zinc-900 border-t border-zinc-800 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            <span>v1.2.4-stable</span>
            <span className="h-3 w-px bg-zinc-800" />
            <span>Build: 20260319.1</span>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            <a href="#" className="hover:text-lime-400 transition-colors">Dokumentácia</a>
            <a href="#" className="hover:text-lime-400 transition-colors">Support</a>
          </div>
        </footer>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
