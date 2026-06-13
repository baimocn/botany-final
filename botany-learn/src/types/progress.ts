import type { QuestionType } from './question';

export interface ChapterProgress {
  chapterIndex: number;
  mastery: number;
  correctCount: number;
  attemptedCount: number;
  lastStudied: string;
  knowledgePointMastery: Record<string, number>;
}

export interface ExamRecord {
  id: string;
  date: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeSpentSeconds: number;
  chapterBreakdown: Record<number, { correct: number; total: number }>;
  questionResults: {
    questionId: string;
    isCorrect: boolean;
    timeSpentSeconds: number;
    userAnswer: string;
  }[];
}

export interface UserProgress {
  chapters: Record<number, ChapterProgress>;
  totalQuestionsAttempted: number;
  totalCorrect: number;
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string;
  totalStudyTimeMinutes: number;
  examHistory: ExamRecord[];
  dailyStats: Record<string, { attempted: number; correct: number; minutes: number }>;
  questionTypeStats: Record<QuestionType, { attempted: number; correct: number }>;
}

export function createEmptyProgress(): UserProgress {
  const chapters: Record<number, ChapterProgress> = {};
  for (let i = 0; i <= 13; i++) {
    chapters[i] = {
      chapterIndex: i,
      mastery: 0,
      correctCount: 0,
      attemptedCount: 0,
      lastStudied: '',
      knowledgePointMastery: {},
    };
  }
  const types: QuestionType[] = ['definition','fill-blank','choice','true-false','diagram','short-answer','analysis'];
  const questionTypeStats = {} as Record<QuestionType, { attempted: number; correct: number }>;
  types.forEach(t => { questionTypeStats[t] = { attempted: 0, correct: 0 }; });
  return {
    chapters,
    totalQuestionsAttempted: 0,
    totalCorrect: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastStudyDate: '',
    totalStudyTimeMinutes: 0,
    examHistory: [],
    dailyStats: {},
    questionTypeStats,
  };
}
