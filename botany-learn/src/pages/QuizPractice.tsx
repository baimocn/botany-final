import { useState } from 'react';
import { getQuestionsByFilter } from '../data/questions';
import { QUESTION_TYPE_LABELS, type QuestionType, type Question } from '../types/question';
import { useProgressStore } from '../store/useProgressStore';
import { useReviewStore } from '../store/useReviewStore';
import { useErrorBookStore } from '../store/useErrorBookStore';
import { QuestionCard } from '../components/shared/QuestionCard';
import { ChapterFilter } from '../components/shared/ChapterFilter';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Brain, ChevronLeft, ChevronRight, RotateCcw, Trophy } from 'lucide-react';

type Phase = 'config' | 'quiz' | 'summary';

export function QuizPractice() {
  const [phase, setPhase] = useState<Phase>('config');
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([]);
  const [selectedChapters, setSelectedChapters] = useState<number[]>([]);
  const [questionCount, setQuestionCount] = useState(10);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, { isCorrect: boolean; quality: number }>>({});
  const [startTime, setStartTime] = useState(0);

  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const reviewCard = useReviewStore((s) => s.reviewCard);
  const addReviewCard = useReviewStore((s) => s.addCard);
  const addErrorEntry = useErrorBookStore((s) => s.addEntry);

  const typeOptions: QuestionType[] = ['definition', 'fill-blank', 'choice', 'true-false', 'diagram', 'short-answer', 'analysis'];

  const startQuiz = () => {
    const filtered = getQuestionsByFilter(
      selectedTypes.length > 0 ? selectedTypes : typeOptions,
      selectedChapters
    );
    const shuffled = [...filtered].sort(() => Math.random() - 0.5).slice(0, questionCount);
    if (shuffled.length === 0) return;
    setQuestions(shuffled);
    setCurrentIndex(0);
    setResults({});
    setStartTime(Date.now());
    setPhase('quiz');
  };

  const handleAnswer = (questionId: string, answer: string, isCorrect: boolean, quality: number) => {
    const question = questions.find((q) => q.id === questionId)!;
    setResults((prev) => ({ ...prev, [questionId]: { isCorrect, quality } }));
    recordAnswer(questionId, question.chapter, question.type, isCorrect, question.knowledgePoints, 0);
    addReviewCard(questionId);
    addErrorEntry({
      questionId,
      userAnswer: answer,
      correctAnswer: question.answer,
      timestamp: new Date().toISOString(),
      chapter: question.chapter,
      knowledgePoints: question.knowledgePoints,
      questionType: question.type,
    });
  };

  const finishQuiz = () => {
    // 记录所有已答题目到间隔复习
    Object.entries(results).forEach(([qId, r]) => {
      reviewCard(qId, r.quality >= 3 ? '熟练' : r.quality >= 2 ? '模糊' : '不会');
    });
    setPhase('summary');
  };

  if (phase === 'config') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Brain className="text-primary-600" size={20} />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">题库练习</h2>
        </div>

        <Card className="p-5 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">选择题型</h3>
          <div className="flex flex-wrap gap-2">
            {typeOptions.map((t) => (
              <button
                key={t}
                onClick={() =>
                  setSelectedTypes((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])
                }
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  selectedTypes.includes(t)
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'
                }`}
              >
                {QUESTION_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">选择章节</h3>
          <ChapterFilter selected={selectedChapters} onChange={setSelectedChapters} />
        </Card>

        <Card className="p-5 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">题目数量</h3>
          <div className="flex gap-2">
            {[10, 20, 30].map((n) => (
              <button
                key={n}
                onClick={() => setQuestionCount(n)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  questionCount === n
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                }`}
              >
                {n} 题
              </button>
            ))}
          </div>
        </Card>

        <Button onClick={startQuiz} className="w-full py-3 text-base" size="lg">
          开始练习
        </Button>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          共 {getQuestionsByFilter(selectedTypes.length > 0 ? selectedTypes : typeOptions, selectedChapters).length} 道题可选
        </p>
      </div>
    );
  }

  if (phase === 'quiz') {
    const question = questions[currentIndex];
    const progress = Object.keys(results).length / questions.length;

    return (
      <div className="space-y-4">
        {/* 进度条 */}
        <div className="bg-gray-200 rounded-full h-2 dark:bg-gray-700">
          <div
            className="bg-primary-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>{currentIndex + 1} / {questions.length}</span>
          <span>{Math.round(progress * 100)}%</span>
        </div>

        <QuestionCard
          question={question}
          onAnswer={handleAnswer}
          isReviewMode={true}
        />

        {/* 导航按钮 */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="flex-1"
          >
            <ChevronLeft size={16} /> 上一题
          </Button>
          {currentIndex < questions.length - 1 ? (
            <Button onClick={() => setCurrentIndex((i) => i + 1)} className="flex-1">
              下一题 <ChevronRight size={16} />
            </Button>
          ) : (
            <Button onClick={finishQuiz} className="flex-1" variant="primary">
              <Trophy size={16} /> 完成练习
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Summary phase
  const totalAnswered = Object.keys(results).length;
  const correctCount = Object.values(results).filter((r) => r.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
  const timeSpent = Math.round((Date.now() - startTime) / 1000);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Trophy className="text-amber-500" size={24} />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">练习完成！</h2>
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

      {/* 薄弱知识点 */}
      {accuracy < 80 && (
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">📋 需要加强的知识点</h3>
          <div className="flex flex-wrap gap-2">
            {questions
              .filter((q) => results[q.id] && !results[q.id].isCorrect)
              .flatMap((q) => q.knowledgePoints)
              .filter((v, i, a) => a.indexOf(v) === i)
              .map((kp) => (
                <Badge key={kp} variant="warning">{kp}</Badge>
              ))}
          </div>
        </Card>
      )}

      <Button onClick={() => setPhase('config')} variant="secondary" className="w-full">
        <RotateCcw size={16} /> 再来一轮
      </Button>
    </div>
  );
}
