import { Leaf, Moon, Sun, Calendar } from 'lucide-react';
import { useUserStore } from '../../store/useUserStore';
import { useState } from 'react';

export function Header() {
  const { darkMode, toggleDarkMode, examDate, setExamDate, userName, setUserName } = useUserStore();
  const [showSettings, setShowSettings] = useState(false);
  const [date, setDate] = useState(examDate || '');
  const [name, setName] = useState(userName);

  const daysToExam = examDate
    ? Math.ceil((new Date(examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  const handleSave = () => {
    setExamDate(date || null);
    setUserName(name);
    setShowSettings(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-200/80 dark:bg-gray-900/90 dark:border-gray-800/80">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/25">
              <Leaf className="text-white" size={18} />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 dark:text-white leading-none">植物学智学</h1>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-none mt-0.5">期末智能学习系统</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {daysToExam !== null && daysToExam > 0 && (
              <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/50 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-lg">
                <Calendar size={12} />
                <span className="text-xs font-semibold">距考试 {daysToExam} 天</span>
              </div>
            )}

            <button
              onClick={toggleDarkMode}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
              title={darkMode ? '浅色模式' : '深色模式'}
            >
              {darkMode ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-gray-600" />}
            </button>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="h-9 px-3 flex items-center gap-1.5 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-700 dark:bg-primary-950/50 dark:hover:bg-primary-950/80 dark:text-primary-400 text-xs font-medium transition-colors"
            >
              {userName || '设置'}
            </button>
          </div>
        </div>
      </div>

      {showSettings && (
        <div className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 animate-fade-in">
          <div className="max-w-5xl mx-auto px-4 py-4">
            <div className="max-w-sm space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">你的姓名</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="输入姓名（可选）"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">考试日期</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleSave}
                  className="flex-1 h-9 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-medium transition-colors"
                >
                  保存
                </button>
                <button
                  onClick={() => setShowSettings(false)}
                  className="h-9 px-4 bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-xl text-sm dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 dark:border-gray-700 transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
