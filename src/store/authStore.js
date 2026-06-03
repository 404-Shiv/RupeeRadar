import { create } from 'zustand';
import { supabase } from '../lib/supabase';

const isDemo = !import.meta.env.VITE_SUPABASE_URL;

const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  session: null,
  loading: true,
  userType: null,

  initialize: async () => {
    // If no real Supabase config, skip auth check and go straight to login
    if (isDemo) {
      const saved = localStorage.getItem('rupeeradar_profile');
      if (saved) {
        const p = JSON.parse(saved);
        set({ loading: false, profile: p, userType: p.user_type });
      } else {
        set({ loading: false, profile: { name: 'Demo User', email: 'demo@rupeeradar.app', user_type: 'professional', monthly_income: 150000, phone: '+91 98765 43210', dob: '1990-01-01' }, userType: 'professional' });
      }
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        set({ session, user: session.user, loading: false });
        await get().fetchProfile(session.user.id);
      } else {
        set({ loading: false });
      }

      supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          set({ session, user: session.user });
          await get().fetchProfile(session.user.id);
        } else {
          set({ session: null, user: null, profile: null, userType: null });
        }
      });
    } catch {
      set({ loading: false });
    }
  },

  fetchProfile: async (userId) => {
    if (isDemo) return;
    try {
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
      if (data) {
        set({ profile: data, userType: data.user_type });
      }
    } catch {
      // Profile doesn't exist yet
    }
  },

  signUp: async (email, password) => {
    if (isDemo) {
      // Simulate successful signup in demo mode
      return { user: { email } };
    }
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  },

  signIn: async (email, password) => {
    if (isDemo) {
      // Simulate successful signin in demo mode
      const mockUser = { id: 'demo-user-id', email };
      set({ session: { user: mockUser }, user: mockUser });
      
      const saved = localStorage.getItem('rupeeradar_profile');
      if (saved) {
        const p = JSON.parse(saved);
        set({ profile: p, userType: p.user_type });
      } else {
        const newProfile = { name: 'Demo User', email, user_type: 'professional', monthly_income: 0, phone: '', dob: '1990-01-01' };
        localStorage.setItem('rupeeradar_profile', JSON.stringify(newProfile));
        set({ profile: newProfile, userType: 'professional' });
      }
      return { user: mockUser };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    set({ session: data.session, user: data.user });
    await get().fetchProfile(data.user.id);
    return data;
  },

  signOut: async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore signout errors with placeholder config
    }
    set({ user: null, profile: null, session: null, userType: null });
  },

  updateProfile: async (profileData) => {
    if (isDemo) {
      // In demo mode, just update local state
      const updatedProfile = { ...get().profile, ...profileData };
      localStorage.setItem('rupeeradar_profile', JSON.stringify(updatedProfile));
      set({ profile: updatedProfile, userType: profileData.user_type || get().userType });
      return updatedProfile;
    }

    const user = get().user;
    if (!user) return;

    const { data, error } = await supabase
      .from('users')
      .upsert({
        id: user.id,
        email: user.email,
        ...profileData,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    set({ profile: data, userType: data.user_type });
    return data;
  },

  setUserType: (type) => set({ userType: type }),
}));

export default useAuthStore;
