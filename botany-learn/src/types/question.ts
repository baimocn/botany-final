export type QuestionType =
  | 'definition'
  | 'fill-blank'
  | 'choice'
  | 'true-false'
  | 'diagram'
  | 'short-answer'
  | 'analysis';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface QuestionOption {
  label: string;
  text: string;
  isCorrect: boolean;
}

export interface Blank {
  position: number;
  acceptedAnswers: string[];
}

export interface Question {
  id: string;
  type: QuestionType;
  chapter: number;
  knowledgePoints: string[];
  difficulty: Difficulty;
  question: string;
  answer: string;
  explanation?: string;
  options?: QuestionOption[];
  blanks?: Blank[];
  isTrue?: boolean;
  correction?: string;
  source?: string;
  tags: string[];
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  'definition': '名词解释',
  'fill-blank': '填空题',
  'choice': '选择题',
  'true-false': '判断与改错',
  'diagram': '图解题',
  'short-answer': '简答题',
  'analysis': '材料分析题',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

export const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: 'text-emerald-600 bg-emerald-50',
  medium: 'text-amber-600 bg-amber-50',
  hard: 'text-red-600 bg-red-50',
};
