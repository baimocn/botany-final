import type { ReactNode } from 'react';
export function Card({ children, className = '', onClick, hover = false }: { children: ReactNode; className?: string; onClick?: () => void; hover?: boolean }) {
  return <div onClick={onClick} className={`bg-white rounded-xl border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 ${hover ? 'hover:shadow-md hover:border-primary-300 dark:hover:border-primary-700 cursor-pointer transition-all' : ''} ${className}`}>{children}</div>;
}
