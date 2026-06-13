import { useState } from 'react';
import { useErrorBookStore } from '../store/useErrorBookStore';
import { useReviewStore } from '../store/useReviewStore';
import { allQuestions } from '../data/questions';
import { chapters } from '../data/chapters';
import { QUESTION_TYPE_LABELS, type QuestionType } from '../types/question';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { AlertCircle, CheckCircle, XCircle, BookMarked, Trash2, Eye, EyeOff, Filter } from 'lucide-react';

export function ErrorBook() {
  const { entries, recordRetry, markMastered, removeEntry } = useErrorBookStore();
  const addReviewCard = useReviewStore((s) => s.addCard);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterChapter, setFilterChapter] = useState<number | null>(null);
  const [showMastered, setShowMastered] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = entries.filter((e) => {
    if (!showMastered && e.isMastered) return false;
    if (filterChapter !== null && e.chapter !== filterChapter) return false;
    return true;
  });

  const unmastered = entries.filter((e) => !e.isMastered);
  const mastered = entries.filter((e) => e.isMastered);
  const masteryRate = entries.length > 0 ? Math.round((mastered.length / entries.length) * 100) : 0;

  const getQuestion = (id: string) => allQuestions.find((q) => q.id === id);

  const handleRetry = (questionId: string, isCorrect: boolean) => {
    recordRetry(questionId, isCorrect);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle className="text-red-500" size={20} />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">错题本</h2>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <Filter size={18} className="text-gray-500" />
        </button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 text-center">
          <div className="text-xl font-bold text-red-500">{unmastered.length}</div>
          <div className="text-xs text-gray-500">未掌握</div>
        </Card>
        <Card className="p-3 text-center">
          <div className="text-xl font-bold text-emerald-500">{mastered.length}</div>
          <div className="text-xs text-gray-500">已掌握</div>
        </Card>
        <Card className="p-3 text-center">
          <div className="text-xl font-bold text-primary-600">{masteryRate}%</div>
          <div className="text-xs text-gray-500">掌握率</div>
        </Card>
      </div>

      {/* 筛选 */}
      {showFilters && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">显示已掌握</span>
            <button
              onClick={() => setShowMastered(!showMastered)}
              className={`w-12 h-6 rounded-full transition-colors ${showMastered ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${showMastered ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">按章节筛选</span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <button onClick={() => setFilterChapter(null)} className={`px-2 py-1 rounded text-xs ${filterChapter === null ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700'}`}>全部</button>
              {chapters.map((ch) => (
                <button key={ch.index} onClick={() => setFilterChapter(ch.index)} className={`px-2 py-1 rounded text-xs ${filterChapter === ch.index ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>{ch.shortTitle}</button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* 错题列表 */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <CheckCircle className="mx-auto text-emerald-500 mb-3" size={48} />
          <p className="text-gray-500 dark:text-gray-400">暂无错题，继续加油！</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => {
            const question = getQuestion(entry.questionId);
            if (!question) return null;
            const isExpanded = expandedId === entry.questionId;

            return (
              <Card key={entry.questionId} className="p-4 overflow-hidden">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="primary">{QUESTION_TYPE_LABELS[entry.questionType as QuestionType]}</Badge>
                      <Badge>{chapters[entry.chapter]?.shortTitle}</Badge>
                      {entry.isMastered && <Badge variant="success">已掌握</Badge>}
                      <span className="text-xs text-gray-400">重做{entry.timesCorrect + entry.timesIncorrect}次</span>
                    </div>
                    <p className="text-sm text-gray-800 dark:text-gray-200 line-clamp-2">
                      {question.question.length > 80 ? question.question.slice(0, 80) + '...' : question.question}
                    </p>
                  </div>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : entry.questionId)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    {isExpanded ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-3">
                    <div className="bg-red-50 rounded-lg p-3 dark:bg-red-900/20">
                      <p className="text-xs font-medium text-red-600 mb-1">我的答案</p>
                      <p className="text-sm text-gray-800 dark:text-gray-200">{entry.userAnswer || '（未作答）'}</p>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-3 dark:bg-emerald-900/20">
                      <p className="text-xs font-medium text-emerald-600 mb-1">正确答案</p>
                      <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{entry.correctAnswer}</p>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleRetry(entry.questionId, true)} className="flex-1">
                        <CheckCircle size={14} /> 答对了
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleRetry(entry.questionId, false)} className="flex-1">
                        <XCircle size={14} /> 又错了
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => addReviewCard(entry.questionId)} className="flex-1">
                        <BookMarked size={14} /> 加入复习
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => markMastered(entry.questionId)} className="flex-1">
                        <CheckCircle size={14} /> 标记掌握
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => removeEntry(entry.questionId)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
