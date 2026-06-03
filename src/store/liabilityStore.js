import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isDemo = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'your-supabase-url-here';
const STORAGE_KEY = 'rupeeradar_liabilities';

const useLiabilityStore = create((set, get) => ({
  liabilities: [],
  loading: false,

  fetchLiabilities: async (profileId) => {
    set({ loading: true });
    if (isDemo) {
      const saved = localStorage.getItem(STORAGE_KEY);
      let data = saved ? JSON.parse(saved) : [];
      data = data.filter(l => l.profile_id === profileId);
      set({ liabilities: data, loading: false });
      return;
    }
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
    if (isDemo) {
      const newItem = { ...liability, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = [newItem, ...allSaved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ liabilities: [newItem, ...state.liabilities] }));
      return newItem;
    }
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
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.map(l => l.id === id ? { ...l, ...updates } : l);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({
        liabilities: state.liabilities.map(l => l.id === id ? { ...l, ...updates } : l)
      }));
      return;
    }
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
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.filter(l => l.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ liabilities: state.liabilities.filter((l) => l.id !== id) }));
      return;
    }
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
