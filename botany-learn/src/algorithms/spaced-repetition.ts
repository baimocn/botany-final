import type { ReviewCard } from '../types/review';
import { today, addDays, daysBetween } from '../utils/date';

export function sm2(quality: number, card: ReviewCard): { easeFactor: number; interval: number; repetitions: number } {
  let { easeFactor, interval, repetitions } = card;
  if (quality >= 3) {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 3;
    else interval = Math.round(interval * easeFactor);
    repetitions += 1;
  } else {
    repetitions = 0;
    interval = 1;
  }
  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;
  return { easeFactor, interval, repetitions };
}

export function computeNextReviewDate(card: ReviewCard, quality: number): ReviewCard {
  const result = sm2(quality, card);
  return {
    ...card,
    ...result,
    nextReviewDate: addDays(today(), result.interval),
    lastReviewDate: today(),
    reviewHistory: [...card.reviewHistory, { date: today(), quality, responseTime: 0 }],
  };
}

export function computeReviewQueue(cards: ReviewCard[]): ReviewCard[] {
  const todayStr = today();
  return cards
    .filter(card => card.nextReviewDate <= todayStr)
    .sort((a, b) => {
      const aOver = daysBetween(a.nextReviewDate, todayStr);
      const bOver = daysBetween(b.nextReviewDate, todayStr);
      if (aOver !== bOver) return bOver - aOver;
      return a.easeFactor - b.easeFactor;
    });
}

export function qualityFromSelfRating(rating: '不会' | '模糊' | '熟练'): number {
  switch (rating) { case '不会': return 1; case '模糊': return 3; case '熟练': return 5; }
}
