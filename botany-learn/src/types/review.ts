export interface ReviewCard {
  questionId: string;
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewDate: string;
  lastReviewDate: string;
  reviewHistory: { date: string; quality: number; responseTime: number }[];
}

export interface ErrorBookEntry {
  questionId: string;
  userAnswer: string;
  correctAnswer: string;
  timestamp: string;
  chapter: number;
  knowledgePoints: string[];
  questionType: string;
  timesCorrect: number;
  timesIncorrect: number;
  isMastered: boolean;
  consecutiveCorrect: number;
}

export function createReviewCard(questionId: string): ReviewCard {
  const today = new Date().toISOString().split('T')[0];
  return {
    questionId,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReviewDate: today,
    lastReviewDate: today,
    reviewHistory: [],
  };
}
