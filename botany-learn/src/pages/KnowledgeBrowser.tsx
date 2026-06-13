import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { chapters } from '../data/chapters';
import { useProgressStore } from '../store/useProgressStore';
import { ProgressRing } from '../components/ui/ProgressRing';
import { BookOpen, Search, ChevronRight } from 'lucide-react';

export function KnowledgeBrowser() {
  const [selectedChapter, setSelectedChapter] = useState(0);
  const [markdown, setMarkdown] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const chaptersData = useProgressStore((s) => s.chapters);

  useEffect(() => {
    setLoading(true);
    const ch = chapters[selectedChapter];
    fetch(`/knowledge/${ch.fileName}`)
      .then((res) => res.text())
      .then((text) => {
        setMarkdown(text);
        setLoading(false);
      })
      .catch(() => {
        setMarkdown('# 加载失败\n\n请确保 Markdown 文件已正确放置在 public/knowledge/ 目录下。');
        setLoading(false);
      });
  }, [selectedChapter]);

  const filteredChapters = searchQuery
    ? chapters.filter(
        (ch) =>
          ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ch.knowledgePoints.some((kp) => kp.includes(searchQuery))
      )
    : chapters;

  const currentChapter = chapters[selectedChapter];
  const currentMastery = chaptersData[selectedChapter]?.mastery || 0;

  return (
    <div className="space-y-4">
      {/* 页头 */}
      <div className="flex items-center gap-2">
        <BookOpen className="text-primary-600" size={20} />
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">知识点浏览器</h2>
        <span className="text-xs text-gray-500 dark:text-gray-400">14章内容</span>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索章节或知识点..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
        />
      </div>

      {/* 章节列表 - 横向滚动卡片 */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
        {filteredChapters.map((ch) => {
          const mastery = chaptersData[ch.index]?.mastery || 0;
          const isSelected = selectedChapter === ch.index;
          return (
            <button
              key={ch.index}
              onClick={() => setSelectedChapter(ch.index)}
              className={`flex-shrink-0 w-[130px] p-3 rounded-2xl border-2 transition-all duration-200 ${
                isSelected
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/50 dark:border-primary-600 shadow-lg shadow-primary-500/10'
                  : 'border-gray-200 bg-white hover:border-gray-300 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg">{ch.icon}</span>
                <ProgressRing progress={mastery} size={28} strokeWidth={2} />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-gray-900 dark:text-white truncate">{ch.shortTitle}</div>
                <div className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{mastery}% 掌握</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 内容区 */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
        {/* 章节标题 */}
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-primary-50/50 to-transparent dark:from-primary-950/30">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{currentChapter.icon}</span>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">{currentChapter.title}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{currentChapter.description}</p>
            </div>
            <div className="ml-auto">
              <ProgressRing progress={currentMastery} size={44} strokeWidth={3} />
            </div>
          </div>
        </div>

        {/* Markdown 内容 */}
        <div className="px-5 py-4 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-gray-500">加载中...</span>
            </div>
          ) : (
            <div className="markdown-content text-sm text-gray-700 dark:text-gray-300">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {/* 知识点标签 */}
      <div className="flex flex-wrap gap-2">
        {currentChapter.knowledgePoints.map((kp) => (
          <span
            key={kp}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 text-primary-700 text-[11px] font-medium rounded-lg dark:bg-primary-950/50 dark:text-primary-400"
          >
            <ChevronRight size={10} />
            {kp}
          </span>
        ))}
      </div>
    </div>
  );
}
