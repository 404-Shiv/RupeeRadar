import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isDemo = !import.meta.env.VITE_SUPABASE_URL;
const STORAGE_KEY = 'rupeeradar_essentials';

const defaultEssentialsByType = {
  student: [
    { name: 'Emergency Fund', rule: '3 months of expenses saved in a liquid account', status: 'not-set', detail: '', progress: 0 },
    { name: 'Health Cover', rule: 'Health insurance or parental cover active', status: 'not-set', detail: '', progress: 0 },
  ],
  professional: [
    { name: 'Term Insurance', rule: 'Cover of 10-15x annual income', status: 'not-set', detail: '', progress: 0 },
    { name: 'Health Insurance', rule: 'Family floater of at least ₹10L', status: 'not-set', detail: '', progress: 0 },
    { name: 'Emergency Fund', rule: '6 months of expenses in liquid savings', status: 'not-set', detail: '', progress: 0 },
    { name: '80C Investments', rule: 'Maximize ₹1.5L deduction under Section 80C', status: 'not-set', detail: '', progress: 0 },
  ],
  adult: [
    { name: 'Term Insurance', rule: 'Cover of 10-15x annual income', status: 'not-set', detail: '', progress: 0 },
    { name: 'Health Insurance', rule: 'Family floater of at least ₹10L', status: 'not-set', detail: '', progress: 0 },
    { name: 'Emergency Fund', rule: '6 months of expenses in liquid savings', status: 'not-set', detail: '', progress: 0 },
    { name: 'Child Education Fund', rule: 'Dedicated corpus for children\'s higher education', status: 'not-set', detail: '', progress: 0 },
  ],
  senior: [
    { name: 'Health Insurance', rule: 'Super top-up or senior citizen health plan active', status: 'not-set', detail: '', progress: 0 },
    { name: 'Emergency Fund', rule: '12 months of expenses in liquid savings', status: 'not-set', detail: '', progress: 0 },
    { name: 'Medical Corpus', rule: 'Separate fund for medical emergencies', status: 'not-set', detail: '', progress: 0 },
    { name: 'Will/Nomination', rule: 'Will drafted and nominations updated on all accounts', status: 'not-set', detail: '', progress: 0 },
  ],
};

const useEssentialStore = create((set, get) => ({
  essentials: [],
  loading: false,

  fetchEssentials: async (profileId) => {
    set({ loading: true });
    if (isDemo) {
      const saved = localStorage.getItem(STORAGE_KEY);
      set({ essentials: saved ? JSON.parse(saved) : [], loading: false });
      return;
    }
    try {
      const { data, error } = await supabase
        .from('essentials')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      set({ essentials: data || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addEssential: async (essential) => {
    if (isDemo) {
      const newItem = { ...essential, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const updated = [newItem, ...get().essentials];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      set({ essentials: updated });
      return newItem;
    }
    const { data, error } = await supabase.from('essentials').insert(essential).select().single();
    if (error) throw error;
    set((state) => ({ essentials: [data, ...state.essentials] }));
    return data;
  },

  updateEssential: async (id, updates) => {
    if (isDemo) {
      const updated = get().essentials.map((e) => (e.id === id ? { ...e, ...updates } : e));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      set({ essentials: updated });
      return;
    }
    const { data, error } = await supabase
      .from('essentials')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    set((state) => ({
      essentials: state.essentials.map((e) => (e.id === id ? data : e)),
    }));
  },

  deleteEssential: async (id) => {
    if (isDemo) {
      const updated = get().essentials.filter((e) => e.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      set({ essentials: updated });
      return;
    }
    const { error } = await supabase.from('essentials').delete().eq('id', id);
    if (error) throw error;
    set((state) => ({ essentials: state.essentials.filter((e) => e.id !== id) }));
  },

  initializeDefaults: async (profileId, userType) => {
    const defaults = defaultEssentialsByType[userType] || defaultEssentialsByType.professional;
    const items = defaults.map((d) => ({ ...d, profile_id: profileId }));

    if (isDemo) {
      const newItems = items.map((item) => ({
        ...item,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
      set({ essentials: newItems });
      return;
    }

    const { data, error } = await supabase.from('essentials').insert(items).select();
    if (error) throw error;
    set({ essentials: data || [] });
  },
}));

export default useEssentialStore;
