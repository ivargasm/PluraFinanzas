import { create } from 'zustand';
import { API_URL } from '../lib/constants';
import { useWorkspaceStore } from './workspaceStore';

export interface Category {
  id: number | string;
  name: string;
  workspace_id: number;
  is_custom?: boolean;
  icon?: string | null;
}

export interface Transaction {
  id: number;
  amount: number;
  description: string | null;
  date: string;
  workspace_id: number;
  category_id: number | string | null;
  user_id: number;
  username: string;
  category_name: string | null;
  recurring_transaction_id: number | null;
}

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseTransactionLocalDate(dateStr: string): Date {
  // Si solo viene YYYY-MM-DD, interpretarlo en hora local (no medianoche UTC)
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0);
  }
  return new Date(dateStr);
}

const getDefaultDates = () => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  return {
    start: formatLocalDate(firstDay),
    end: formatLocalDate(now),
  };
};

interface DataState {
  categories: Category[];
  transactions: Transaction[];
  currentMonthTransactions: Transaction[];
  dateFilter: { start: string; end: string };
  loading: boolean;
  setCategories: (categories: Category[]) => void;
  setTransactions: (transactions: Transaction[]) => void;
  setDateFilter: (start: string, end: string) => void;
  clearWorkspaceData: () => void;
  fetchCategories: (workspaceId: number) => Promise<void>;
  fetchTransactions: (workspaceId: number, startDate?: string, endDate?: string) => Promise<void>;
  fetchCurrentMonthTransactions: (workspaceId: number) => Promise<void>;
}

let latestTxRequest = 0;
let latestCatRequest = 0;
let latestMonthRequest = 0;

export const useDataStore = create<DataState>((set, get) => ({
  categories: [],
  transactions: [],
  currentMonthTransactions: [],
  dateFilter: getDefaultDates(),
  loading: false,
  setCategories: (categories) => set({ categories }),
  setTransactions: (transactions) => set({ transactions }),
  setDateFilter: (start, end) => set({ dateFilter: { start, end } }),
  clearWorkspaceData: () =>
    set({ categories: [], transactions: [], currentMonthTransactions: [] }),

  fetchCategories: async (workspaceId: number) => {
    const reqId = ++latestCatRequest;
    try {
      const params = new URLSearchParams({ workspace_id: String(workspaceId) });
      const res = await fetch(`${API_URL}/categories/?${params.toString()}`, {
        credentials: 'include',
      });
      if (res.status === 401 && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('plura:unauthorized'));
        return;
      }
      if (!res.ok) throw new Error('Error al cargar categorías');
      const data: Category[] = await res.json();
      const activeId = useWorkspaceStore.getState().currentWorkspace?.id;
      if (reqId === latestCatRequest && (!activeId || activeId === workspaceId)) {
        set({ categories: data });
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  },

  fetchCurrentMonthTransactions: async (workspaceId: number) => {
    const reqId = ++latestMonthRequest;
    try {
      const now = new Date();
      const monthStart = formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
      const monthEnd = formatLocalDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
      const params = new URLSearchParams({
        workspace_id: String(workspaceId),
        start_date: monthStart,
        end_date: monthEnd,
      });
      const res = await fetch(`${API_URL}/transactions/?${params.toString()}`, {
        credentials: 'include',
      });
      if (!res.ok) return;
      const data: Transaction[] = await res.json();
      const activeId = useWorkspaceStore.getState().currentWorkspace?.id;
      if (reqId === latestMonthRequest && (!activeId || activeId === workspaceId)) {
        set({ currentMonthTransactions: data });
      }
    } catch (error) {
      console.error('Error fetching monthly transactions:', error);
    }
  },

  fetchTransactions: async (workspaceId: number, startDate?: string, endDate?: string) => {
    const reqId = ++latestTxRequest;
    set({ loading: true });
    try {
      const params = new URLSearchParams({ workspace_id: String(workspaceId) });
      if (startDate) params.set('start_date', startDate);
      if (endDate) params.set('end_date', endDate);

      const res = await fetch(`${API_URL}/transactions/?${params.toString()}`, {
        credentials: 'include',
      });
      if (res.status === 401 && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('plura:unauthorized'));
        return;
      }
      if (!res.ok) throw new Error('Error al cargar transacciones');
      const data: Transaction[] = await res.json();
      const activeId = useWorkspaceStore.getState().currentWorkspace?.id;
      if (reqId === latestTxRequest && (!activeId || activeId === workspaceId)) {
        set({ transactions: data });
      }
      // Mantener sincronizado el resumen de presupuesto mensual
      void get().fetchCurrentMonthTransactions(workspaceId);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      if (reqId === latestTxRequest) {
        set({ loading: false });
      }
    }
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('plura:unauthorized', () => {
    useDataStore.getState().clearWorkspaceData();
  });
}
