import type { Question } from '../types/question';
import type { ReviewCard } from '../types/review';
import type { ErrorBookEntry } from '../types/review';
import type { UserProgress } from '../types/progress';
import { computeReviewQueue } from './spaced-repetition';
import { shuffle, randomSubset } from '../utils/random';
import { today, daysBetween } from '../utils/date';

export interface RecommendationContext {
  progress: UserProgress;
  reviewCards: ReviewCard[];
  errorBook: ErrorBookEntry[];
  allQuestions: Question[];
  examDate?: string;
  sessionSize: number;
}

export function generateRecommendation(ctx: RecommendationContext): Question[] {
  const { sessionSize = 20 } = ctx;
  const daysToExam = ctx.examDate ? daysBetween(today(), ctx.examDate) : Infinity;
  let w = 0.4, r = 0.3, p = 0.2, nw = 0.1;
  if (daysToExam <= 14) { w = 0.3; r = 0.5; p = 0.15; nw = 0.05; }
  const wc = Math.ceil(sessionSize * w), rc = Math.ceil(sessionSize * r), pc = Math.ceil(sessionSize * p), nc = Math.ceil(sessionSize * nw);
  const all = [
    ...selectWeakness(ctx, wc),
    ...selectReview(ctx, rc),
    ...selectProgressive(ctx, pc),
    ...selectNew(ctx, nc),
  ];
  const seen = new Set<string>();
  return all.filter(q => { if (seen.has(q.id)) return false; seen.add(q.id); return true; }).slice(0, sessionSize);
}

function selectWeakness(ctx: RecommendationContext, count: number): Question[] {
  const weak = Object.entries(ctx.progress.chapters)
    .filter(([, c]) => c.attemptedCount > 0 && c.correctCount / c.attemptedCount < 0.7)
    .sort(([, a], [, b]) => (a.correctCount / Math.max(1, a.attemptedCount)) - (b.correctCount / Math.max(1, b.attemptedCount)))
    .map(([i]) => Number(i));
  if (weak.length === 0) {
    const ids = ctx.errorBook.filter(e => !e.isMastered).map(e => e.questionId);
    return randomSubset(shuffle(ctx.allQuestions.filter(q => ids.includes(q.id))), count);
  }
  return randomSubset(shuffle(ctx.allQuestions.filter(q => weak.includes(q.chapter))), count);
}

function selectReview(ctx: RecommendationContext, count: number): Question[] {
  const due = computeReviewQueue(ctx.reviewCards).slice(0, count).map(c => c.questionId);
  return ctx.allQuestions.filter(q => due.includes(q.id));
}

function selectProgressive(ctx: RecommendationContext, count: number): Question[] {
  return randomSubset(shuffle(ctx.allQuestions.filter(q => q.difficulty === 'hard')), count);
}

function selectNew(ctx: RecommendationContext, count: number): Question[] {
  const attempted = new Set(Object.entries(ctx.progress.chapters).filter(([, c]) => c.attemptedCount > 0).map(([i]) => Number(i)));
  const pool = ctx.allQuestions.filter(q => !attempted.has(q.chapter));
  return randomSubset(shuffle(pool.length > 0 ? pool : ctx.allQuestions), count);
}
