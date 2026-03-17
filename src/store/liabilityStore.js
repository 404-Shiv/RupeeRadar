import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const useLiabilityStore = create((set, get) => ({
  liabilities: [],
  loading: false,

  fetchLiabilities: async (profileId) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('liabilities')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      set({ liabilities: data || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addLiability: async (liability) => {
    const { data, error } = await supabase
      .from('liabilities')
      .insert(liability)
      .select()
      .single();
    if (error) throw error;
    set((state) => ({ liabilities: [data, ...state.liabilities] }));
    return data;
  },

  updateLiability: async (id, updates) => {
    const { data, error } = await supabase
      .from('liabilities')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    set((state) => ({
      liabilities: state.liabilities.map((l) => (l.id === id ? data : l)),
    }));
  },

  deleteLiability: async (id) => {
    const { error } = await supabase.from('liabilities').delete().eq('id', id);
    if (error) throw error;
    set((state) => ({ liabilities: state.liabilities.filter((l) => l.id !== id) }));
  },

  getTotalOutstanding: () => {
    return get().liabilities.reduce((sum, l) => sum + (Number(l.outstanding) || 0), 0);
  },

  getTotalEMI: () => {
    return get().liabilities.reduce((sum, l) => sum + (Number(l.emi) || 0), 0);
  },
}));

export default useLiabilityStore;
