import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Filter, MoreVertical, Trash2, Edit2, UserPlus, Play, Square, Archive as ArchiveIcon, CheckCircle, Calendar, RotateCcw, ArrowLeft } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth';
import { useTeamStore } from '../store/teamStore';
import { api } from '../api';
import { Project, Client, TimeEntry } from '../types';
import { format, differenceInDays, isPast, isToday, parseISO } from 'date-fns';
import { clsx } from 'clsx';
import { AlertTriangle, Clock as ClockIcon } from 'lucide-react';

const RANDOM_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', 
  '#06b6d4', '#f97316', '#14b8a6', '#6366f1', '#a855f7', '#d946ef'
];

const PHASES = ['Nápad', 'Návrh', 'Hrubá verzia', 'Korekcie', 'Finalizácia', 'Výstup'];

const parsePhaseFromDescription = (description: string | undefined): { phase: string | null, text: string } => {
  if (!description) return { phase: null, text: '' };
  
  const match = description.match(/^\[(.*?)\]\s*(.*)$/);
  if (match && PHASES.includes(match[1])) {
    return { phase: match[1], text: match[2] };
  }
  return { phase: null, text: description };
};

import { useDialog } from '../components/DialogProvider';

function ProjectDetail({ 
  project, 
  client, 
  entries, 
  onBack 
}: { 
  project: Project, 
  client?: Client, 
  entries: TimeEntry[], 
  onBack: () => void 
}) {
  const projectEntries = entries.filter(e => e.project_id === project.id && e.end_time);
  
  // Sort from newest to oldest
  projectEntries.sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());

  const totalSeconds = projectEntries.reduce((acc, entry) => {
    const start = new Date(entry.start_time).getTime();
    const end = new Date(entry.end_time!).getTime();
    return acc + Math.floor((end - start) / 1000);
  }, 0);

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Späť na projekty
      </button>

      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          <p className="text-gray-500 font-medium mt-1">{client?.name || 'Neznámy klient'}</p>
        </div>
        <div className="bg-brand-50 border border-brand-100 px-6 py-4 rounded-xl flex flex-col items-center min-w-[160px]">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">Odpracovaný čas</span>
          <span className="text-3xl font-black text-brand-700 font-mono">{formatDuration(totalSeconds)}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Dátum</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Fáza</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Predmet práce</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Interval</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Trvanie</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {projectEntries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500 font-medium">
                    Zatiaľ žiadne dokončené záznamy pre tento projekt.
                  </td>
                </tr>
              ) : (
                projectEntries.map(entry => {
                  const start = new Date(entry.start_time);
                  const end = new Date(entry.end_time!);
                  const durationSecs = Math.floor((end.getTime() - start.getTime()) / 1000);
                  const { phase, text } = parsePhaseFromDescription(entry.description);
                  return (
                    <tr key={entry.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                        {format(start, 'dd.MM.yyyy')}
                      </td>
                      <td className="p-4 text-sm text-gray-700 whitespace-nowrap">
                        {phase ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-brand-50 text-brand-700">
                            {phase}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="p-4 text-sm text-gray-700">
                        {text || <span className="text-gray-400 italic">Bez popisu</span>}
                      </td>
                      <td className="p-4 text-sm text-gray-600 whitespace-nowrap font-mono">
                        {format(start, 'HH:mm')} - {format(end, 'HH:mm')}
                      </td>
                      <td className="p-4 text-sm font-bold text-gray-900 whitespace-nowrap text-right font-mono">
                        {formatDuration(durationSecs)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const { user } = useAuth();
  const { showAlert } = useDialog();
  const queryClient = useQueryClient();
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProjectId, setDeletingProjectId] = useState<string | number | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | number | null>(null);
  const [newProject, setNewProject] = useState({ 
    name: '', 
    client_id: 0 as string | number, 
    billing_type: 'hourly' as 'hourly' | 'fixed',
    hourly_rate: 50, 
    fixed_price: 0,
    start_date: '', 
    end_date: '', 
    deadline: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    status: 'active'
  });

  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', ico: '', dic: '', address: '' });
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [clientIdFilter, setClientIdFilter] = useState<string | number | 'all'>('all');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const calculateStatus = (endDate: string) => {
    if (!endDate) return 'active';
    const today = format(new Date(), 'yyyy-MM-dd');
    return today > endDate ? 'finished' : 'active';
  };

  const { data: projects = [] } = useQuery<Project[]>({ 
    queryKey: ['projects'], 
    queryFn: () => api.getProjects() 
  });
  const { data: clients = [] } = useQuery<Client[]>({ queryKey: ['clients'], queryFn: api.getClients });
  const { data: entries = [] } = useQuery<TimeEntry[]>({ 
    queryKey: ['entries'], 
    queryFn: () => api.getEntries() 
  });

  const filteredProjects = projects.filter(p => {
    const isStatusMatch = p.status === 'active' || p.status === 'finished' || p.status === 'invoiced';
    if (!isStatusMatch) return false;

    if (clientIdFilter !== 'all' && p.client_id !== clientIdFilter) return false;
    if (dateFilter.start && p.start_date && p.start_date < dateFilter.start) return false;
    if (dateFilter.end && p.end_date && p.end_date > dateFilter.end) return false;

    return true;
  });

  const ongoingProjects = filteredProjects.filter(p => p.status === 'active');
  const completedProjects = filteredProjects.filter(p => p.status === 'finished');
  const invoicedProjects = filteredProjects.filter(p => p.status === 'invoiced');

  const activeEntry = entries.find(e => !e.end_time);



  useEffect(() => {
    if (activeEntry) {
      const startTime = new Date(activeEntry.start_time).getTime();
      const tick = () => {
        const now = Date.now();
        const diff = Math.floor((now - startTime) / 1000);
        setElapsedSeconds(Math.max(0, diff));
      };

      tick();
      const interval = setInterval(tick, 1000);
      return () => clearInterval(interval);
    } else {
      setElapsedSeconds(0);
    }
  }, [activeEntry?.id, activeEntry?.start_time]);

  const startMutation = useMutation({
    mutationFn: api.createEntry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['entries'] }),
  });

  const stopMutation = useMutation({
    mutationFn: ({ id, endTime }: { id: string | number, endTime: string }) => api.updateEntry(id, { end_time: endTime }),
    onMutate: () => {
      // Optimistically stop the timer
      setElapsedSeconds(0);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['entries'] }),
  });

  const handleStart = (projectId: string | number) => {
    if (activeEntry) {
      showAlert('Časovač už beží. Prosím, najskôr ho zastavte.', 'Časovač beží');
      return;
    }
    startMutation.mutate({
      project_id: projectId.toString(),
      description: 'Spustené zo stránky Projektov',
      start_time: new Date().toISOString(),
      billable: true,
    });
  };

  const handleStop = () => {
    if (activeEntry) {
      stopMutation.mutate({ id: activeEntry.id, endTime: new Date().toISOString() });
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const createProjectMutation = useMutation({
    mutationFn: api.createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsNewProjectModalOpen(false);
      setNewProject({ 
        name: '', 
        client_id: 0, 
        billing_type: 'hourly',
        hourly_rate: 50, 
        fixed_price: 0,
        start_date: '', 
        end_date: '', 
        deadline: '',
        priority: 'medium',
        status: 'active'
      });
    },
    onError: (error: any) => {
      showAlert(error.message || 'Nepodarilo sa vytvoriť projekt.', 'Chyba');
    }
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }: { id: string | number, data: Partial<Project> }) => api.updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setEditingProject(null);
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: api.deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const createClientMutation = useMutation({
    mutationFn: api.createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setIsNewClientModalOpen(false);
      setNewClient({ name: '', email: '', phone: '', ico: '', dic: '', address: '' });
    },
  });

  const handleCreateProject = () => {
    if (!newProject.name.trim()) {
      showAlert('Prosím, zadajte názov projektu.', 'Chýbajúce údaje');
      return;
    }
    if (!newProject.client_id || newProject.client_id === 0 || newProject.client_id === '0') {
      showAlert('Prosím, vyberte klienta.', 'Chýbajúce údaje');
      return;
    }

    const randomColor = RANDOM_COLORS[Math.floor(Math.random() * RANDOM_COLORS.length)];
    createProjectMutation.mutate({ 
      ...newProject, 
      color: randomColor
    });
  };

  const renderProjectCard = (project: Project) => {
    const projectTotal = entries
      .filter(e => e.project_id === project.id && e.end_time)
      .reduce((acc, e) => acc + (e.amount_eur || 0), 0);

    const daysRemaining = project.deadline ? differenceInDays(parseISO(project.deadline), new Date()) : null;
    const isOverdue = project.deadline ? isPast(parseISO(project.deadline)) && !isToday(parseISO(project.deadline)) : false;
    const isUrgent = daysRemaining !== null && daysRemaining <= 3 && !isOverdue;

    return (
      <div 
        key={project.id} 
        onClick={() => setSelectedProjectId(project.id)}
        className={clsx(
          "rounded-2xl border shadow-sm p-4 sm:p-6 hover:shadow-md transition-all group relative cursor-pointer",
          isOverdue ? "bg-red-50 border-red-200 ring-1 ring-red-200" :
          isUrgent ? "bg-amber-50 border-amber-200 ring-1 ring-amber-200" :
          project.status === 'active' ? "bg-brand-50/20 border-brand-100" : 
          project.status === 'finished' ? "bg-emerald-50/50 border-emerald-100" :
          "bg-purple-50/50 border-purple-100"
        )}
      >
        <div className="flex items-center gap-4 mb-4">
          {/* Tracking button on the left */}
          {activeEntry?.project_id === project.id ? (
            <div className="flex flex-col items-center gap-1">
              <button 
                onClick={(e) => { e.stopPropagation(); handleStop(); }}
                className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white shadow-sm hover:bg-red-600 transition-all active:scale-95"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
              <span className="text-[10px] font-mono font-bold text-red-500 animate-pulse">{formatTime(elapsedSeconds)}</span>
            </div>
          ) : (
            <button 
              onClick={(e) => { e.stopPropagation(); handleStart(project.id); }}
              className={clsx(
                "w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm transition-all active:scale-95",
                project.status === 'active' ? "bg-brand-500 hover:bg-brand-600" : 
                project.status === 'finished' ? "bg-emerald-500 hover:bg-emerald-600" : 
                "bg-purple-500 hover:bg-purple-600"
              )}
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </button>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: project.color }} />
              <h3 className="text-lg font-bold text-gray-900 truncate">{project.name}</h3>
              {project.priority === 'high' && (
                <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-black uppercase">High</span>
              )}
            </div>
            <p className="text-xs text-gray-500 truncate">{project.client_name}</p>
          </div>
        </div>
        
        <div className="space-y-3">
          {project.deadline && (
            <div className={clsx(
              "flex items-center justify-between p-2 rounded-xl text-xs font-bold",
              isOverdue ? "bg-red-100 text-red-700" : 
              isUrgent ? "bg-amber-100 text-amber-700" : 
              "bg-gray-100 text-gray-600"
            )}>
              <div className="flex items-center gap-1.5">
                <ClockIcon className="w-3.5 h-3.5" />
                <span>Deadline: {format(parseISO(project.deadline), 'dd.MM.yyyy')}</span>
              </div>
              <span>
                {isOverdue ? 'OMEŠKANÉ' : 
                 daysRemaining === 0 ? 'DNES' : 
                 daysRemaining === 1 ? 'ZA 1 DEŇ' :
                 `ZA ${daysRemaining} DNÍ`}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Celková suma</span>
            <span className="font-black text-gray-900">€{projectTotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Billing</span>
            <span className={clsx("font-medium", project.status === 'active' ? "text-brand-600" : project.status === 'finished' ? "text-emerald-600" : "text-purple-600")}>
              {project.billing_type === 'fixed' ? `Fixed: €${project.fixed_price}` : `€${project.hourly_rate}/h`}
            </span>
          </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Status</span>
          <div className="flex items-center gap-1.5">
            <span className={clsx(
              "px-2 py-0.5 rounded-full text-xs font-semibold",
              project.status === 'active' ? "bg-brand-50 text-brand-600" : 
              project.status === 'finished' ? "bg-emerald-50 text-emerald-600" : 
              "bg-purple-50 text-purple-600"
            )}>
              {project.status === 'active' ? 'Active' : project.status === 'finished' ? 'Finished' : 'Invoiced'}
            </span>
            {project.status === 'finished' && (
              <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>OK</span>
              </div>
            )}
            {project.status === 'invoiced' && (
              <div className="flex items-center gap-1 text-purple-600 font-bold text-xs">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>FAKTÚRA</span>
              </div>
            )}
          </div>
        </div>
        {(project.start_date || project.end_date) && (
          <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-50">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{project.start_date ? format(new Date(project.start_date), 'dd.MM.yyyy') : '-'}</span>
            </div>
            <span>→</span>
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{project.end_date ? format(new Date(project.end_date), 'dd.MM.yyyy') : '-'}</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
        <span>Created {format(new Date(project.created_at), 'MMM d, yyyy')}</span>
        <div className="flex items-center gap-3">
          {project.status === 'active' ? (
            <button 
              onClick={(e) => { e.stopPropagation(); updateProjectMutation.mutate({ id: project.id, data: { status: 'finished' } }); }}
              className="hover:text-emerald-600 transition-colors flex items-center gap-1"
              title="Dokončiť projekt"
            >
              <CheckCircle className="w-3 h-3" />
              Dokončiť
            </button>
          ) : (
            <button 
              onClick={(e) => { e.stopPropagation(); updateProjectMutation.mutate({ id: project.id, data: { status: 'active' } }); }}
              className="hover:text-brand-600 transition-colors flex items-center gap-1"
              title="Obnoviť projekt"
            >
              <RotateCcw className="w-3 h-3" />
              Obnoviť
            </button>
          )}
          <button 
            onClick={(e) => { e.stopPropagation(); setEditingProject(project); }}
            className="hover:text-brand-600 transition-colors flex items-center gap-1"
          >
            <Edit2 className="w-3 h-3" />
            Edit
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setDeletingProjectId(project.id); }}
            className="hover:text-red-500 transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

  if (selectedProjectId) {
    const project = projects.find(p => p.id === selectedProjectId);
    if (project) {
      const client = clients.find(c => c.id === project.client_id);
      return (
        <ProjectDetail 
          project={project} 
          client={client} 
          entries={entries} 
          onBack={() => setSelectedProjectId(null)} 
        />
      );
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-8">
      {/* Full-width menu for filters and buttons */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4 w-full">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 flex-1 sm:flex-none min-w-[180px]">
            <Filter className="w-4 h-4 text-gray-400 shrink-0" />
            <select 
              className="text-sm focus:outline-none bg-transparent w-full font-medium text-gray-700"
              value={clientIdFilter}
              onChange={(e) => setClientIdFilter(e.target.value === 'all' ? 'all' : e.target.value)}
            >
              <option value="all">Všetci klienti</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 flex-1 sm:flex-none overflow-hidden min-w-[280px]">
            <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
            <input 
              type="date" 
              className="text-sm focus:outline-none bg-transparent w-full min-w-0 font-medium text-gray-700" 
              value={dateFilter.start}
              onChange={(e) => setDateFilter({ ...dateFilter, start: e.target.value })}
            />
            <span className="text-gray-400 text-xs font-bold px-1">DO</span>
            <input 
              type="date" 
              className="text-sm focus:outline-none bg-transparent w-full min-w-0 font-medium text-gray-700" 
              value={dateFilter.end}
              onChange={(e) => setDateFilter({ ...dateFilter, end: e.target.value })}
            />
            {(dateFilter.start || dateFilter.end) && (
              <button 
                onClick={() => setDateFilter({ start: '', end: '' })}
                className="ml-2 text-xs font-bold text-brand-600 hover:text-brand-700 shrink-0"
              >
                Zmazať
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <button 
            onClick={() => setIsNewProjectModalOpen(true)}
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition-all shadow-md shadow-brand-200 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Nový projekt
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 px-1">Rozpracované projekty</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {ongoingProjects.map(renderProjectCard)}
          {ongoingProjects.length === 0 && (
            <div className="col-span-full py-8 text-center text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              Žiadne rozpracované projekty.
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4 mt-12">
        <h2 className="text-xl font-bold text-gray-900 px-1">Dokončené projekty</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {completedProjects.map(renderProjectCard)}
          {completedProjects.length === 0 && (
            <div className="col-span-full py-8 text-center text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              Zatiaľ žiadne dokončené projekty.
            </div>
          )}
        </div>
      </div>

      {invoicedProjects.length > 0 && (
        <div className="space-y-4 mt-12">
          <h2 className="text-xl font-bold text-gray-900 px-1">Vyfakturované projekty</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {invoicedProjects.map(renderProjectCard)}
          </div>
        </div>
      )}

      {/* New Project Modal */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 overflow-y-auto max-h-[90vh] border border-gray-100 animate-in zoom-in-95 duration-300">
            <h2 className="text-2xl font-black text-gray-900 mb-8 tracking-tight uppercase">Nový projekt</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Project Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Client</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={newProject.client_id}
                  onChange={(e) => setNewProject({ ...newProject, client_id: e.target.value })}
                >
                  <option value={0}>Vyberte klienta</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Billing Type</label>
                <div className="flex p-1 bg-gray-100 rounded-xl">
                  <button
                    onClick={() => setNewProject({ ...newProject, billing_type: 'hourly' })}
                    className={clsx(
                      "flex-1 py-2 text-xs font-bold rounded-lg transition-all",
                      newProject.billing_type === 'hourly' ? "bg-white text-brand-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    )}
                  >
                    Hourly Rate
                  </button>
                  <button
                    onClick={() => setNewProject({ ...newProject, billing_type: 'fixed' })}
                    className={clsx(
                      "flex-1 py-2 text-xs font-bold rounded-lg transition-all",
                      newProject.billing_type === 'fixed' ? "bg-white text-brand-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    )}
                  >
                    Fixed Price
                  </button>
                </div>
              </div>

              {newProject.billing_type === 'hourly' ? (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Hourly Rate (€)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newProject.hourly_rate}
                    onChange={(e) => setNewProject({ ...newProject, hourly_rate: Number(e.target.value) })}
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Fixed Price (€)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newProject.fixed_price}
                    onChange={(e) => setNewProject({ ...newProject, fixed_price: Number(e.target.value) })}
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newProject.start_date}
                    onChange={(e) => setNewProject({ ...newProject, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newProject.end_date}
                    onChange={(e) => {
                      const newEndDate = e.target.value;
                      setNewProject({ 
                        ...newProject, 
                        end_date: newEndDate,
                        status: calculateStatus(newEndDate)
                      });
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Deadline</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newProject.deadline}
                    onChange={(e) => setNewProject({ ...newProject, deadline: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Priorita</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newProject.priority}
                    onChange={(e) => setNewProject({ ...newProject, priority: e.target.value as any })}
                  >
                    <option value="low">Nízka</option>
                    <option value="medium">Stredná</option>
                    <option value="high">Vysoká</option>
                  </select>
                </div>
              </div>
              {newProject.end_date && (
                <div className={clsx(
                  "flex items-center gap-2 mt-2 p-2 rounded-lg border",
                  newProject.status === 'active' ? "bg-brand-50 border-brand-100 text-brand-700" : 
                  newProject.status === 'finished' ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
                  "bg-purple-50 border-purple-100 text-purple-700"
                )}>
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Status: {newProject.status === 'active' ? 'ACTIVE' : newProject.status === 'finished' ? 'FINISHED' : 'INVOICED'}
                  </span>
                  <span className="text-sm">
                    {newProject.status === 'active' ? '🟢' : newProject.status === 'finished' ? '✅' : '🧾'}
                  </span>
                </div>
              )}
            </div>
            <div className="mt-10 flex gap-4">
              <button 
                onClick={() => setIsNewProjectModalOpen(false)}
                className="flex-1 px-6 py-4 text-sm font-black text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all active:scale-95"
              >
                Zrušiť
              </button>
              <button 
                onClick={handleCreateProject}
                className="flex-1 px-6 py-4 text-sm font-black text-brand-dark bg-brand-600 hover:bg-brand-700 rounded-2xl transition-all active:scale-95 shadow-xl shadow-brand-500/20"
              >
                Vytvoriť projekt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 overflow-y-auto max-h-[90vh] border border-gray-100 animate-in zoom-in-95 duration-300">
            <h2 className="text-2xl font-black text-gray-900 mb-8 tracking-tight uppercase">Upraviť projekt</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Project Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={editingProject.name}
                  onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Client</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={editingProject.client_id}
                  onChange={(e) => setEditingProject({ ...editingProject, client_id: e.target.value })}
                >
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Billing Type</label>
                <div className="flex p-1 bg-gray-100 rounded-xl">
                  <button
                    onClick={() => setEditingProject({ ...editingProject, billing_type: 'hourly' })}
                    className={clsx(
                      "flex-1 py-2 text-xs font-bold rounded-lg transition-all",
                      editingProject.billing_type === 'hourly' ? "bg-white text-brand-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    )}
                  >
                    Hourly Rate
                  </button>
                  <button
                    onClick={() => setEditingProject({ ...editingProject, billing_type: 'fixed' })}
                    className={clsx(
                      "flex-1 py-2 text-xs font-bold rounded-lg transition-all",
                      editingProject.billing_type === 'fixed' ? "bg-white text-brand-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    )}
                  >
                    Fixed Price
                  </button>
                </div>
              </div>

              {editingProject.billing_type === 'hourly' ? (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Hourly Rate (€)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingProject.hourly_rate}
                    onChange={(e) => setEditingProject({ ...editingProject, hourly_rate: Number(e.target.value) })}
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Fixed Price (€)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingProject.fixed_price}
                    onChange={(e) => setEditingProject({ ...editingProject, fixed_price: Number(e.target.value) })}
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingProject.start_date || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingProject.end_date || ''}
                    onChange={(e) => {
                      const newEndDate = e.target.value;
                      setEditingProject({ 
                        ...editingProject, 
                        end_date: newEndDate,
                        status: calculateStatus(newEndDate) as any
                      });
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Deadline</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingProject.deadline || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, deadline: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Priorita</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingProject.priority || 'medium'}
                    onChange={(e) => setEditingProject({ ...editingProject, priority: e.target.value as any })}
                  >
                    <option value="low">Nízka</option>
                    <option value="medium">Stredná</option>
                    <option value="high">Vysoká</option>
                  </select>
                </div>
              </div>
              {editingProject.end_date && (
                <div className={clsx(
                  "flex items-center gap-2 mt-2 p-2 rounded-lg border",
                  editingProject.status === 'active' ? "bg-brand-50 border-brand-100 text-brand-700" : 
                  editingProject.status === 'finished' ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
                  "bg-purple-50 border-purple-100 text-purple-700"
                )}>
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Status: {editingProject.status === 'active' ? 'AKTIVNY' : editingProject.status === 'finished' ? 'DOKONČENÝ' : 'VYFAKTUROVANÝ'}
                  </span>
                </div>
              )}
            </div>
            <div className="mt-10 flex gap-4">
              <button 
                onClick={() => setEditingProject(null)}
                className="flex-1 px-6 py-4 text-sm font-black text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all active:scale-95"
              >
                Zrušiť
              </button>
              <button 
                onClick={() => {
                  if (!editingProject.name.trim()) {
                    showAlert('Prosím, zadajte názov projektu.', 'Chýbajúce údaje');
                    return;
                  }
                  updateProjectMutation.mutate({ 
                    id: editingProject.id, 
                    data: { 
                      name: editingProject.name, 
                      client_id: editingProject.client_id, 
                      billing_type: editingProject.billing_type,
                      hourly_rate: editingProject.hourly_rate,
                      fixed_price: editingProject.fixed_price,
                      start_date: editingProject.start_date,
                      end_date: editingProject.end_date,
                      status: editingProject.status
                    } 
                  });
                }}
                className="flex-1 px-6 py-4 text-sm font-black text-brand-dark bg-brand-600 hover:bg-brand-700 rounded-2xl transition-all active:scale-95 shadow-xl shadow-brand-500/20"
              >
                Uložiť zmeny
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProjectId && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-300">
            <div className="p-10 flex flex-col items-center text-center gap-6">
              <div className="shrink-0 p-5 rounded-3xl bg-red-50">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Odstrániť projekt?</h2>
                <p className="text-sm text-gray-500 leading-relaxed font-medium px-2">
                  Naozaj chcete odstrániť tento projekt a všetky jeho časové záznamy? Túto akciu nie je možné vrátiť späť. Prípadne ho môžete presunúť do archívu.
                </p>
              </div>
            </div>
            
            <div className="p-8 pt-0 flex flex-col gap-3">
              <button 
                onClick={() => {
                  deleteProjectMutation.mutate(deletingProjectId);
                  setDeletingProjectId(null);
                }}
                className="w-full px-6 py-4 text-sm font-black text-white bg-red-600 hover:bg-red-700 rounded-2xl transition-all active:scale-95 shadow-xl shadow-red-500/20 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Odstrániť projekt
              </button>
              <button 
                onClick={() => {
                  updateProjectMutation.mutate({ id: deletingProjectId, data: { status: 'archived' } });
                  setDeletingProjectId(null);
                }}
                className="w-full px-6 py-4 text-sm font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <ArchiveIcon className="w-4 h-4" />
                Presunúť do archívu
              </button>
              <button 
                onClick={() => setDeletingProjectId(null)}
                className="w-full px-6 py-4 text-sm font-bold text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all active:scale-95"
              >
                Zrušiť
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Client Modal */}
      {isNewClientModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 overflow-y-auto max-h-[90vh] border border-gray-100 animate-in zoom-in-95 duration-300">
            <h2 className="text-2xl font-black text-gray-900 mb-8 tracking-tight uppercase">Nový klient</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Client Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                  <input 
                    type="email" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                  <input 
                    type="tel" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">ICO</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newClient.ico}
                    onChange={(e) => setNewClient({ ...newClient, ico: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">DIC</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={newClient.dic}
                    onChange={(e) => setNewClient({ ...newClient, dic: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                <textarea 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  rows={2}
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-10 flex gap-4">
              <button 
                onClick={() => setIsNewClientModalOpen(false)}
                className="flex-1 px-6 py-4 text-sm font-black text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all active:scale-95"
              >
                Zrušiť
              </button>
              <button 
                onClick={() => createClientMutation.mutate(newClient)}
                className="flex-1 px-6 py-4 text-sm font-black text-brand-dark bg-brand-600 hover:bg-brand-700 rounded-2xl transition-all active:scale-95 shadow-xl shadow-brand-500/20"
              >
                Pridať klienta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
