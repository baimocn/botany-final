import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserProgress } from '../types/progress';
import type { QuestionType } from '../types/question';
import { createEmptyProgress } from '../types/progress';
import { today, daysBetween } from '../utils/date';

interface ProgressActions {
  recordAnswer: (questionId: string, chapter: number, type: QuestionType, isCorrect: boolean, knowledgePoints: string[], minutes: number) => void;
  addExamRecord: (record: UserProgress['examHistory'][0]) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<UserProgress & ProgressActions>()(persist(
  (set) => ({
    ...createEmptyProgress(),
    recordAnswer: (_questionId, chapter, type, isCorrect, knowledgePoints, minutes) => {
      set((state) => {
        const todayStr = today();
        const chapters = { ...state.chapters };
        const cp = { ...chapters[chapter] };
        cp.attemptedCount += 1;
        if (isCorrect) cp.correctCount += 1;
        cp.lastStudied = todayStr;
        cp.mastery = cp.attemptedCount > 0 ? Math.round((cp.correctCount / cp.attemptedCount) * 100) : 0;
        const kpm = { ...cp.knowledgePointMastery };
        knowledgePoints.forEach(kp => { const prev = kpm[kp] || 0; kpm[kp] = isCorrect ? Math.min(100, prev + 10) : Math.max(0, prev - 15); });
        cp.knowledgePointMastery = kpm;
        chapters[chapter] = cp;
        const dailyStats = { ...state.dailyStats };
        const dayStat = dailyStats[todayStr] || { attempted: 0, correct: 0, minutes: 0 };
        dayStat.attempted += 1; if (isCorrect) dayStat.correct += 1; dayStat.minutes += minutes;
        dailyStats[todayStr] = dayStat;
        const questionTypeStats = { ...state.questionTypeStats };
        const qtStat = { ...questionTypeStats[type] };
        qtStat.attempted += 1; if (isCorrect) qtStat.correct += 1;
        questionTypeStats[type] = qtStat;
        const lastDate = state.lastStudyDate;
        const streakDays = lastDate ? daysBetween(lastDate, todayStr) : 999;
        let currentStreak = state.currentStreak;
        if (streakDays === 1) currentStreak += 1;
        else if (streakDays > 1) currentStreak = 1;
        else if (streakDays === 0) currentStreak = state.currentStreak || 1;
        return { chapters, dailyStats, questionTypeStats, totalQuestionsAttempted: state.totalQuestionsAttempted + 1, totalCorrect: state.totalCorrect + (isCorrect ? 1 : 0), currentStreak, longestStreak: Math.max(state.longestStreak, currentStreak), lastStudyDate: todayStr, totalStudyTimeMinutes: state.totalStudyTimeMinutes + minutes };
      });
    },
    addExamRecord: (record) => set((s) => ({ examHistory: [...s.examHistory, record] })),
    resetProgress: () => set(createEmptyProgress()),
  }),
  { name: 'botany-progress' }
));
