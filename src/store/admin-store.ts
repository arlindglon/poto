import { create } from 'zustand';

interface AdminState {
  isAuthenticated: boolean;
  user: {
    email: string;
    username: string;
    role: string;
  } | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
}

export const useAdminStore = create<AdminState>((set) => ({
  isAuthenticated: false,
  user: null,
  isLoading: true,

  login: async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.success) {
        set({
          isAuthenticated: true,
          user: data.user,
        });
        return { success: true, message: 'সফলভাবে লগইন হয়েছে' };
      }

      return { success: false, message: data.message || 'লগইন ব্যর্থ' };
    } catch {
      return { success: false, message: 'সার্ভার ত্রুটি ঘটেছে' };
    }
  },

  logout: async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
    } catch {
      // ignore
    }
    set({ isAuthenticated: false, user: null });
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch('/api/auth');
      const data = await res.json();

      if (data.success && data.authenticated) {
        set({
          isAuthenticated: true,
          user: data.user,
          isLoading: false,
        });
        return true;
      }

      set({ isAuthenticated: false, user: null, isLoading: false });
      return false;
    } catch {
      set({ isAuthenticated: false, user: null, isLoading: false });
      return false;
    }
  },
}));
