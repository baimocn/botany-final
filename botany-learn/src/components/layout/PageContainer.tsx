import type { ReactNode } from 'react';

export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <main className="pb-20 pt-3 px-4 max-w-5xl mx-auto">
      <div className="animate-fade-in">
        {children}
      </div>
    </main>
  );
}
