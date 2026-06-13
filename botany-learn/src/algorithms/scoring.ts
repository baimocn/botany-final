import type { Question, QuestionType } from '../types/question';

export function gradeObjectiveQuestion(question: Question, userAnswer: string): boolean {
  switch (question.type) {
    case 'choice': {
      const correct = question.options?.filter(o => o.isCorrect).map(o => o.label).sort().join(',');
      return userAnswer.trim().toUpperCase() === correct;
    }
    case 'true-false': return userAnswer.toLowerCase() === (question.isTrue ? 'true' : 'false');
    case 'fill-blank': {
      const answers = userAnswer.split('|').map(a => a.trim().toLowerCase());
      return question.blanks?.every((blank, i) => blank.acceptedAnswers.some(a => a.toLowerCase() === answers[i])) ?? false;
    }
    default: return false;
  }
}

export function isObjectiveType(type: QuestionType): boolean {
  return ['choice', 'true-false', 'fill-blank'].includes(type);
}

export function getMasteryLevel(mastery: number): string {
  if (mastery === 0) return '未学习';
  if (mastery < 40) return '薄弱';
  if (mastery < 60) return '一般';
  if (mastery < 80) return '良好';
  return '优秀';
}

export function getMasteryColor(mastery: number): string {
  if (mastery === 0) return 'text-gray-400';
  if (mastery < 40) return 'text-red-500';
  if (mastery < 60) return 'text-amber-500';
  if (mastery < 80) return 'text-emerald-500';
  return 'text-emerald-600';
}

export function getMasteryBgColor(mastery: number): string {
  if (mastery === 0) return 'bg-gray-200';
  if (mastery < 40) return 'bg-red-400';
  if (mastery < 60) return 'bg-amber-400';
  if (mastery < 80) return 'bg-emerald-400';
  return 'bg-emerald-500';
}
