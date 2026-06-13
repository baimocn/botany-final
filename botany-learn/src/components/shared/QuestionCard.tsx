import { useState } from 'react';
import type { Question } from '../../types/question';
import { QUESTION_TYPE_LABELS, DIFFICULTY_LABELS, DIFFICULTY_COLORS } from '../../types/question';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CheckCircle, XCircle } from 'lucide-react';

interface Props {
  question: Question;
  onAnswer: (questionId: string, answer: string, isCorrect: boolean, quality: number) => void;
  showResult?: boolean;
  isReviewMode?: boolean;
}

export function QuestionCard({ question, onAnswer, isReviewMode = false }: Props) {
  const [userAnswer, setUserAnswer] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const handleSubmit = () => {
    if (question.type === 'choice') {
      const correct = selectedOptions.sort().join(',') === question.options?.filter(o => o.isCorrect).map(o => o.label).sort().join(',');
      setIsCorrect(correct); setAnswered(true);
      onAnswer(question.id, selectedOptions.join(','), correct, correct ? 4 : 1);
    } else if (question.type === 'true-false') {
      const correct = userAnswer === (question.isTrue ? 'true' : 'false');
      setIsCorrect(correct); setAnswered(true);
      onAnswer(question.id, userAnswer, correct, correct ? 4 : 1);
    } else if (question.type === 'fill-blank') {
      const answers = userAnswer.split('|').map(a => a.trim().toLowerCase());
      const correct = question.blanks?.every((blank, i) => blank.acceptedAnswers.some(a => a.toLowerCase() === answers[i])) ?? false;
      setIsCorrect(correct); setAnswered(true);
      onAnswer(question.id, userAnswer, correct, correct ? 4 : 1);
    } else {
      setShowAnswer(true);
    }
  };

  const handleSelfRate = (rating: '不会' | '模糊' | '熟练') => {
    const quality = rating === '不会' ? 1 : rating === '模糊' ? 3 : 5;
    setAnswered(true); setIsCorrect(rating !== '不会');
    onAnswer(question.id, userAnswer, rating !== '不会', quality);
  };

  const toggleOption = (label: string) => {
    if (answered) return;
    setSelectedOptions(prev => prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm dark:bg-gray-800 dark:border-gray-700">
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <Badge variant="primary">{QUESTION_TYPE_LABELS[question.type]}</Badge>
        <span className={`text-xs px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[question.difficulty]}`}>{DIFFICULTY_LABELS[question.difficulty]}</span>
        {question.knowledgePoints.map(kp => <Badge key={kp}>{kp}</Badge>)}
      </div>
      <div className="text-base text-gray-800 dark:text-gray-200 leading-relaxed mb-4 whitespace-pre-wrap">{question.question}</div>

      {!answered && (
        <div className="space-y-3">
          {question.type === 'choice' && question.options && (
            <div className="space-y-2">
              {question.options.map(opt => (
                <button key={opt.label} onClick={() => toggleOption(opt.label)} className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${selectedOptions.includes(opt.label) ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 hover:border-gray-300 dark:border-gray-600'}`}>
                  <span className="font-semibold mr-2">{opt.label}.</span>{opt.text}
                </button>
              ))}
            </div>
          )}
          {question.type === 'true-false' && (
            <div className="flex gap-3">
              {[{v:'true',l:'正确 ✓'},{v:'false',l:'错误 ✗'}].map(({v,l}) => (
                <button key={v} onClick={() => setUserAnswer(v)} className={`flex-1 py-3 rounded-lg border-2 font-medium transition-all ${userAnswer === v ? (v==='true'?'border-emerald-500 bg-emerald-50 text-emerald-700':'border-red-500 bg-red-50 text-red-700') : 'border-gray-200 dark:border-gray-600'}`}>{l}</button>
              ))}
            </div>
          )}
          {question.type === 'fill-blank' && <input type="text" value={userAnswer} onChange={e => setUserAnswer(e.target.value)} placeholder="多个空用 | 分隔" className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />}
          {['definition','short-answer','diagram','analysis'].includes(question.type) && (
            <textarea value={userAnswer} onChange={e => setUserAnswer(e.target.value)} placeholder="输入你的答案..." rows={4} className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          )}
          <Button onClick={handleSubmit} className="w-full" disabled={
            (question.type === 'choice' && selectedOptions.length === 0) ||
            (question.type === 'true-false' && !userAnswer) ||
            (question.type === 'fill-blank' && !userAnswer.trim())
          }>提交答案</Button>
        </div>
      )}

      {(answered || showAnswer) && (
        <div className="mt-4 space-y-3">
          {answered && !['definition','short-answer','diagram','analysis'].includes(question.type) && (
            <div className={`flex items-center gap-2 p-3 rounded-lg ${isCorrect ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20' : 'bg-red-50 text-red-700 dark:bg-red-900/20'}`}>
              {isCorrect ? <CheckCircle size={20}/> : <XCircle size={20}/>}
              <span className="font-medium">{isCorrect ? '回答正确！' : '回答错误'}</span>
            </div>
          )}
          <button onClick={() => setShowAnswer(!showAnswer)} className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400">
            {showAnswer ? '隐藏答案' : '查看参考答案'}
          </button>
          {showAnswer && (
            <div className="bg-gray-50 rounded-lg p-4 dark:bg-gray-700/50">
              <h4 className="font-semibold text-sm text-gray-500 dark:text-gray-400 mb-2">参考答案</h4>
              <div className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">{question.answer}</div>
              {question.explanation && <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600"><h4 className="font-semibold text-sm text-amber-600 mb-1">💡 解析</h4><p className="text-sm text-gray-700 dark:text-gray-300">{question.explanation}</p></div>}
            </div>
          )}
          {showAnswer && isReviewMode && !answered && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">自我评估：</p>
              <div className="flex gap-2">
                {(['不会','模糊','熟练'] as const).map(r => (
                  <Button key={r} variant={r==='不会'?'danger':r==='模糊'?'secondary':'primary'} onClick={() => handleSelfRate(r)} className="flex-1">{r}</Button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
