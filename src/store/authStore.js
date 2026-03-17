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
      set({ loading: false });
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
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  },

  signIn: async (email, password) => {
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
    const user = get().user;
    if (!user) return;

    if (isDemo) {
      // In demo mode, just update local state
      const updatedProfile = { ...get().profile, ...profileData };
      set({ profile: updatedProfile, userType: profileData.user_type || get().userType });
      return updatedProfile;
    }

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
