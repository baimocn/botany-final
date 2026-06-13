import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReviewCard } from '../types/review';
import { createReviewCard } from '../types/review';
import { computeNextReviewDate, computeReviewQueue, qualityFromSelfRating } from '../algorithms/spaced-repetition';

interface ReviewState {
  cards: Record<string, ReviewCard>;
  addCard: (questionId: string) => void;
  reviewCard: (questionId: string, rating: '不会' | '模糊' | '熟练') => void;
  getDueCards: () => ReviewCard[];
}

export const useReviewStore = create<ReviewState>()(persist(
  (set, get) => ({
    cards: {},
    addCard: (questionId) => set((s) => s.cards[questionId] ? s : { cards: { ...s.cards, [questionId]: createReviewCard(questionId) } }),
    reviewCard: (questionId, rating) => {
      const quality = qualityFromSelfRating(rating);
      set((s) => { const card = s.cards[questionId]; if (!card) return s; return { cards: { ...s.cards, [questionId]: computeNextReviewDate(card, quality) } }; });
    },
    getDueCards: () => computeReviewQueue(Object.values(get().cards)),
  }),
  { name: 'botany-review' }
));
