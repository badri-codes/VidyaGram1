// VidyaGram - Role-Scoped Sticky Frosted-Glass iOS Mobile Bottom Tab Bar (< 768px)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  FlaskConical,
  Sparkles,
  DownloadCloud,
  LayoutGrid,
  CalendarCheck,
  ClipboardList,
  MessageCircleQuestion,
  Users,
  BookOpen,
  BellRing,
  Settings,
  BarChart3,
} from 'lucide-react';

export const BottomNav = () => {
  const {
    currentView,
    setCurrentView,
    activeRole,
    teacherTab,
    setTeacherTab,
    adminTab,
    setAdminTab,
    downloads,
    doubts,
    t,
  } = useApp();

  const openDoubts = doubts.filter((d) => d.status === 'open').length;

  const studentItems = [
    { id: 'dashboard', label: t('nav_home', 'Home'), icon: Home, active: currentView === 'dashboard', onClick: () => setCurrentView('dashboard') },
    { id: 'virtual_labs', label: t('nav_labs_short', 'Labs'), icon: FlaskConical, active: currentView === 'virtual_labs', onClick: () => setCurrentView('virtual_labs') },
    { id: 'doubts_ai', label: t('nav_ai_tutor', 'AI Tutor'), icon: Sparkles, active: ['doubts_ai', 'student_ai', 'doubts'].includes(currentView), onClick: () => setCurrentView('doubts_ai') },
    { id: 'downloads', label: t('nav_downloads', 'Files'), icon: DownloadCloud, count: downloads.length, active: currentView === 'downloads', onClick: () => setCurrentView('downloads') },
    { id: 'more', label: t('nav_more', 'More'), icon: LayoutGrid, active: !['dashboard', 'virtual_labs', 'doubts_ai', 'student_ai', 'doubts', 'downloads'].includes(currentView), onClick: () => setCurrentView('more') },
  ];

  const teacherItems = [
    { id: 't-overview', label: 'Home', icon: Home, active: currentView === 'dashboard' && teacherTab === 'overview', onClick: () => { setCurrentView('dashboard'); setTeacherTab('overview'); } },
    { id: 't-att', label: 'Roll', icon: CalendarCheck, active: currentView === 'dashboard' && teacherTab === 'attendance', onClick: () => { setCurrentView('dashboard'); setTeacherTab('attendance'); } },
    { id: 't-hw', label: 'Classes', icon: ClipboardList, active: currentView === 'dashboard' && teacherTab === 'homework', onClick: () => { setCurrentView('dashboard'); setTeacherTab('homework'); } },
    { id: 't-doubts', label: 'Doubts', icon: MessageCircleQuestion, count: openDoubts, active: currentView === 'dashboard' && teacherTab === 'doubts', onClick: () => { setCurrentView('dashboard'); setTeacherTab('doubts'); } },
    { id: 't-more', label: 'More', icon: LayoutGrid, active: (currentView === 'dashboard' && teacherTab === 'more') || currentView !== 'dashboard', onClick: () => { setCurrentView('dashboard'); setTeacherTab('more'); } },
  ];

  const adminItems = [
    { id: 'a-overview', label: 'Home', icon: BarChart3, active: currentView === 'dashboard' && adminTab === 'overview', onClick: () => { setCurrentView('dashboard'); setAdminTab('overview'); } },
    { id: 'a-users', label: 'Users', icon: Users, active: currentView === 'dashboard' && adminTab === 'users', onClick: () => { setCurrentView('dashboard'); setAdminTab('users'); } },
    { id: 'a-acad', label: 'Acad', icon: BookOpen, active: currentView === 'dashboard' && adminTab === 'academics', onClick: () => { setCurrentView('dashboard'); setAdminTab('academics'); } },
    { id: 'a-notices', label: 'Notices', icon: BellRing, active: currentView === 'dashboard' && adminTab === 'notices', onClick: () => { setCurrentView('dashboard'); setAdminTab('notices'); } },
    { id: 'a-settings', label: 'Setup', icon: Settings, active: currentView === 'dashboard' && adminTab === 'settings', onClick: () => { setCurrentView('dashboard'); setAdminTab('settings'); } },
  ];

  const items =
    activeRole === 'teacher' ? teacherItems : activeRole === 'admin' ? adminItems : studentItems;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 bg-gradient-to-t from-[var(--vg-canvas)] via-[var(--vg-canvas)]/92 to-transparent pointer-events-none"
    >
      <div className="pointer-events-auto ios-glass-strong rounded-[26px] shadow-[0_12px_32px_-8px_rgba(15,23,42,0.2)] px-1 py-1.5 flex items-center justify-around gap-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center flex-1 min-h-[48px] py-1.5 px-1 rounded-[18px] transition-all duration-200 active:scale-[0.94] min-w-0 ${
                item.active
                  ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm'
                  : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${item.active ? 'text-white' : 'text-[#475569] dark:text-slate-300'}`} />
              <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full leading-tight">
                {item.label}
              </span>
              {typeof item.count === 'number' && item.count > 0 && !item.active && (
                <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
