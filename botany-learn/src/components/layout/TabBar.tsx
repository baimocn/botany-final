import { NavLink } from 'react-router-dom';
import { BookOpen, Brain, GraduationCap, AlertCircle, BarChart3 } from 'lucide-react';

const tabs = [
  { path: '/', label: '知识', icon: BookOpen },
  { path: '/practice', label: '练习', icon: Brain },
  { path: '/exam', label: '考试', icon: GraduationCap },
  { path: '/errors', label: '错题', icon: AlertCircle },
  { path: '/stats', label: '统计', icon: BarChart3 },
];

export function TabBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-gray-200/80 dark:bg-gray-900/90 dark:border-gray-800/80 safe-bottom">
      <div className="max-w-lg mx-auto flex justify-around items-center h-16">
        {tabs.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/50 scale-105'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              }`
            }
          >
            <Icon size={20} strokeWidth={2.2} />
            <span className="text-[10px] font-semibold tracking-tight">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
