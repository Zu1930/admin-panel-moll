import Cookies from 'js-cookie';
import { persist } from 'zustand/middleware';
import { create } from 'zustand';

interface User {
  adminId: string;
  name: string;
  email?: string;
}

interface UserStore {
  user: User | null;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: () => {
        Cookies.remove('AuthorizationToken');
        set({ user: null });
        window.location.assign('/auth');
      },
    }),
    {
      name: 'user-store',
      partialize: (state) => ({ user: state.user }),
    },
  ),
);
