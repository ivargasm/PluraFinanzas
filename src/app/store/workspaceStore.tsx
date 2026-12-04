import { create } from 'zustand';
import { API_URL } from '../lib/constants';

export interface Workspace {
  id: number;
  name: string;
  owner_id: number;
  monthly_budget: number | null;
  created_at: string;
  plan: 'free' | 'premium';
}

interface WorkspaceState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  loading: boolean;
  setWorkspaces: (workspaces: Workspace[]) => void;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  fetchWorkspaces: () => Promise<Workspace[]>;
  resetWorkspaces: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  loading: false,
  setWorkspaces: (workspaces) => set({ workspaces }),
  setCurrentWorkspace: (workspace) => set({ currentWorkspace: workspace }),
  resetWorkspaces: () => set({ workspaces: [], currentWorkspace: null, loading: false }),
  fetchWorkspaces: async () => {
    set({ loading: true });
    try {
      const res = await fetch(`${API_URL}/workspaces/`, { credentials: 'include' });
      if (res.status === 401 && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('plura:unauthorized'));
        return [];
      }
      if (!res.ok) throw new Error('Error al cargar workspaces');
      const data: Workspace[] = await res.json();
      const prevCurrent = get().currentWorkspace;
      const nextCurrent = prevCurrent
        ? data.find((w) => w.id === prevCurrent.id) || data[0] || null
        : data[0] || null;
      set({ workspaces: data, currentWorkspace: nextCurrent });
      return data;
    } catch (error) {
      console.error('Error fetching workspaces:', error);
      return [];
    } finally {
      set({ loading: false });
    }
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('plura:unauthorized', () => {
    useWorkspaceStore.getState().resetWorkspaces();
  });
}
