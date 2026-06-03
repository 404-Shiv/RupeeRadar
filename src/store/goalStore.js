import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isDemo = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'your-supabase-url-here';
const STORAGE_KEY = 'rupeeradar_goals';

const useGoalStore = create((set, get) => ({
  goals: [],
  loading: false,

  fetchGoals: async (profileId) => {
    set({ loading: true });
    if (isDemo) {
      const saved = localStorage.getItem(STORAGE_KEY);
      let data = saved ? JSON.parse(saved) : [];
      data = data.filter(g => g.profile_id === profileId);
      set({ goals: data, loading: false });
      return;
    }
    try {
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      set({ goals: data || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addGoal: async (goal) => {
    if (isDemo) {
      const newItem = { ...goal, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = [newItem, ...allSaved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ goals: [newItem, ...state.goals] }));
      return newItem;
    }
    const { data, error } = await supabase.from('goals').insert(goal).select().single();
    if (error) throw error;
    set((state) => ({ goals: [data, ...state.goals] }));
    return data;
  },

  updateGoal: async (id, updates) => {
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.map(g => g.id === id ? { ...g, ...updates } : g);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({
        goals: state.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
      }));
      return;
    }
    const { data, error } = await supabase
      .from('goals')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    set((state) => ({
      goals: state.goals.map((g) => (g.id === id ? data : g)),
    }));
  },

  deleteGoal: async (id) => {
    if (isDemo) {
      const allSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updatedAll = allSaved.filter(g => g.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
      set((state) => ({ goals: state.goals.filter((g) => g.id !== id) }));
      return;
    }
    const { error } = await supabase.from('goals').delete().eq('id', id);
    if (error) throw error;
    set((state) => ({ goals: state.goals.filter((g) => g.id !== id) }));
  },

  getGoalProgress: (goal, assets) => {
    if (!goal.linked_assets || !assets) return 0;
    const linkedIds = goal.linked_assets || [];
    const linkedValue = assets
      .filter((a) => linkedIds.includes(a.id))
      .reduce((sum, a) => sum + (Number(a.current_value) || 0), 0);
    return goal.target_amount > 0 ? (linkedValue / goal.target_amount) * 100 : 0;
  },

  getGoalStatus: (progress) => {
    if (progress >= 100) return { label: 'Completed', color: 'emerald' };
    if (progress >= 50) return { label: 'On Track', color: 'blue' };
    if (progress >= 25) return { label: 'Needs Attention', color: 'amber' };
    return { label: 'Behind', color: 'red' };
  },
}));

export default useGoalStore;
