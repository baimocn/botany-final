import type { ReactNode, ButtonHTMLAttributes } from 'react';
const vCls: Record<string, string> = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800',
  secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};
const sCls: Record<string, string> = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };
export function Button({ children, variant = 'primary', size = 'md', className = '', ...props }: { children: ReactNode; variant?: string; size?: string; className?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${vCls[variant] || vCls.primary} ${sCls[size] || sCls.md} ${className}`} {...props}>{children}</button>;
}
