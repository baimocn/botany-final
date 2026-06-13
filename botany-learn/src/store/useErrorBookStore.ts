import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ErrorBookEntry } from '../types/review';

interface ErrorBookState {
  entries: ErrorBookEntry[];
  addEntry: (entry: Omit<ErrorBookEntry, 'timesCorrect' | 'timesIncorrect' | 'isMastered' | 'consecutiveCorrect'>) => void;
  recordRetry: (questionId: string, isCorrect: boolean) => void;
  markMastered: (questionId: string) => void;
  removeEntry: (questionId: string) => void;
}

export const useErrorBookStore = create<ErrorBookState>()(persist(
  (set) => ({
    entries: [],
    addEntry: (entry) => set((s) => {
      const existing = s.entries.find(e => e.questionId === entry.questionId);
      if (existing) return { entries: s.entries.map(e => e.questionId === entry.questionId ? { ...e, timesIncorrect: e.timesIncorrect + 1, consecutiveCorrect: 0 } : e) };
      return { entries: [...s.entries, { ...entry, timesCorrect: 0, timesIncorrect: 1, isMastered: false, consecutiveCorrect: 0 }] };
    }),
    recordRetry: (questionId, isCorrect) => set((s) => ({
      entries: s.entries.map(e => {
        if (e.questionId !== questionId) return e;
        if (isCorrect) { const nc = e.consecutiveCorrect + 1; return { ...e, timesCorrect: e.timesCorrect + 1, consecutiveCorrect: nc, isMastered: nc >= 3 }; }
        return { ...e, timesIncorrect: e.timesIncorrect + 1, consecutiveCorrect: 0 };
      }),
    })),
    markMastered: (questionId) => set((s) => ({ entries: s.entries.map(e => e.questionId === questionId ? { ...e, isMastered: true } : e) })),
    removeEntry: (questionId) => set((s) => ({ entries: s.entries.filter(e => e.questionId !== questionId) })),
  }),
  { name: 'botany-errorbook' }
));
