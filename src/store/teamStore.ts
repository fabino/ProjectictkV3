import { create } from 'zustand';
import { Workspace } from '../types';

interface TeamState {
  workspaces: Workspace[];
  activeWorkspaceId: number | null;
  isLoading: boolean;
  
  fetchWorkspaces: () => Promise<void>;
  setActiveWorkspaceId: (id: number | null) => void;
}

export const useTeamStore = create<TeamState>((set) => ({
  workspaces: [],
  activeWorkspaceId: 1,
  isLoading: false,

  fetchWorkspaces: async () => {
    set({ isLoading: true });
    try {
      // We only care about the Personal workspace now
      const personalWorkspace: Workspace = { id: '1', name: 'Personal', owner_id: '0', created_at: '' };
      set({ workspaces: [personalWorkspace], activeWorkspaceId: 1, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  setActiveWorkspaceId: (id) => {
    set({ activeWorkspaceId: id });
  },
}));
