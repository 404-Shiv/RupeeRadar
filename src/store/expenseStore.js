import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const useExpenseStore = create((set, get) => ({
  expenses: [],
  loading: false,

  fetchExpenses: async (profileId, month, year) => {
    set({ loading: true });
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
    const { data, error } = await supabase.from('expenses').insert(expense).select().single();
    if (error) throw error;
    set((state) => ({ expenses: [data, ...state.expenses] }));
    return data;
  },

  deleteExpense: async (id) => {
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
