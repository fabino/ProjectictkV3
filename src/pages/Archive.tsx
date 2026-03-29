import React, { useState, useEffect, useRef } from 'react';
import { Search, Trash2, RotateCcw } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useTeamStore } from '../store/teamStore';
import { Project } from '../types';
import { format } from 'date-fns';

import { clsx } from 'clsx';

export default function Archive() {
  const queryClient = useQueryClient();
  const workspaceColor = 'brand';
  const [deletingProjectId, setDeletingProjectId] = useState<string | number | null>(null);
  const { data: projects = [] } = useQuery({ 
    queryKey: ['projects'], 
    queryFn: () => api.getProjects() 
  });
  
  const archivedProjects = projects.filter(p => p.status === 'archived');

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }: { id: string | number, data: Partial<Project> }) => api.updateProject(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: api.deleteProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 bg-white dark:bg-gray-900 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm w-96">
          <Search className="w-5 h-5 text-gray-400 dark:text-gray-500" />
          <input type="text" placeholder="Search archived projects..." className="flex-1 focus:outline-none text-sm bg-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {archivedProjects.map((project) => (
          <div key={project.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 hover:shadow-md transition-shadow group relative opacity-75 grayscale-[0.5]">
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: project.color }} />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">{project.name}</h3>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{project.client_name}</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Hourly Rate</span>
                <span className="font-medium text-brand-600 dark:text-brand-400">€{project.hourly_rate}/h</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Status</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  {project.status}
                </span>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
              <span>Created {format(new Date(project.created_at), 'MMM d, yyyy')}</span>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => updateProjectMutation.mutate({ id: project.id, data: { status: 'active' } })}
                  className="transition-colors flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400"
                >
                  <RotateCcw className="w-3 h-3" />
                  Restore
                </button>
                <button 
                  onClick={() => setDeletingProjectId(project.id)}
                  className="hover:text-red-500 dark:hover:text-red-400 transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {archivedProjects.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400 italic">
            No archived projects found.
          </div>
        )}
      </div>
      {/* Delete Confirmation Modal */}
      {deletingProjectId && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 dark:border-zinc-800 animate-in zoom-in-95 duration-300">
            <div className="p-10 flex flex-col items-center text-center gap-6">
              <div className="shrink-0 p-5 rounded-3xl bg-red-50 dark:bg-red-500/10">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Odstrániť projekt?</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium px-2">
                  Naozaj chcete natrvalo odstrániť tento archivovaný projekt? Túto akciu nie je možné vrátiť späť.
                </p>
              </div>
            </div>
            
            <div className="p-8 pt-0 flex flex-col gap-3">
              <button 
                onClick={() => {
                  deleteProjectMutation.mutate(deletingProjectId as number);
                  setDeletingProjectId(null);
                }}
                className="w-full px-6 py-4 text-sm font-black text-white bg-red-600 hover:bg-red-700 rounded-2xl transition-all active:scale-95 shadow-xl shadow-red-500/20 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Odstrániť projekt
              </button>
              <button 
                onClick={() => setDeletingProjectId(null)}
                className="w-full px-6 py-4 text-sm font-bold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-2xl transition-all active:scale-95"
              >
                Zrušiť
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
