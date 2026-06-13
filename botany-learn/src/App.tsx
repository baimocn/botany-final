import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { TabBar } from './components/layout/TabBar';
import { PageContainer } from './components/layout/PageContainer';
import { KnowledgeBrowser } from './pages/KnowledgeBrowser';
import { QuizPractice } from './pages/QuizPractice';
import { MockExam } from './pages/MockExam';
import { ErrorBook } from './pages/ErrorBook';
import { Statistics } from './pages/Statistics';
import { SmartRecommend } from './pages/SmartRecommend';
import { useUserStore } from './store/useUserStore';

export default function App() {
  const darkMode = useUserStore((s) => s.darkMode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <BrowserRouter>
        <Header />
        <PageContainer>
          <Routes>
            <Route path="/" element={<KnowledgeBrowser />} />
            <Route path="/practice" element={<QuizPractice />} />
            <Route path="/exam" element={<MockExam />} />
            <Route path="/errors" element={<ErrorBook />} />
            <Route path="/stats" element={<Statistics />} />
            <Route path="/recommend" element={<SmartRecommend />} />
          </Routes>
        </PageContainer>
        <TabBar />
      </BrowserRouter>
    </div>
  );
}
