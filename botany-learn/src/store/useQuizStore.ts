import { create } from 'zustand';
import type { Question } from '../types/question';

interface QuizSession {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, string>;
  results: Record<string, { isCorrect: boolean; quality: number }>;
  isFinished: boolean;
  startTime: number;
}

interface QuizActions {
  startSession: (questions: Question[]) => void;
  answerQuestion: (questionId: string, answer: string, isCorrect: boolean, quality: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  finishSession: () => void;
  resetSession: () => void;
}

const initialState: QuizSession = { questions: [], currentIndex: 0, answers: {}, results: {}, isFinished: false, startTime: 0 };

export const useQuizStore = create<QuizSession & QuizActions>()((set, get) => ({
  ...initialState,
  startSession: (questions) => set({ questions, currentIndex: 0, answers: {}, results: {}, isFinished: false, startTime: Date.now() }),
  answerQuestion: (questionId, answer, isCorrect, quality) => set((s) => ({ answers: { ...s.answers, [questionId]: answer }, results: { ...s.results, [questionId]: { isCorrect, quality } } })),
  nextQuestion: () => { const { currentIndex, questions } = get(); if (currentIndex < questions.length - 1) set({ currentIndex: currentIndex + 1 }); },
  previousQuestion: () => { const { currentIndex } = get(); if (currentIndex > 0) set({ currentIndex: currentIndex - 1 }); },
  finishSession: () => set({ isFinished: true }),
  resetSession: () => set(initialState),
}));
