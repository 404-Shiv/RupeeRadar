import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isDemo = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'your-supabase-url-here';
const STORAGE_KEY = 'rupeeradar_assets';

const useAssetStore = create((set, get) => ({
  assets: [],
  loading: false,
  filter: 'all',
  searchQuery: '',

  fetchAssets: async (profileId) => {
    set({ loading: true });
    if (isDemo) {
      const saved = localStorage.getItem(STORAGE_KEY);
      let data = saved ? JSON.parse(saved) : [];
      // Filter by profileId if in demo mode just to mimic real behavior, though demo usually has 1 user
      data = data.filter(a => a.profile_id === profileId);
      set({ assets: data, loading: false });
      return;
    }
    try {
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      set({ assets: data || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addAsset: async (asset) => {
    if (isDemo) {
      const newItem = { ...asset, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = [newItem, ...allSaved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ assets: [newItem, ...state.assets] }));
      return newItem;
    }
    const { data, error } = await supabase
      .from('assets')
      .insert(asset)
      .select()
      .single();
    if (error) throw error;
    set((state) => ({ assets: [data, ...state.assets] }));
    return data;
  },

  updateAsset: async (id, updates) => {
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.map(a => a.id === id ? { ...a, ...updates } : a);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({
        assets: state.assets.map(a => a.id === id ? { ...a, ...updates } : a)
      }));
      return;
    }
    const { data, error } = await supabase
      .from('assets')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    set((state) => ({
      assets: state.assets.map((a) => (a.id === id ? data : a)),
    }));
    return data;
  },

  deleteAsset: async (id) => {
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.filter(a => a.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ assets: state.assets.filter((a) => a.id !== id) }));
      return;
    }
    const { error } = await supabase.from('assets').delete().eq('id', id);
    if (error) throw error;
    set((state) => ({ assets: state.assets.filter((a) => a.id !== id) }));
  },

  importAssets: async (assets) => {
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const newItems = assets.map(a => ({ ...a, id: crypto.randomUUID(), created_at: new Date().toISOString() }));
      const updatedAll = [...newItems, ...allSaved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ assets: [...newItems, ...state.assets] }));
      return newItems;
    }
    const { data, error } = await supabase
      .from('assets')
      .insert(assets)
      .select();
    if (error) throw error;
    set((state) => ({ assets: [...(data || []), ...state.assets] }));
    return data;
  },

  setFilter: (filter) => set({ filter }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  getFilteredAssets: () => {
    const { assets, filter, searchQuery } = get();
    let filtered = assets;
    if (filter !== 'all') {
      filtered = filtered.filter((a) => a.category === filter);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (a) => a.name?.toLowerCase().includes(q) || a.category?.toLowerCase().includes(q)
      );
    }
    return filtered;
  },

  getTotalValue: () => {
    return get().assets.reduce((sum, a) => sum + (Number(a.current_value) || 0), 0);
  },

  getCategoryTotals: () => {
    const groups = {};
    get().assets.forEach((asset) => {
      const cat = asset.category || 'Other';
      groups[cat] = (groups[cat] || 0) + (Number(asset.current_value) || 0);
    });
    return Object.entries(groups)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  },
}));

export default useAssetStore;
