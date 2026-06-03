import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isDemo = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'your-supabase-url-here';
const STORAGE_KEY = 'rupeeradar_expenses';

const useExpenseStore = create((set, get) => ({
  expenses: [],
  loading: false,

  fetchExpenses: async (profileId, month, year) => {
    set({ loading: true });
    if (isDemo) {
      const saved = localStorage.getItem(STORAGE_KEY);
      let data = saved ? JSON.parse(saved) : [];
      data = data.filter(e => e.profile_id === profileId);
      
      if (month && year) {
        data = data.filter(e => {
          const d = new Date(e.date);
          return d.getMonth() + 1 === month && d.getFullYear() === year;
        });
      }
      
      set({ expenses: data, loading: false });
      return;
    }
    try {
      let query = supabase
        .from('expenses')
        .select('*')
        .eq('profile_id', profileId)
        .order('date', { ascending: false });

      if (month && year) {
        const start = `${year}-${String(month).padStart(2, '0')}-01`;
        const endMonth = month === 12 ? 1 : month + 1;
        const endYear = month === 12 ? year + 1 : year;
        const end = `${endYear}-${String(endMonth).padStart(2, '0')}-01`;
        query = query.gte('date', start).lt('date', end);
      }

      const { data, error } = await query;
      if (error) throw error;
      set({ expenses: data || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addExpense: async (expense) => {
    if (isDemo) {
      const newItem = { ...expense, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = [newItem, ...allSaved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ expenses: [newItem, ...state.expenses] }));
      return newItem;
    }
    const { data, error } = await supabase.from('expenses').insert(expense).select().single();
    if (error) throw error;
    set((state) => ({ expenses: [data, ...state.expenses] }));
    return data;
  },

  deleteExpense: async (id) => {
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.filter(e => e.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) }));
      return;
    }
    const { error } = await supabase.from('expenses').delete().eq('id', id);
    if (error) throw error;
    set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) }));
  },

  getTotalExpenses: () => {
    return get().expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  },

  getCategoryBreakdown: () => {
    const groups = {};
    get().expenses.forEach((expense) => {
      const cat = expense.category || 'Other';
      groups[cat] = (groups[cat] || 0) + (Number(expense.amount) || 0);
    });
    return Object.entries(groups)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  },
}));

export default useExpenseStore;
