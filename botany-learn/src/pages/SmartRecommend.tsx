import { useState } from 'react';
import { useProgressStore } from '../store/useProgressStore';
import { useReviewStore } from '../store/useReviewStore';
import { useErrorBookStore } from '../store/useErrorBookStore';
import { useUserStore } from '../store/useUserStore';
import { allQuestions } from '../data/questions';
import { generateRecommendation } from '../algorithms/recommendation';
import { QuestionCard } from '../components/shared/QuestionCard';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Zap, Target, RefreshCw, ChevronLeft, ChevronRight, Trophy, Sparkles } from 'lucide-react';
import type { Question } from '../types/question';

type Phase = 'home' | 'quiz' | 'summary';

export function SmartRecommend() {
  const [phase, setPhase] = useState<Phase>('home');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, { isCorrect: boolean; quality: number }>>({});
  const [startTime, setStartTime] = useState(0);

  const progress = useProgressStore();
  const reviewCards = useReviewStore((s) => s.cards);
  const addReviewCard = useReviewStore((s) => s.addCard);
  const errorBook = useErrorBookStore((s) => s.entries);
  const examDate = useUserStore((s) => s.examDate);
  const recordAnswer = useProgressStore((s) => s.recordAnswer);

  const startRecommend = () => {
    const recommended = generateRecommendation({
      progress,
      reviewCards: Object.values(reviewCards),
      errorBook,
      allQuestions,
      examDate: examDate || undefined,
      sessionSize: 15,
    });
    if (recommended.length === 0) return;
    setQuestions(recommended);
    setCurrentIndex(0);
    setResults({});
    setStartTime(Date.now());
    setPhase('quiz');
  };

  const handleAnswer = (questionId: string, _answer: string, isCorrect: boolean, quality: number) => {
    const question = questions.find((q) => q.id === questionId)!;
    setResults((prev) => ({ ...prev, [questionId]: { isCorrect, quality } }));
    recordAnswer(questionId, question.chapter, question.type, isCorrect, question.knowledgePoints, 0);
    addReviewCard(questionId);
  };

  if (phase === 'home') {
    const dueCount = useReviewStore.getState().getDueCards().length;
    const weakChapters = Object.entries(progress.chapters)
      .filter(([, c]) => c.attemptedCount > 0 && c.mastery < 60)
      .length;
    const unmasteredErrors = errorBook.filter((e) => !e.isMastered).length;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Sparkles className="text-amber-500" size={20} />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">今日学习计划</h2>
        </div>

        <Card className="p-5 bg-gradient-to-br from-primary-50 to-emerald-50 dark:from-primary-900/20 dark:to-emerald-900/20 border-primary-200 dark:border-primary-800">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">基于你的学习数据，为你定制每日练习</p>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">AI 智能推荐</h3>
        </Card>

        <div className="grid gap-3">
          <Card className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
              <Target className="text-red-500" size={24} />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 dark:text-white">薄弱点强化</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">{weakChapters} 个章节需要加强 · {unmasteredErrors} 道错题待攻克</p>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
              <RefreshCw className="text-blue-500" size={24} />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 dark:text-white">复习回顾</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">今日有 {dueCount} 道题需要复习</p>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
              <Zap className="text-amber-500" size={24} />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 dark:text-white">挑战新题</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">还有 {allQuestions.length - progress.totalQuestionsAttempted} 道题未练习</p>
            </div>
          </Card>
        </div>

        <Button onClick={startRecommend} className="w-full py-3 text-base" size="lg">
          <Sparkles size={18} /> 一键开始推荐练习
        </Button>
      </div>
    );
  }

  if (phase === 'quiz') {
    const question = questions[currentIndex];
    const progressPct = Object.keys(results).length / questions.length;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">智能推荐练习</span>
          <span className="text-sm text-gray-500">{currentIndex + 1}/{questions.length}</span>
        </div>

        <div className="bg-gray-200 rounded-full h-2 dark:bg-gray-700">
          <div className="bg-amber-500 h-2 rounded-full transition-all" style={{ width: `${progressPct * 100}%` }} />
        </div>

        <QuestionCard question={question} onAnswer={handleAnswer} isReviewMode={true} />

        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))} disabled={currentIndex === 0} className="flex-1">
            <ChevronLeft size={16} /> 上一题
          </Button>
          {currentIndex < questions.length - 1 ? (
            <Button onClick={() => setCurrentIndex((i) => i + 1)} className="flex-1">
              下一题 <ChevronRight size={16} />
            </Button>
          ) : (
            <Button onClick={() => setPhase('summary')} variant="primary" className="flex-1">
              <Trophy size={16} /> 完成
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Summary
  const totalAnswered = Object.keys(results).length;
  const correctCount = Object.values(results).filter((r) => r.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
  const timeSpent = Math.round((Date.now() - startTime) / 1000);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Trophy className="mx-auto text-amber-500 mb-2" size={48} />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">今日练习完成！</h2>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-primary-600">{totalAnswered}</div>
          <div className="text-xs text-gray-500">总题数</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-emerald-600">{accuracy}%</div>
          <div className="text-xs text-gray-500">正确率</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-amber-600">{Math.floor(timeSpent / 60)}:{String(timeSpent % 60).padStart(2, '0')}</div>
          <div className="text-xs text-gray-500">用时</div>
        </Card>
      </div>

      <Button onClick={() => setPhase('home')} variant="secondary" className="w-full">
        返回推荐首页
      </Button>
    </div>
  );
}
