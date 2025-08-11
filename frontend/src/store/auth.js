import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  token: localStorage.getItem('token') || '',
  user: null,
  setAuth: ({ token, user }) => {
    if (token) localStorage.setItem('token', token);
    set({ token: token || '', user: user || null });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ token: '', user: null });
  }
}));