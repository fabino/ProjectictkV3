import React, { useState } from 'react';
import { 
  Users as UsersIcon, Search, Filter, MoreVertical, 
  UserPlus, Shield, Mail, Phone, Calendar, 
  CheckCircle2, XCircle, AlertCircle, Trash2, Ban, Unlock,
  Clock, UserCheck, ShieldCheck, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../api';
import { User, UserRole, UserStatus, AuditLog } from '../../../types';
import { format } from 'date-fns';
import { sk } from 'date-fns/locale';

export default function Users() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('list');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: api.getUsers,
  });

  const { data: auditLogs = [], isLoading: isLoadingLogs } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: api.getAuditLogs,
    enabled: activeTab === 'audit'
  });

  const updateMutation = useMutation({
    mutationFn: ({ uid, data }: { uid: string, data: Partial<User> }) => api.updateUser(uid, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setEditingUser(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    }
  });

  const tabs = [
    { id: 'list', label: 'Zoznam užívateľov' },
    { id: 'roles', label: 'Role a práva' },
    { id: 'audit', label: 'Audit log' },
  ];

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'super_admin': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'content_admin': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'viewer': return 'bg-zinc-800 text-zinc-400 border-zinc-700';
      default: return 'bg-lime-400/10 text-lime-400 border-lime-400/20';
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'active': return 'text-emerald-400';
      case 'inactive': return 'text-red-400';
      case 'pending': return 'text-amber-400';
      default: return 'text-zinc-500';
    }
  };

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUpdateRole = (uid: string, role: UserRole) => {
    updateMutation.mutate({ uid, data: { role } });
  };

  const handleUpdateStatus = (uid: string, status: UserStatus) => {
    updateMutation.mutate({ uid, data: { status } });
  };

  const handleToggleBan = (user: User) => {
    updateMutation.mutate({ uid: user.uid, data: { is_banned: !user.is_banned } });
  };

  const handleDeleteUser = (uid: string) => {
    if (window.confirm('Naozaj chcete vymazať tohto užívateľa? Táto akcia je nevratná.')) {
      deleteMutation.mutate(uid);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Správa užívateľov</h1>
          <p className="text-zinc-500 font-medium">Prehľad, úprava a správa prístupových práv.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-lime-400 text-zinc-950 rounded-xl font-black text-sm hover:bg-lime-500 transition-all shadow-lg shadow-lime-400/10 active:scale-95">
          <UserPlus className="w-4 h-4" />
          Nový užívateľ
        </button>
      </div>

      {/* Level 2 Navigation (Tabs) */}
      <div className="flex items-center gap-1 border-b border-zinc-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              "px-6 py-4 text-sm font-black transition-all relative uppercase tracking-widest",
              activeTab === tab.id ? "text-lime-400" : "text-zinc-500 hover:text-white"
            )}
          >
            {tab.label}
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-1 bg-lime-400 rounded-t-full"
              />
            )}
          </button>
        ))}
      </div>

      {activeTab === 'list' && (
        <>
          {/* Filters & Search */}
          <div className="flex flex-col md:flex-row gap-4 bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-sm">
            <div className="flex-1 flex items-center gap-3 bg-zinc-800 px-4 py-3 rounded-2xl border border-transparent focus-within:border-lime-400 focus-within:bg-zinc-900 transition-all">
              <Search className="w-4 h-4 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Hľadať podľa mena, emailu..." 
                className="bg-transparent text-sm text-white focus:outline-none w-full placeholder-zinc-500 font-medium"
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
                <option value="">Všetky role</option>
                <option value="super_admin">Super Admin</option>
                <option value="content_admin">Content Admin</option>
                <option value="user">User</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-800/50 border-b border-zinc-800">
                    <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Užívateľ</th>
                    <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Rola</th>
                    <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Posledná aktivita</th>
                    <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Akcie</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">Načítavam užívateľov...</td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">Nenašli sa žiadni užívatelia.</td>
                    </tr>
                  ) : filteredUsers.map((user) => (
                    <tr key={user.uid} className={clsx(
                      "hover:bg-zinc-800/30 transition-colors group",
                      user.is_banned && "opacity-50 grayscale"
                    )}>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center text-lime-400 font-black border border-zinc-700 shadow-inner overflow-hidden">
                            {user.logo_url ? (
                              <img src={user.logo_url} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                              user.name?.charAt(0)
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-black text-white">{user.name}</p>
                              {user.is_banned && (
                                <span className="px-1.5 py-0.5 bg-red-500/10 text-red-500 text-[8px] font-black rounded uppercase tracking-tighter border border-red-500/20">
                                  BANNED
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-zinc-500 font-bold">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={clsx(
                          "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border",
                          getRoleBadge(user.role)
                        )}>
                          {(user.role || 'user').replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2.5">
                          <div className={clsx("w-2 h-2 rounded-full shadow-sm", 
                            user.status === 'active' ? 'bg-emerald-500 shadow-emerald-500/20' : 
                            user.status === 'inactive' ? 'bg-red-500 shadow-red-500/20' : 'bg-amber-500 shadow-amber-500/20'
                          )} />
                          <span className={clsx("text-xs font-black uppercase tracking-wider", getStatusBadge(user.status))}>
                            {user.status === 'active' ? 'Aktívny' : 
                             user.status === 'inactive' ? 'Neaktívny' : 'Čakajúci'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-xs font-black text-zinc-500">
                          {user.last_login ? format(new Date(user.last_login), 'd. MMMM HH:mm', { locale: sk }) : 'Nikdy'}
                        </p>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => setEditingUser(user)}
                            className="p-2.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-xl transition-all active:scale-90"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { 
              role: 'Super Admin', 
              icon: ShieldCheck, 
              color: 'text-purple-400',
              desc: 'Úplný prístup ku všetkým funkciám, správe užívateľov a systémovým nastaveniam.',
              perms: ['Správa užívateľov', 'Systémové nastavenia', 'Všetky moduly', 'Audit logy']
            },
            { 
              role: 'Content Admin', 
              icon: UserCheck, 
              color: 'text-blue-400',
              desc: 'Prístup k správe obsahu, projektov a klientov. Nemôže spravovať iných adminov.',
              perms: ['Správa projektov', 'Správa klientov', 'Fakturácia', 'Reporty']
            },
            { 
              role: 'User', 
              icon: UsersIcon, 
              color: 'text-lime-400',
              desc: 'Štandardný užívateľ s prístupom k vlastným projektom a meraniu času.',
              perms: ['Meranie času', 'Vlastné projekty', 'Osobný dashboard']
            },
            { 
              role: 'Viewer', 
              icon: Eye, 
              color: 'text-zinc-400',
              desc: 'Iba na čítanie. Môže prezerať reporty a projekty bez možnosti úprav.',
              perms: ['Prezeranie reportov', 'Prezeranie projektov']
            }
          ].map((item) => (
            <div key={item.role} className="bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-800 shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <div className={clsx("p-4 bg-zinc-800 rounded-2xl shadow-inner", item.color)}>
                  <item.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">{item.role}</h3>
                  <p className="text-xs text-zinc-500 font-bold">Systémová rola</p>
                </div>
              </div>
              <p className="text-zinc-400 text-sm font-medium mb-8 leading-relaxed">
                {item.desc}
              </p>
              <div className="space-y-3">
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">Povolené oprávnenia</p>
                {item.perms.map(p => (
                  <div key={p} className="flex items-center gap-3 text-xs font-black text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-lime-400" />
                    {p}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-800/50 border-b border-zinc-800">
                  <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Užívateľ</th>
                  <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Akcia</th>
                  <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Detaily</th>
                  <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Čas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {isLoadingLogs ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">Načítavam logy...</td>
                  </tr>
                ) : auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">Žiadne záznamy v audit logu.</td>
                  </tr>
                ) : auditLogs.map((log: AuditLog) => (
                  <tr key={log.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-5">
                      <p className="text-sm font-black text-white">{log.user_email}</p>
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">ID: {log.user_id}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className={clsx(
                        "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border",
                        log.action === 'login' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        log.action === 'logout' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      )}>
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs text-zinc-400 font-medium max-w-xs truncate">{log.details || '-'}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs font-black text-zinc-500">
                        {format(new Date(log.timestamp), 'd. MMMM HH:mm:ss', { locale: sk })}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingUser(null)}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-zinc-900 rounded-[2.5rem] border border-zinc-800 shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-zinc-800">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center text-lime-400 text-xl font-black border border-zinc-700 shadow-inner">
                    {editingUser.name?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight">{editingUser.name}</h3>
                    <p className="text-zinc-500 font-bold">{editingUser.email}</p>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-8">
                {/* Role Selection */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Rola užívateľa</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['super_admin', 'content_admin', 'user', 'viewer'] as UserRole[]).map((role) => (
                      <button
                        key={role}
                        onClick={() => handleUpdateRole(editingUser.uid, role)}
                        className={clsx(
                          "px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider border transition-all active:scale-95",
                          editingUser.role === role 
                            ? "bg-lime-400 text-zinc-950 border-lime-400 shadow-lg shadow-lime-400/20" 
                            : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-600"
                        )}
                      >
                        {role.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status Selection */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Status účtu</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['active', 'inactive', 'pending'] as UserStatus[]).map((status) => (
                      <button
                        key={status}
                        onClick={() => handleUpdateStatus(editingUser.uid, status)}
                        className={clsx(
                          "px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider border transition-all active:scale-95",
                          editingUser.status === status 
                            ? "bg-zinc-100 text-zinc-950 border-white shadow-lg shadow-white/10" 
                            : "bg-zinc-800 text-zinc-500 border-zinc-700 hover:border-zinc-600"
                        )}
                      >
                        {status === 'active' ? 'Aktívny' : status === 'inactive' ? 'Neaktívny' : 'Čakajúci'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dangerous Actions */}
                <div className="space-y-4 pt-4 border-t border-zinc-800">
                  <label className="text-[10px] font-black text-red-500 uppercase tracking-widest">Nebezpečné akcie</label>
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => handleToggleBan(editingUser)}
                      className={clsx(
                        "flex items-center justify-center gap-3 w-full px-6 py-4 rounded-2xl text-sm font-black uppercase tracking-widest transition-all active:scale-95 border",
                        editingUser.is_banned
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20"
                          : "bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20"
                      )}
                    >
                      {editingUser.is_banned ? (
                        <><Unlock className="w-4 h-4" /> Zrušiť BAN</>
                      ) : (
                        <><Ban className="w-4 h-4" /> Udeliť BAN</>
                      )}
                    </button>
                    <button 
                      onClick={() => {
                        handleDeleteUser(editingUser.uid);
                        setEditingUser(null);
                      }}
                      className="flex items-center justify-center gap-3 w-full px-6 py-4 bg-zinc-800 text-zinc-500 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all active:scale-95 border border-zinc-700 hover:border-red-500"
                    >
                      <Trash2 className="w-4 h-4" /> Vymazať užívateľa
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-zinc-800/50 flex justify-end">
                <button 
                  onClick={() => setEditingUser(null)}
                  className="px-8 py-4 bg-zinc-800 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-zinc-700 transition-all active:scale-95 border border-zinc-700"
                >
                  Zatvoriť
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
