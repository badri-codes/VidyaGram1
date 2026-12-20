// VidyaGram - Consistent Sticky Back Bar for Inner Views
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, ChevronRight } from 'lucide-react';

const VIEW_TITLES = {
  learn: 'Learn Hub',
  recordings: 'Recorded Classes',
  materials: 'Study Materials',
  quizzes: 'Quizzes & Practice',
  library: 'Digital Library',
  virtual_labs: 'NCERT Virtual Labs',
  doubts_ai: 'AI Tutor & Doubts',
  student_ai: 'VidyaMitra AI Tutor',
  teacher_ai: 'GuruSahayak AI',
  doubts: 'Doubt Support Desk',
  downloads: 'Offline Downloads',
  more: 'More Tools',
  live_classes: "Today's & Live Classes",
  attendance: 'Attendance Register',
  marks: 'Marks & Progress',
  scholarships: 'Scholarships Portal',
  leaderboard: 'Badges & Leaderboard',
  feedback: 'Community Feedback',
  profile: 'Profile & Settings',
  teacher_students: 'Students Directory',
  not_found: 'Page Not Found',
};

export const InnerPageHeader = () => {
  const { currentView, activeRole, goBack, setCurrentView, t } = useApp();

  if (activeRole === 'parent' || currentView === 'dashboard' || currentView === 'subject_detail') {
    return null;
  }

  const title = VIEW_TITLES[currentView] || 'VidyaGram';

  return (
    <div className="mb-4 clay-card ios-glass px-3.5 py-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={goBack}
          className="clay-pill px-3 py-1.5 bg-[#F4F6F9] hover:bg-blue-50 text-[#0F172A] border border-slate-200/80 text-xs font-bold flex items-center gap-1.5 shrink-0"
          aria-label={t('back_btn', 'Back')}
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#1D4ED8]" />
          <span>{t('back_btn', 'Back')}</span>
        </button>

        <div className="flex items-center gap-1 text-xs min-w-0">
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="text-[#475569] hover:text-[#1D4ED8] font-semibold shrink-0 hidden sm:inline"
          >
            {t('nav_home', 'Home')}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#475569] shrink-0 hidden sm:inline" />
          <span className="font-display font-bold text-[#0F172A] truncate">{title}</span>
        </div>
      </div>
    </div>
  );
};
