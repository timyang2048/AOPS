import React, { useState, useEffect } from 'react';
import { INITIAL_CHAPTERS, Chapter, Language, User, QuizRecord } from './types';
import ChapterList from './components/ChapterList';
import ContentDetail from './components/ContentDetail';
import Assistant from './components/Assistant';
import Auth from './components/Auth';
import AdminDashboard from './components/AdminDashboard';
import { getUserProgress, saveUserProgress, addUserScore } from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [lang, setLang] = useState<Language>('en');
  const [chapters, setChapters] = useState<Chapter[]>(INITIAL_CHAPTERS);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);

  // Load user-specific data when user logs in
  useEffect(() => {
    if (user && !user.isAdmin) {
      const userChapters = getUserProgress(user.email);
      setChapters(userChapters);
    }
  }, [user]);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
    setChapters(INITIAL_CHAPTERS);
    setActiveChapterId(null);
  };

  const handleCompleteChapter = (result: QuizRecord) => {
    if (!activeChapterId || !user) return;

    // 1. Save the Score Record
    addUserScore(user.email, result);

    // 2. Update Chapter Progress if passed
    if (result.passed) {
      const updatedChapters = [...chapters];
      const idx = updatedChapters.findIndex(c => c.id === activeChapterId);
      
      if (idx !== -1) {
        updatedChapters[idx].isCompleted = true;
        // Unlock next chapter
        if (idx + 1 < updatedChapters.length) {
          updatedChapters[idx + 1].isLocked = false;
        }
        
        setChapters(updatedChapters);
        saveUserProgress(user.email, updatedChapters);
      }
      
      // Go back to list
      setActiveChapterId(null);
    }
  };

  // View Routing Logic

  // 1. Not Logged In -> Auth Screen
  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  // 2. Logged in as Admin -> Admin Dashboard
  if (user.isAdmin) {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  // 3. Logged in as Student -> Main App
  const activeChapter = chapters.find(c => c.id === activeChapterId);

  return (
    <div className="h-screen bg-gray-50 flex flex-col font-sans overflow-hidden">
      {/* Navbar - Fixed at top via flex layout */}
      <nav className="bg-white shadow-sm z-40 flex-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
             <div className="flex items-center gap-2" onClick={() => setActiveChapterId(null)} role="button">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg"></div>
                <span className="font-bold text-xl tracking-tight text-gray-800 hidden sm:block">AOPS Prealgebra</span>
             </div>
             
             <div className="flex items-center gap-4">
               <div className="hidden md:flex flex-col items-end mr-2">
                 <span className="text-xs text-gray-400">Welcome,</span>
                 <span className="text-sm font-bold text-gray-700">{user.email}</span>
               </div>
               
               <button 
                 onClick={() => setLang(l => l === 'en' ? 'zh' : 'en')}
                 className="px-3 py-1 rounded-full border border-gray-200 text-sm font-medium hover:bg-gray-50 transition"
               >
                 {lang === 'en' ? '🇨🇳 中文' : '🇺🇸 English'}
               </button>

               <button 
                 onClick={handleLogout}
                 className="text-gray-500 hover:text-red-500 transition"
                 title="Logout"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
               </button>
             </div>
          </div>
        </div>
      </nav>

      {/* Main Content - Scrollable Area */}
      <main className="flex-1 overflow-y-auto scroll-smooth relative w-full" id="main-scroll-container">
        <div className="p-4 sm:p-8 max-w-7xl mx-auto min-h-full flex flex-col">
          {!activeChapter ? (
             <div className="animate-fade-in flex-1">
                <div className="text-center mb-10 max-w-2xl mx-auto pt-4">
                  <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
                    {lang === 'en' ? 'Let\'s Master Prealgebra!' : '让我们精通代数预科！'}
                  </h1>
                  <p className="text-lg text-gray-600">
                    {lang === 'en' 
                      ? 'Explore topics from Rusczyk\'s famous book. Unlock new levels by passing quizzes.' 
                      : '探索 Rusczyk 名著中的主题。通过测验解锁新关卡。'}
                  </p>
                </div>
                <ChapterList 
                  chapters={chapters} 
                  lang={lang} 
                  onSelectChapter={setActiveChapterId} 
                />
             </div>
          ) : (
             <div className="flex-1">
                <ContentDetail 
                  chapter={activeChapter}
                  lang={lang}
                  onBack={() => setActiveChapterId(null)}
                  onComplete={handleCompleteChapter}
                />
             </div>
          )}
          
          {/* Footer inside scrollable area */}
          <footer className="border-t mt-12 py-8 text-center text-gray-400 text-sm">
            <p>© 2024 Prealgebra AI Tutor. Based on Art of Problem Solving curriculum.</p>
          </footer>
        </div>
      </main>

      {/* AI Assistant */}
      <Assistant lang={lang} />
    </div>
  );
};

export default App;
