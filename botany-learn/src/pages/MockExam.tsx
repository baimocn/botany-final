import { useState, useEffect, useRef } from 'react';
import { allQuestions } from '../data/questions';
import { useProgressStore } from '../store/useProgressStore';
import { QuestionCard } from '../components/shared/QuestionCard';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GraduationCap, Clock, ChevronLeft, ChevronRight, Trophy } from 'lucide-react';
import type { Question, QuestionType } from '../types/question';
import { QUESTION_TYPE_LABELS } from '../types/question';
import { shuffle, randomSubset } from '../utils/random';

type ExamPhase = 'config' | 'exam' | 'result';

interface ExamConfig {
  definitions: number;
  fillBlanks: number;
  choices: number;
  trueFalse: number;
  diagrams: number;
  shortAnswers: number;
  analyses: number;
  timeMinutes: number;
}

const defaultConfig: ExamConfig = {
  definitions: 5,
  fillBlanks: 5,
  choices: 10,
  trueFalse: 5,
  diagrams: 1,
  shortAnswers: 2,
  analyses: 1,
  timeMinutes: 120,
};

export function MockExam() {
  const [phase, setPhase] = useState<ExamPhase>('config');
  const [config, setConfig] = useState<ExamConfig>(defaultConfig);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, { isCorrect: boolean; quality: number }>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [startTime, setStartTime] = useState(0);
  const addExamRecord = useProgressStore((s) => s.addExamRecord);
  const recordAnswer = useProgressStore((s) => s.recordAnswer);

  const generateExam = (): Question[] => {
    const byType = (type: QuestionType) => shuffle(allQuestions.filter((q) => q.type === type));
    const exam: Question[] = [
      ...randomSubset(byType('definition'), config.definitions),
      ...randomSubset(byType('fill-blank'), config.fillBlanks),
      ...randomSubset(byType('choice'), config.choices),
      ...randomSubset(byType('true-false'), config.trueFalse),
      ...randomSubset(byType('diagram'), config.diagrams),
      ...randomSubset(byType('short-answer'), config.shortAnswers),
      ...randomSubset(byType('analysis'), config.analyses),
    ];
    return exam;
  };

  const startExam = () => {
    const exam = generateExam();
    setQuestions(exam);
    setCurrentIndex(0);
    setResults({});
    setTimeLeft(config.timeMinutes * 60);
    setStartTime(Date.now());
    setPhase('exam');
  };

  useEffect(() => {
    if (phase === 'exam' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [phase]);

  const handleAnswer = (questionId: string, _answer: string, isCorrect: boolean, quality: number) => {
    const question = questions.find((q) => q.id === questionId)!;
    setResults((prev) => ({ ...prev, [questionId]: { isCorrect, quality } }));
    recordAnswer(questionId, question.chapter, question.type, isCorrect, question.knowledgePoints, 0);
  };

  const finishExam = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const totalQuestions = questions.length;
    const correctAnswers = Object.values(results).filter((r) => r.isCorrect).length;
    const timeSpentSeconds = Math.round((Date.now() - startTime) / 1000);
    const score = Math.round((correctAnswers / totalQuestions) * 100);

    addExamRecord({
      id: `exam-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      score,
      totalQuestions,
      correctAnswers,
      timeSpentSeconds,
      chapterBreakdown: {},
      questionResults: questions.map((q) => ({
        questionId: q.id,
        isCorrect: results[q.id]?.isCorrect || false,
        timeSpentSeconds: 0,
        userAnswer: results[q.id]?.quality.toString() || '',
      })),
    });
    setPhase('result');
  };

  if (phase === 'config') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <GraduationCap className="text-primary-600" size={20} />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">模拟考试</h2>
        </div>

        <Card className="p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">考试配置</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">按大纲标准配比，共100分</p>
          <div className="space-y-3">
            {([
              { key: 'definitions', label: '名词解释（每题2分）', default: 5 },
              { key: 'fillBlanks', label: '填空题（每空1分）', default: 5 },
              { key: 'choices', label: '选择题（每题2分）', default: 10 },
              { key: 'trueFalse', label: '判断题（每题2分）', default: 5 },
              { key: 'diagrams', label: '图解题（每题10分）', default: 1 },
              { key: 'shortAnswers', label: '简答题（每题15分）', default: 2 },
              { key: 'analyses', label: '材料分析题（每题10分）', default: 1 },
            ] as const).map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                <select
                  value={config[key as keyof ExamConfig] as number}
                  onChange={(e) => setConfig({ ...config, [key]: Number(e.target.value) })}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            ))}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">考试时间（分钟）</span>
              <select
                value={config.timeMinutes}
                onChange={(e) => setConfig({ ...config, timeMinutes: Number(e.target.value) })}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                {[60, 90, 120, 150].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <Button onClick={startExam} className="w-full py-3 text-base" size="lg">
          开始考试
        </Button>
      </div>
    );
  }

  if (phase === 'exam') {
    const question = questions[currentIndex];
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const progress = Object.keys(results).length / questions.length;

    return (
      <div className="space-y-4">
        {/* 计时器和进度 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={16} className={timeLeft < 300 ? 'text-red-500' : 'text-gray-500'} />
            <span className={`font-mono text-lg font-bold ${timeLeft < 300 ? 'text-red-500' : 'text-gray-700 dark:text-gray-300'}`}>
              {minutes}:{String(seconds).padStart(2, '0')}
            </span>
          </div>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {Object.keys(results).length}/{questions.length} 已答
          </span>
        </div>

        <div className="bg-gray-200 rounded-full h-2 dark:bg-gray-700">
          <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${progress * 100}%` }} />
        </div>

        {/* 题号导航 */}
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(i)}
              className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                i === currentIndex
                  ? 'bg-primary-600 text-white'
                  : results[q.id]
                  ? results[q.id].isCorrect
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/30'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
              }`}
            >
              {i + 1}
            </button>
          ))}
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
            <Button onClick={finishExam} variant="primary" className="flex-1">
              <Trophy size={16} /> 交卷
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Result phase
  const totalAnswered = Object.keys(results).length;
  const correctCount = Object.values(results).filter((r) => r.isCorrect).length;
  const score = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
  const timeSpent = Math.round((Date.now() - startTime) / 1000);

  const typeBreakdown: Record<string, { total: number; correct: number }> = {};
  questions.forEach((q) => {
    if (!typeBreakdown[q.type]) typeBreakdown[q.type] = { total: 0, correct: 0 };
    typeBreakdown[q.type].total += 1;
    if (results[q.id]?.isCorrect) typeBreakdown[q.type].correct += 1;
  });

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Trophy className="mx-auto text-amber-500 mb-2" size={48} />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">考试结束！</h2>
      </div>

      <Card className="p-6 text-center">
        <div className="text-5xl font-bold text-primary-600 mb-2">{score}分</div>
        <p className="text-gray-500 dark:text-gray-400">
          答对 {correctCount}/{totalAnswered} 题 · 用时 {Math.floor(timeSpent / 60)}分{timeSpent % 60}秒
        </p>
      </Card>

      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">各题型得分</h3>
        <div className="space-y-2">
          {Object.entries(typeBreakdown).map(([type, data]) => (
            <div key={type} className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">{QUESTION_TYPE_LABELS[type as QuestionType]}</span>
              <div className="flex items-center gap-2">
                <div className="w-24 bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                  <div
                    className={`h-2 rounded-full ${data.correct / data.total >= 0.6 ? 'bg-emerald-500' : 'bg-red-400'}`}
                    style={{ width: `${(data.correct / data.total) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-12 text-right">
                  {data.correct}/{data.total}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Button onClick={() => setPhase('config')} variant="secondary" className="w-full">
        再来一次考试
      </Button>
    </div>
  );
}
