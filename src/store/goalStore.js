import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const useGoalStore = create((set, get) => ({
  goals: [],
  loading: false,

  fetchGoals: async (profileId) => {
    set({ loading: true });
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
    const { data, error } = await supabase.from('goals').insert(goal).select().single();
    if (error) throw error;
    set((state) => ({ goals: [data, ...state.goals] }));
    return data;
  },

  updateGoal: async (id, updates) => {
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
