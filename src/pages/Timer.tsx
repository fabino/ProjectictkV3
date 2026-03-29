import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, DollarSign, Tag, MoreVertical, Trash2, Edit2, ChevronDown, Bell, BellOff } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { Project, TimeEntry } from '../types';
import { format, differenceInSeconds, startOfDay, endOfDay } from 'date-fns';
import { useAuth } from '../auth';
import clsx from 'clsx';
import { Users, Briefcase } from 'lucide-react';

import { useDialog } from '../components/DialogProvider';

const PHASES = ['Nápad', 'Návrh', 'Hrubá verzia', 'Korekcie', 'Finalizácia', 'Výstup'];

export default function Timer() {
  const { user, updateUser } = useAuth();
  const { showAlert, showConfirm } = useDialog();
  const queryClient = useQueryClient();
  const [description, setDescription] = useState('');
  const [selectedPhase, setSelectedPhase] = useState<string>('');
  const [selectedProjectId, setSelectedProjectId] = useState<string | number | null>(null);
  const [isBillable, setIsBillable] = useState(true);
  const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastTickRef = useRef<number>(0);

  const updateProfileMutation = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: (_, variables) => {
      if (user) {
        updateUser({ ...user, ...variables });
      }
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const toggleNotifications = () => {
    const newValue = user?.notifications_enabled === 1 ? 0 : 1;
    updateProfileMutation.mutate({ notifications_enabled: newValue });
  };

  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);
  const [deletingEntryId, setDeletingEntryId] = useState<number | null>(null);

  const { data: projects = [] } = useQuery<Project[]>({ 
    queryKey: ['projects'], 
    queryFn: () => api.getProjects() 
  });
  
  const { data: entries = [] } = useQuery<TimeEntry[]>({ 
    queryKey: ['entries'], 
    queryFn: () => api.getEntries() 
  });

  const runningEntry = entries.find(e => !e.end_time);

  useEffect(() => {
    if (runningEntry) {
      setActiveEntry(runningEntry);
      
      const desc = runningEntry.description || '';
      const match = desc.match(/^\[(.*?)\]\s*(.*)$/);
      if (match && PHASES.includes(match[1])) {
        setSelectedPhase(match[1]);
        setDescription(match[2]);
      } else {
        setSelectedPhase('');
        setDescription(desc);
      }
      
      setSelectedProjectId(runningEntry.project_id);
      setIsBillable(runningEntry.billable);
    } else {
      setActiveEntry(null);
    }
  }, [runningEntry?.id]);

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
    mutationFn: ({ id, endTime }: { id: number, endTime: string }) => api.updateEntry(id, { end_time: endTime }),
    onMutate: () => {
      // Optimistically stop the timer
      setActiveEntry(null);
      setElapsedSeconds(0);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
      setDescription('');
      setSelectedPhase('');
      setSelectedProjectId(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<TimeEntry> }) => api.updateEntry(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
      setEditingEntry(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteEntry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['entries'] }),
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        if (activeEntry) handleStop();
        else handleStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeEntry, selectedProjectId, description, isBillable, selectedPhase]);

  const handleStart = () => {
    if (!selectedProjectId) {
      showAlert('Prosím, najskôr vyberte projekt.', 'Chýba projekt');
      return;
    }
    const finalDescription = selectedPhase ? `[${selectedPhase}] ${description}` : description;
    startMutation.mutate({
      project_id: selectedProjectId,
      description: finalDescription,
      start_time: new Date().toISOString(),
      billable: isBillable,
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

  const todayEntries = entries.filter(e => e.end_time);
  const totalTodayMinutes = todayEntries.reduce((acc, e) => acc + (e.duration_minutes || 0), 0);
  const totalTodayEarnings = todayEntries.reduce((acc, e) => acc + (e.amount_eur || 0), 0);

  const formatDuration = (totalMinutes: number) => {
    const h = Math.floor(totalMinutes / 60);
    const m = Math.floor(totalMinutes % 60);
    return `${h}h ${m}m`;
  };

  const safeFormat = (dateStr: string | undefined, formatStr: string) => {
    if (!dateStr) return '...';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '...';
    return format(d, formatStr);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Headings removed as per user request */}
      </div>


      {/* Timer Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 lg:p-6 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4 lg:gap-6">
          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <input
              type="text"
              placeholder="What are you working on?"
              className="flex-1 text-base lg:text-lg font-medium focus:outline-none placeholder:text-gray-400 bg-transparent"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!!activeEntry}
            />
            <div className="hidden sm:block h-8 w-px bg-gray-200" />
            <div className="relative group min-w-[150px]">
              <select
                className="w-full appearance-none bg-gray-50 sm:bg-transparent border sm:border-none border-gray-200 rounded-lg sm:rounded-none pr-8 pl-3 sm:pl-2 py-2 sm:py-1 text-sm font-medium text-gray-600 focus:outline-none cursor-pointer"
                value={selectedProjectId || ''}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                disabled={!!activeEntry}
              >
                <option value="" disabled>Select Project</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-4 lg:gap-8 border-t lg:border-t-0 pt-4 lg:pt-0">
            <div className="flex items-center gap-2 lg:gap-4">
              <button
                onClick={toggleNotifications}
                className={clsx(
                  "p-2 rounded-lg transition-all",
                  user?.notifications_enabled === 1 
                    ? "text-brand-600 bg-brand-50 ring-1 ring-brand-200"
                    : "text-gray-400 hover:bg-gray-50"
                )}
                title={user?.notifications_enabled === 1 ? "Hourly notifications enabled" : "Hourly notifications disabled"}
              >
                {user?.notifications_enabled === 1 ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
              </button>

              <button
                onClick={() => setIsBillable(!isBillable)}
                className={clsx("p-2 rounded-lg transition-colors", 
                  isBillable 
                    ? "text-brand-600 bg-brand-50"
                    : "text-gray-400 hover:bg-gray-50"
                )}
                disabled={!!activeEntry}
              >
                <DollarSign className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 lg:gap-8">
              <div className="text-2xl lg:text-3xl font-mono font-medium tracking-tight text-gray-900 w-24 lg:w-32 text-right">
                {formatTime(elapsedSeconds)}
              </div>

              {activeEntry ? (
                <button
                  onClick={handleStop}
                  className="w-12 h-12 lg:w-14 lg:h-14 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-red-200 hover:bg-red-600 transition-all active:scale-95"
                >
                  <Square className="w-5 h-5 lg:w-6 lg:h-6 fill-current" />
                </button>
              ) : (
                <button
                  onClick={handleStart}
                  className="w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center text-white transition-all active:scale-95 shadow-lg bg-brand-500 shadow-brand-200 hover:bg-brand-600"
                >
                  <Play className="w-5 h-5 lg:w-6 lg:h-6 fill-current ml-1" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Phases */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
          {PHASES.map(phase => (
            <button
              key={phase}
              onClick={() => setSelectedPhase(selectedPhase === phase ? '' : phase)}
              disabled={!!activeEntry}
              className={clsx(
                "px-3 py-1.5 text-xs font-semibold rounded-full transition-all active:scale-95",
                selectedPhase === phase 
                  ? "bg-brand-100 text-brand-700 ring-1 ring-brand-200" 
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200",
                !!activeEntry && "opacity-50 cursor-not-allowed active:scale-100"
              )}
            >
              {phase}
            </button>
          ))}
        </div>
      </div>

      {/* Recent Entries */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Recent Entries</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 lg:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Project</th>
                <th className="px-4 lg:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Fáza</th>
                <th className="px-4 lg:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Description</th>
                <th className="px-4 lg:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Duration</th>
                <th className="px-4 lg:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                <th className="px-4 lg:px-6 py-3 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {todayEntries.map((entry) => (
                <tr
                  key={entry.id}
                  className="group hover:bg-gray-50 transition-colors"
                >
                    <td className="px-4 lg:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.project_color }} />
                        <span className="text-sm font-medium text-gray-900 truncate max-w-[120px]">{entry.project_name}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-500 truncate max-w-[120px]">{entry.client_name}</span>
                      </div>
                    </td>
                    <td className="px-4 lg:px-6 py-4">
                      {(() => {
                        const desc = entry.description || '';
                        const match = desc.match(/^\[(.*?)\]\s*(.*)$/);
                        if (match && PHASES.includes(match[1])) {
                          return (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700 border border-brand-100">
                              {match[1]}
                            </span>
                          );
                        }
                        return <span className="text-gray-400 text-xs italic">-</span>;
                      })()}
                    </td>
                    <td className="px-4 lg:px-6 py-4 text-sm text-gray-600 italic truncate max-w-[150px]">
                      {(() => {
                        const desc = entry.description || '';
                        const match = desc.match(/^\[(.*?)\]\s*(.*)$/);
                        if (match && PHASES.includes(match[1])) {
                          return match[2] || 'No description';
                        }
                        return desc || 'No description';
                      })()}
                    </td>
                    <td className="px-4 lg:px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {Math.floor((entry.duration_minutes || 0) / 60)}h {(entry.duration_minutes || 0) % 60}m
                      </div>
                      <div className="text-xs text-gray-500">
                        {safeFormat(entry.start_time, 'HH:mm')} - {entry.end_time ? safeFormat(entry.end_time, 'HH:mm') : '...'}
                      </div>
                    </td>
                    <td className="px-4 lg:px-6 py-4">
                      <div className="text-sm font-medium text-brand-600">
                        €{entry.amount_eur?.toFixed(2) || '0.00'}
                      </div>
                      <div className="text-xs text-gray-400">
                        €{entry.hourly_rate}/h
                      </div>
                    </td>
                    <td className="px-4 lg:px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 lg:gap-2 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setEditingEntry(entry)}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setDeletingEntryId(entry.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                </tr>
              ))}
              {todayEntries.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 italic">
                    No entries for today yet. Start the timer to track your work!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Entry Modal */}
      {editingEntry && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
            <h2 className="text-2xl font-bold mb-6">Edit Time Entry</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Fáza</label>
                <div className="flex flex-wrap gap-2 mb-4">
                  {PHASES.map(phase => {
                    const desc = editingEntry.description || '';
                    const match = desc.match(/^\[(.*?)\]\s*(.*)$/);
                    const currentPhase = match && PHASES.includes(match[1]) ? match[1] : '';
                    const isSelected = currentPhase === phase;

                    return (
                      <button
                        key={phase}
                        onClick={() => {
                          const newDesc = match ? match[2] : desc;
                          setEditingEntry({
                            ...editingEntry,
                            description: isSelected ? newDesc : `[${phase}] ${newDesc}`
                          });
                        }}
                        className={clsx(
                          "px-3 py-1.5 text-xs font-semibold rounded-full transition-all active:scale-95",
                          isSelected 
                            ? "bg-brand-100 text-brand-700 ring-1 ring-brand-200" 
                            : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200"
                        )}
                      >
                        {phase}
                      </button>
                    );
                  })}
                </div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={(() => {
                    const desc = editingEntry.description || '';
                    const match = desc.match(/^\[(.*?)\]\s*(.*)$/);
                    return match && PHASES.includes(match[1]) ? match[2] : desc;
                  })()}
                  onChange={(e) => {
                    const desc = editingEntry.description || '';
                    const match = desc.match(/^\[(.*?)\]\s*(.*)$/);
                    const currentPhase = match && PHASES.includes(match[1]) ? match[1] : '';
                    const newText = e.target.value;
                    setEditingEntry({ 
                      ...editingEntry, 
                      description: currentPhase ? `[${currentPhase}] ${newText}` : newText 
                    });
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Duration (minutes)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={editingEntry.duration_minutes || 0}
                    onChange={(e) => {
                      const duration = Number(e.target.value);
                      const project = projects.find(p => p.id === editingEntry.project_id);
                      const isFixed = project?.billing_type === 'fixed';
                      
                      const amount = isFixed 
                        ? (editingEntry.amount_eur || 0) 
                        : (duration / 60) * (editingEntry.hourly_rate || 50);

                      setEditingEntry({ 
                        ...editingEntry, 
                        duration_minutes: duration,
                        amount_eur: Number(amount.toFixed(2))
                      });
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Amount (€)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className={clsx(
                      "w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500",
                      projects.find(p => p.id === editingEntry.project_id)?.billing_type === 'fixed' && "bg-gray-50 text-gray-400 cursor-not-allowed"
                    )}
                    value={editingEntry.amount_eur || 0}
                    onChange={(e) => setEditingEntry({ ...editingEntry, amount_eur: Number(e.target.value) })}
                    disabled={projects.find(p => p.id === editingEntry.project_id)?.billing_type === 'fixed'}
                    title={projects.find(p => p.id === editingEntry.project_id)?.billing_type === 'fixed' ? "Amount cannot be edited for fixed-price projects" : ""}
                  />
                </div>
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              <button 
                onClick={() => setEditingEntry(null)}
                className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => updateMutation.mutate({ 
                  id: editingEntry.id, 
                  data: { 
                    description: editingEntry.description,
                    duration_minutes: editingEntry.duration_minutes,
                    amount_eur: editingEntry.amount_eur
                  } 
                })}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-brand-500 rounded-xl hover:bg-brand-600 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deletingEntryId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-8 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Time Entry?</h2>
            <p className="text-gray-500 mb-8">Are you sure you want to delete this time entry? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeletingEntryId(null)}
                className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  deleteMutation.mutate(deletingEntryId);
                  setDeletingEntryId(null);
                }}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-xl hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
