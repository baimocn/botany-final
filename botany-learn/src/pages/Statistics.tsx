import { useProgressStore } from '../store/useProgressStore';
import { useReviewStore } from '../store/useReviewStore';
import { chapters } from '../data/chapters';
import { QUESTION_TYPE_LABELS, type QuestionType } from '../types/question';
import { getMasteryLevel, getMasteryColor, getMasteryBgColor } from '../algorithms/scoring';
import { Card } from '../components/ui/Card';
import { getLastNDays } from '../utils/date';
import { BarChart3, Target, Flame, RefreshCw } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

export function Statistics() {
  const progress = useProgressStore();
  const dueCards = useReviewStore((s) => s.getDueCards());

  const accuracy = progress.totalQuestionsAttempted > 0
    ? Math.round((progress.totalCorrect / progress.totalQuestionsAttempted) * 100)
    : 0;

  // 最近7天数据
  const last7 = getLastNDays(7);
  const trendData = last7.map((date) => {
    const stat = progress.dailyStats[date];
    return {
      date: date.slice(5),
      正确率: stat ? (stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : 0) : 0,
      做题数: stat?.attempted || 0,
    };
  });

  // 题型雷达图数据
  const typeLabels: QuestionType[] = ['definition', 'fill-blank', 'choice', 'true-false', 'diagram', 'short-answer', 'analysis'];
  const radarData = typeLabels.map((t) => {
    const stat = progress.questionTypeStats[t];
    return {
      type: QUESTION_TYPE_LABELS[t].slice(0, 3),
      正确率: stat && stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : 0,
    };
  });

  // 日历热力图数据（最近90天）
  const last90 = getLastNDays(90);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="text-primary-600" size={20} />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">学习统计</h2>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Target size={16} className="text-primary-500" />
            <span className="text-xs text-gray-500">总做题数</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{progress.totalQuestionsAttempted}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Target size={16} className="text-emerald-500" />
            <span className="text-xs text-gray-500">正确率</span>
          </div>
          <div className="text-2xl font-bold text-emerald-600">{accuracy}%</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Flame size={16} className="text-amber-500" />
            <span className="text-xs text-gray-500">连续学习</span>
          </div>
          <div className="text-2xl font-bold text-amber-600">{progress.currentStreak} 天</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <RefreshCw size={16} className="text-blue-500" />
            <span className="text-xs text-gray-500">待复习</span>
          </div>
          <div className="text-2xl font-bold text-blue-600">{dueCards.length}</div>
        </Card>
      </div>

      {/* 章节进度 */}
      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">📚 章节掌握进度</h3>
        <div className="space-y-3">
          {chapters.map((ch) => {
            const cp = progress.chapters[ch.index];
            const mastery = cp?.mastery || 0;
            return (
              <div key={ch.index} className="flex items-center gap-3">
                <span className="text-sm w-20 truncate text-gray-700 dark:text-gray-300">{ch.icon} {ch.shortTitle}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3 dark:bg-gray-700">
                  <div className={`h-3 rounded-full transition-all ${getMasteryBgColor(mastery)}`} style={{ width: `${mastery}%` }} />
                </div>
                <span className={`text-sm font-medium w-16 text-right ${getMasteryColor(mastery)}`}>
                  {mastery}% {getMasteryLevel(mastery)}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 正确率趋势 */}
      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">📈 最近7天趋势</h3>
        {progress.totalQuestionsAttempted > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="正确率" stroke="#059669" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="做题数" stroke="#d97706" strokeWidth={2} dot={{ r: 4 }} yAxisId={0} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-center text-gray-500 py-10">开始做题后查看趋势</p>
        )}
      </Card>

      {/* 题型雷达图 */}
      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">🎯 题型分析</h3>
        {progress.totalQuestionsAttempted > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="type" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar name="正确率" dataKey="正确率" stroke="#059669" fill="#059669" fillOpacity={0.2} />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-center text-gray-500 py-10">开始做题后查看分析</p>
        )}
      </Card>

      {/* 学习日历热力图 */}
      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">📅 学习日历（最近90天）</h3>
        <div className="flex flex-wrap gap-1">
          {last90.map((date) => {
            const stat = progress.dailyStats[date];
            const count = stat?.attempted || 0;
            let bg = 'bg-gray-100 dark:bg-gray-800';
            if (count > 0) bg = 'bg-emerald-100 dark:bg-emerald-900/30';
            if (count >= 10) bg = 'bg-emerald-300 dark:bg-emerald-800/50';
            if (count >= 20) bg = 'bg-emerald-500 dark:bg-emerald-600';
            if (count >= 30) bg = 'bg-emerald-700 dark:bg-emerald-500';
            return (
              <div
                key={date}
                className={`w-3 h-3 rounded-sm ${bg} transition-colors`}
                title={`${date}: ${count}题`}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
          <span>少</span>
          <div className="w-3 h-3 rounded-sm bg-gray-100 dark:bg-gray-800" />
          <div className="w-3 h-3 rounded-sm bg-emerald-100 dark:bg-emerald-900/30" />
          <div className="w-3 h-3 rounded-sm bg-emerald-300 dark:bg-emerald-800/50" />
          <div className="w-3 h-3 rounded-sm bg-emerald-500 dark:bg-emerald-600" />
          <div className="w-3 h-3 rounded-sm bg-emerald-700 dark:bg-emerald-500" />
          <span>多</span>
        </div>
      </Card>
    </div>
  );
}
