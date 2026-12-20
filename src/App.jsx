// VidyaGram - Master Application Component (Role-Based Workspaces, Toasts, Mobile Menu, 404 Route)
// Created by Team AROHA

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { BottomNav } from './components/layout/BottomNav';
import { MobileMenuDrawer } from './components/layout/MobileMenuDrawer';
import { OfflineBanner } from './components/layout/OfflineBanner';
import { InnerPageHeader } from './components/layout/InnerPageHeader';
import { Footer } from './components/layout/Footer';
import { AppSplashLoader, DashboardSkeleton } from './components/ui/LoadingStates';
import { ToastContainer } from './components/ui/ToastContainer';
import { InfoModals } from './components/ui/InfoModals';

// Auth & Switcher
import { LoginPage } from './components/views/shared/LoginPage';
import { LoginOnboardingModal } from './components/views/shared/LoginOnboardingModal';
import { NotFoundView } from './components/views/shared/NotFoundView';

// Dashboards & Hubs
import { StudentDashboard } from './components/views/student/StudentDashboard';
import { StudentProfile } from './components/views/student/StudentProfile';
import { TeacherDashboard } from './components/views/teacher/TeacherDashboard';
import { ParentDashboard } from './components/views/parent/ParentDashboard';
import { AdminDashboard } from './components/views/admin/AdminDashboard';
import { LearnHubView } from './components/views/shared/LearnHubView';
import { SubjectDetailView } from './components/views/shared/SubjectDetailView';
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

function AppContent() {
  const {
    isAuthenticated,
    isSwitchingAccount,
    isNotFound,
    currentView,
    activeRole,
    lowDataMode,
    theme,
    language,
  } = useApp();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(() => !lowDataMode);

  useEffect(() => {
    if (!showSplash) return undefined;
    const timer = window.setTimeout(() => setShowSplash(false), 380);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  if (showSplash) {
    return <AppSplashLoader language={language} lowDataMode={lowDataMode} />;
  }

  if (!isAuthenticated) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <ToastContainer />
        <InfoModals />
        {isNotFound ? <NotFoundView /> : <LoginPage />}
      </div>
    );
  }

  const renderCurrentView = () => {
    if (isSwitchingAccount) {
      return <DashboardSkeleton lowDataMode={lowDataMode} />;
    }

    if (isNotFound || currentView === 'not_found') {
      return <NotFoundView />;
    }

    // Strict role guards: Parents only monitor their children; Students have no Live Classes
    if (activeRole === 'parent') {
      return <ParentDashboard />;
    }

    switch (currentView) {
      case 'dashboard':
        if (activeRole === 'teacher') return <TeacherDashboard />;
        if (activeRole === 'admin') return <AdminDashboard />;
        return <StudentDashboard />;

      case 'learn':
        return <LearnHubView />;

      case 'subject_detail':
        return <SubjectDetailView />;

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
        return activeRole === 'student' ? <StudentDashboard /> : <LiveClassesView />;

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
        return <NotFoundView />;
    }
  };

  return (
    <div
      className={`min-h-screen bg-[var(--vg-canvas)] text-[var(--vg-ink-primary)] flex flex-col overflow-x-hidden ${
        theme === 'dark' ? 'dark' : ''
      } ${lowDataMode ? 'low-data-mode' : ''}`}
    >
      <ToastContainer />
      <Navbar onOpenAuthModal={() => setIsAuthModalOpen(true)} />
      <OfflineBanner />

      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-5 flex gap-6 pb-8">
        <Sidebar onOpenAuthModal={() => setIsAuthModalOpen(true)} />
        <main className="flex-1 w-full min-w-0">
          {!isNotFound && <InnerPageHeader />}
          {renderCurrentView()}
        </main>
      </div>

      <Footer />
      <BottomNav />
      <MobileMenuDrawer onOpenAuthModal={() => setIsAuthModalOpen(true)} />
      <InfoModals />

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
