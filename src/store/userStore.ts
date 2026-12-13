import { create } from 'zustand';
import { db, UserProfile } from '@/lib/db';

interface UserState {
  user: UserProfile | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  fetchUser: (force?: boolean) => Promise<UserProfile | null>;
  signUp: (email: string, name: string, targetYear: number, dailyGoal: number) => Promise<UserProfile | null>;
  signIn: (email: string) => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

let inFlightFetchUser: Promise<UserProfile | null> | null = null;

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  loading: true,
  initialized: false,
  error: null,

  fetchUser: async (force = false) => {
    const { initialized, user } = get();
    if (!force && initialized) {
      return user;
    }

    if (!force && inFlightFetchUser) {
      return inFlightFetchUser;
    }

    set({ loading: true, error: null });
    inFlightFetchUser = (async () => {
      try {
        const fetchedUser = await db.auth.getSessionUser();
        set({ user: fetchedUser, loading: false, initialized: true });
        return fetchedUser;
      } catch (e: any) {
        set({ error: e.message || 'Failed to fetch user', loading: false, initialized: true });
        return null;
      } finally {
        inFlightFetchUser = null;
      }
    })();

    return inFlightFetchUser;
  },

  signUp: async (email, name, targetYear, dailyGoal) => {
    set({ loading: true, error: null });
    try {
      const user = await db.auth.signUp(email, name, targetYear, dailyGoal);
      set({ user, loading: false, initialized: true });
      return user;
    } catch (e: any) {
      set({ error: e.message || 'Failed to sign up', loading: false, initialized: true });
      return null;
    }
  },

  signIn: async (email) => {
    set({ loading: true, error: null });
    try {
      const user = await db.auth.signIn(email);
      set({ user, loading: false, initialized: true });
      return user;
    } catch (e: any) {
      set({ error: e.message || 'Failed to sign in', loading: false, initialized: true });
      return null;
    }
  },

  signOut: async () => {
    set({ loading: true, error: null });
    try {
      await db.auth.signOut();
      set({ user: null, loading: false, initialized: true });
    } catch (e: any) {
      set({ error: e.message || 'Failed to sign out', loading: false });
    }
  },

  updateProfile: async (updates) => {
    const currentUser = get().user;
    if (!currentUser) return;
    set({ loading: true, error: null });
    try {
      const updatedUser = await db.auth.updateProfile(currentUser.id, updates);
      set({ user: updatedUser, loading: false, initialized: true });
    } catch (e: any) {
      set({ error: e.message || 'Failed to update profile', loading: false });
    }
  }
}));
