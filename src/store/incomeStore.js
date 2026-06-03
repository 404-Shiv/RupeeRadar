import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isDemo = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'your-supabase-url-here';
const STORAGE_KEY = 'rupeeradar_incomes';

const useIncomeStore = create((set, get) => ({
  incomes: [],
  loading: false,

  fetchIncomes: async (profileId, month, year) => {
    set({ loading: true });
    if (isDemo) {
      const saved = localStorage.getItem(STORAGE_KEY);
      let data = saved ? JSON.parse(saved) : [];
      data = data.filter(i => i.profile_id === profileId);
      
      if (month && year) {
        data = data.filter(i => {
          const d = new Date(i.date);
          return d.getMonth() + 1 === month && d.getFullYear() === year;
        });
      }
      
      set({ incomes: data, loading: false });
      return;
    }
    try {
      let query = supabase
        .from('income')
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
      set({ incomes: data || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addIncome: async (income) => {
    if (isDemo) {
      const newItem = { ...income, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = [newItem, ...allSaved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ incomes: [newItem, ...state.incomes] }));
      return newItem;
    }
    const { data, error } = await supabase.from('income').insert(income).select().single();
    if (error) throw error;
    set((state) => ({ incomes: [data, ...state.incomes] }));
    return data;
  },

  deleteIncome: async (id) => {
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.filter(i => i.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ incomes: state.incomes.filter((i) => i.id !== id) }));
      return;
    }
    const { error } = await supabase.from('income').delete().eq('id', id);
    if (error) throw error;
    set((state) => ({ incomes: state.incomes.filter((i) => i.id !== id) }));
  },

  getTotalIncome: () => {
    return get().incomes.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
  },

  getCategoryBreakdown: () => {
    const groups = {};
    get().incomes.forEach((income) => {
      const cat = income.category || 'Other';
      groups[cat] = (groups[cat] || 0) + (Number(income.amount) || 0);
    });
    return Object.entries(groups)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  },
}));

export default useIncomeStore;
