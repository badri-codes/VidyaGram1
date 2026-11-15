// VidyaGram - Master Application Component
// Created by Team AROHA

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { OfflineBanner } from './components/layout/OfflineBanner';
import { Footer } from './components/layout/Footer';

// Views
import { StudentDashboard } from './components/views/student/StudentDashboard';
import { StudentProfile } from './components/views/student/StudentProfile';
import { TeacherDashboard } from './components/views/teacher/TeacherDashboard';
import { ParentDashboard } from './components/views/parent/ParentDashboard';
import { AdminDashboard } from './components/views/admin/AdminDashboard';

import { LiveClassesView } from './components/views/shared/LiveClassesView';
import { RecordingsLibrary } from './components/views/shared/RecordingsLibrary';
import { LearningMaterialsView } from './components/views/shared/LearningMaterialsView';
import { QuizAssessmentView } from './components/views/shared/QuizAssessmentView';
import { VirtualLabsView } from './components/views/shared/VirtualLabsView';
import { StudentAIAssistant } from './components/views/shared/StudentAIAssistant';
import { TeacherAIAssistant } from './components/views/shared/TeacherAIAssistant';
import { AttendanceView } from './components/views/shared/AttendanceView';
import { MarksProgressView } from './components/views/shared/MarksProgressView';
import { DigitalLibraryView } from './components/views/shared/DigitalLibraryView';
import { DoubtSupportView } from './components/views/shared/DoubtSupportView';
import { ScholarshipsView } from './components/views/shared/ScholarshipsView';
import { DownloadsView } from './components/views/shared/DownloadsView';
import { LeaderboardView } from './components/views/shared/LeaderboardView';
import { FeedbackView } from './components/views/shared/FeedbackView';
import { LoginOnboardingModal } from './components/views/shared/LoginOnboardingModal';

function AppContent() {
  const { currentView, activeRole, lowDataMode } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Dynamic View Switcher
  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        if (activeRole === 'teacher') return <TeacherDashboard />;
        if (activeRole === 'parent') return <ParentDashboard />;
        if (activeRole === 'admin') return <AdminDashboard />;
        return <StudentDashboard />;

      case 'live_classes':
        return <LiveClassesView />;

      case 'recordings':
        return <RecordingsLibrary />;

      case 'materials':
        return <LearningMaterialsView />;

      case 'quizzes':
        return <QuizAssessmentView />;

      case 'virtual_labs':
        return <VirtualLabsView />;

      case 'student_ai':
        return <StudentAIAssistant />;

      case 'teacher_ai':
        return <TeacherAIAssistant />;

      case 'attendance':
        return <AttendanceView />;

      case 'marks':
        return <MarksProgressView />;

      case 'library':
        return <DigitalLibraryView />;

      case 'doubts':
        return <DoubtSupportView />;

      case 'scholarships':
        return <ScholarshipsView />;

      case 'downloads':
        return <DownloadsView />;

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

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col font-sans ${lowDataMode ? 'low-data-mode' : ''}`}>
      {/* Top Navbar */}
      <Navbar 
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Offline & Bandwidth Banners */}
      <OfflineBanner />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex">
        {/* Left Navigation Sidebar */}
        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
        />

        {/* Main Content Area (offset by sidebar width on desktop) */}
        <main className="flex-1 lg:pl-68 w-full min-w-0">
          {renderCurrentView()}
        </main>
      </div>

      {/* Footer */}
      <Footer />

      {/* Role Switcher & Onboarding Modal */}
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
