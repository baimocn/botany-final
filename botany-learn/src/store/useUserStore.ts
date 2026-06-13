import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  darkMode: boolean;
  examDate: string | null;
  userName: string;
  toggleDarkMode: () => void;
  setExamDate: (date: string | null) => void;
  setUserName: (name: string) => void;
}

export const useUserStore = create<UserState>()(persist(
  (set) => ({
    darkMode: false, examDate: null, userName: '',
    toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
    setExamDate: (date) => set({ examDate: date }),
    setUserName: (name) => set({ userName: name }),
  }),
  { name: 'botany-user' }
));
