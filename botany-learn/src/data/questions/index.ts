import { definitionQuestions } from './definition';
import { fillBlankQuestions } from './fill-blank';
import { choiceQuestions } from './choice';
import { trueFalseQuestions } from './true-false';
import { diagramQuestions } from './diagram';
import { shortAnswerQuestions } from './short-answer';
import { analysisQuestions } from './analysis';
import type { Question, QuestionType } from '../../types/question';

export const allQuestions: Question[] = [
  ...definitionQuestions,
  ...fillBlankQuestions,
  ...choiceQuestions,
  ...trueFalseQuestions,
  ...diagramQuestions,
  ...shortAnswerQuestions,
  ...analysisQuestions,
];

export function getQuestionsByType(type: QuestionType): Question[] {
  return allQuestions.filter(q => q.type === type);
}

export function getQuestionsByChapter(chapter: number): Question[] {
  return allQuestions.filter(q => q.chapter === chapter);
}

export function getQuestionsByFilter(types: QuestionType[], chapters: number[], difficulties?: string[]): Question[] {
  return allQuestions.filter(q => {
    if (types.length > 0 && !types.includes(q.type)) return false;
    if (chapters.length > 0 && !chapters.includes(q.chapter)) return false;
    if (difficulties && difficulties.length > 0 && !difficulties.includes(q.difficulty)) return false;
    return true;
  });
}
