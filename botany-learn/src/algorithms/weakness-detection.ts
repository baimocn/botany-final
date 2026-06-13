import type { UserProgress } from '../types/progress';
import type { ErrorBookEntry } from '../types/review';
import { chapters as chapterData } from '../data/chapters';

export interface WeaknessProfile {
  chapter: number;
  chapterName: string;
  mastery: number;
  weakKnowledgePoints: { name: string; mastery: number; errorCount: number }[];
  recommendedAction: 'review' | 'practice' | 'exam' | 'mastered';
}

export function analyzeWeaknesses(progress: UserProgress, errorBook: ErrorBookEntry[]): WeaknessProfile[] {
  const profiles: WeaknessProfile[] = [];
  for (const [idx, cp] of Object.entries(progress.chapters)) {
    const ci = Number(idx);
    const errors = errorBook.filter(e => e.chapter === ci && !e.isMastered);
    const accuracy = cp.attemptedCount > 0 ? cp.correctCount / cp.attemptedCount : 0;
    const weakKPs = Object.entries(cp.knowledgePointMastery)
      .filter(([, m]) => m < 70)
      .map(([name, mastery]) => ({ name, mastery, errorCount: errors.filter(e => e.knowledgePoints.includes(name)).length }))
      .sort((a, b) => a.mastery - b.mastery);
    const overall = Math.min(100, Math.round(accuracy * 50 + (cp.attemptedCount > 0 ? 30 : 0) + Math.max(0, 20 - errors.length * 5)));
    profiles.push({
      chapter: ci,
      chapterName: chapterData[ci]?.title || `第${ci}章`,
      mastery: overall,
      weakKnowledgePoints: weakKPs,
      recommendedAction: overall >= 80 ? 'mastered' : accuracy < 0.4 ? 'review' : weakKPs.length > 3 ? 'practice' : 'exam',
    });
  }
  return profiles.sort((a, b) => a.mastery - b.mastery);
}
