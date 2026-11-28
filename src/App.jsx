// VidyaGram - Master Application Component
// Created by Team AROHA

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { BottomNav } from './components/layout/BottomNav';
import { OfflineBanner } from './components/layout/OfflineBanner';
import { Footer } from './components/layout/Footer';
import { AppSplashLoader, DashboardSkeleton } from './components/ui/LoadingStates';

// Auth & Switcher
import { LoginPage } from './components/views/shared/LoginPage';
import { LoginOnboardingModal } from './components/views/shared/LoginOnboardingModal';

// Dashboards & Hubs
import { StudentDashboard } from './components/views/student/StudentDashboard';
import { StudentProfile } from './components/views/student/StudentProfile';
import { TeacherDashboard } from './components/views/teacher/TeacherDashboard';
import { ParentDashboard } from './components/views/parent/ParentDashboard';
import { AdminDashboard } from './components/views/admin/AdminDashboard';
import { LearnHubView } from './components/views/shared/LearnHubView';
import { VirtualLabsView } from './components/views/shared/VirtualLabsView';
import { DoubtsAIHubView } from './components/views/shared/DoubtsAIHubView';
import { MoreHubView } from './components/views/shared/MoreHubView';

// Individual Shared Views (preserved for direct route compatibility)
import { LiveClassesView } from './components/views/shared/LiveClassesView';
import { AttendanceView } from './components/views/shared/AttendanceView';
import { MarksProgressView } from './components/views/shared/MarksProgressView';
import { ScholarshipsView } from './components/views/shared/ScholarshipsView';
import { DownloadsView } from './components/views/shared/DownloadsView';
import { LeaderboardView } from './components/views/shared/LeaderboardView';
import { FeedbackView } from './components/views/shared/FeedbackView';
import { Sparkles } from 'lucide-react';

function AppContent() {
  const {
    isAuthenticated,
    isSwitchingAccount,
    currentView,
    setCurrentView,
    activeRole,
    lowDataMode,
    language,
  } = useApp();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(() => !lowDataMode);

  useEffect(() => {
    if (!showSplash) return undefined;
    const timer = window.setTimeout(() => setShowSplash(false), 450);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  if (showSplash) {
    return <AppSplashLoader language={language} lowDataMode={lowDataMode} />;
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderCurrentView = () => {
    if (isSwitchingAccount) {
      return <DashboardSkeleton lowDataMode={lowDataMode} />;
    }

    switch (currentView) {
      case 'dashboard':
        if (activeRole === 'teacher') return <TeacherDashboard />;
        if (activeRole === 'parent') return <ParentDashboard />;
        if (activeRole === 'admin') return <AdminDashboard />;
        return <StudentDashboard />;

      case 'learn':
        return <LearnHubView />;

      case 'recordings':
        return <LearnHubView initialTab="recordings" />;

      case 'materials':
        return <LearnHubView initialTab="materials" />;

      case 'quizzes':
        return <LearnHubView initialTab="quizzes" />;

      case 'library':
        return <LearnHubView initialTab="library" />;

      case 'virtual_labs':
        return <VirtualLabsView />;

      case 'doubts_ai':
        return <DoubtsAIHubView />;

      case 'student_ai':
      case 'teacher_ai':
        return <DoubtsAIHubView forcedTab="ai" />;

      case 'doubts':
        return <DoubtsAIHubView forcedTab="doubts" />;

      case 'downloads':
        return <DownloadsView />;

      case 'more':
        return <MoreHubView onOpenAuthModal={() => setIsAuthModalOpen(true)} />;

      case 'live_classes':
        return <LiveClassesView />;

      case 'attendance':
        return <AttendanceView />;

      case 'marks':
        return <MarksProgressView />;

      case 'scholarships':
        return <ScholarshipsView />;

      case 'leaderboard':
        return <LeaderboardView />;

      case 'feedback':
        return <FeedbackView />;

      case 'profile':
        return <StudentProfile />;

      default:
        return <StudentDashboard />;
    }
  };

  const isOnDoubtsAI =
    currentView === 'doubts_ai' ||
    currentView === 'student_ai' ||
    currentView === 'teacher_ai' ||
    currentView === 'doubts';

  return (
    <div className={`min-h-screen bg-[#F4F6F9] text-[#0F172A] flex flex-col ${lowDataMode ? 'low-data-mode' : ''}`}>
      <Navbar onOpenAuthModal={() => setIsAuthModalOpen(true)} />
      <OfflineBanner />

      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 flex gap-6">
        <Sidebar onOpenAuthModal={() => setIsAuthModalOpen(true)} />
        <main className="flex-1 w-full min-w-0">
          {renderCurrentView()}
        </main>
      </div>

      {/* Mobile 1-Tap Ask AI / Doubt Floating Pill */}
      {!isOnDoubtsAI && (
        <button
          type="button"
          onClick={() => setCurrentView('doubts_ai')}
          className="sm:hidden fixed right-3.5 bottom-22 z-30 clay-pill bg-[#5B21B6] text-white px-3.5 py-2.5 text-xs font-semibold flex items-center gap-1.5 shadow-lg"
          aria-label="Ask AI or Doubt"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>Ask AI</span>
        </button>
      )}

      <Footer />
      <BottomNav />

      <LoginOnboardingModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
