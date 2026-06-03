import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isDemo = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'your-supabase-url-here';
const STORAGE_KEY = 'rupeeradar_snapshots';

const useSnapshotStore = create((set, get) => ({
  snapshots: [],
  loading: false,

  fetchSnapshots: async (profileId) => {
    set({ loading: true });
    if (isDemo) {
      const saved = localStorage.getItem(STORAGE_KEY);
      let data = saved ? JSON.parse(saved) : [];
      data = data.filter(s => s.profile_id === profileId);
      set({ snapshots: data, loading: false });
      return;
    }
    try {
      const { data, error } = await supabase
        .from('snapshots')
        .select('*')
        .eq('profile_id', profileId)
        .order('date', { ascending: false });
      if (error) throw error;
      set({ snapshots: data || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  saveSnapshot: async (profileId, netWorth, assets, liabilities) => {
    const snapshot = {
      profile_id: profileId,
      date: new Date().toISOString(),
      net_worth: netWorth,
      assets_json: JSON.stringify(assets),
      liabilities_json: JSON.stringify(liabilities),
    };
    
    if (isDemo) {
      const newItem = { ...snapshot, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = [newItem, ...allSaved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ snapshots: [newItem, ...state.snapshots] }));
      return newItem;
    }

    const { data, error } = await supabase.from('snapshots').insert(snapshot).select().single();
    if (error) throw error;
    set((state) => ({ snapshots: [data, ...state.snapshots] }));
    return data;
  },

  deleteSnapshot: async (id) => {
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.filter(s => s.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ snapshots: state.snapshots.filter((s) => s.id !== id) }));
      return;
    }
    const { error } = await supabase.from('snapshots').delete().eq('id', id);
    if (error) throw error;
    set((state) => ({ snapshots: state.snapshots.filter((s) => s.id !== id) }));
  },

  getGrowth: (snapshot1, snapshot2) => {
    if (!snapshot1 || !snapshot2) return 0;
    const nw1 = Number(snapshot1.net_worth) || 0;
    const nw2 = Number(snapshot2.net_worth) || 0;
    if (nw1 === 0) return 0;
    return ((nw2 - nw1) / Math.abs(nw1)) * 100;
  },
}));

export default useSnapshotStore;
