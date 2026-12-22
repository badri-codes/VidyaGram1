// VidyaGram - Strictly Role-Separated Mobile Bottom Tab Bar (< 768px)
// Student (5), Parent (4 monitoring-only), Teacher (5 with Students), Admin (5)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  FlaskConical,
  MessageSquare,
  DownloadCloud,
  LayoutGrid,
  CalendarCheck,
  MessageCircleQuestion,
  Users,
  BookOpen,
  BellRing,
  Settings,
  BarChart3,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';

export const BottomNav = () => {
  const {
    currentView,
    setCurrentView,
    activeRole,
    teacherTab,
    setTeacherTab,
    setSelectedStudentDetailId,
    parentTab,
    setParentTab,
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
    { id: 'doubts_ai', label: t('nav_ai_tutor', 'Tutor'), icon: MessageSquare, active: ['doubts_ai', 'student_ai', 'doubts'].includes(currentView), onClick: () => setCurrentView('doubts_ai') },
    { id: 'downloads', label: t('nav_downloads', 'Files'), icon: DownloadCloud, count: downloads.length, active: currentView === 'downloads', onClick: () => setCurrentView('downloads') },
    { id: 'more', label: t('nav_more', 'More'), icon: LayoutGrid, active: !['dashboard', 'virtual_labs', 'doubts_ai', 'student_ai', 'doubts', 'downloads'].includes(currentView), onClick: () => setCurrentView('more') },
  ];

  // STRICT Parent Monitoring-Only Navigation (4 clean tabs)
  const parentItems = [
    { id: 'p-overview', label: t('parent_tab_overview'), icon: ShieldCheck, active: parentTab === 'overview', onClick: () => { setCurrentView('dashboard'); setParentTab('overview'); } },
    { id: 'p-attendance', label: t('parent_tab_attendance'), icon: CalendarCheck, active: parentTab === 'attendance', onClick: () => { setCurrentView('dashboard'); setParentTab('attendance'); } },
    { id: 'p-marks', label: t('parent_tab_marks'), icon: GraduationCap, active: parentTab === 'marks', onClick: () => { setCurrentView('dashboard'); setParentTab('marks'); } },
    { id: 'p-notices', label: t('parent_tab_notices'), icon: BellRing, active: parentTab === 'notices', onClick: () => { setCurrentView('dashboard'); setParentTab('notices'); } },
  ];

  // Teacher Navigation (5 clean tabs including dedicated Students page)
  const teacherItems = [
    { id: 't-overview', label: t('teacher_tab_overview'), icon: Home, active: currentView === 'dashboard' && teacherTab === 'overview', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('overview'); } },
    { id: 't-students', label: t('teacher_tab_students'), icon: Users, active: currentView === 'dashboard' && teacherTab === 'students', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('students'); } },
    { id: 't-att', label: t('teacher_tab_attendance'), icon: CalendarCheck, active: currentView === 'dashboard' && teacherTab === 'attendance', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('attendance'); } },
    { id: 't-doubts', label: t('teacher_tab_doubts'), icon: MessageCircleQuestion, count: openDoubts, active: currentView === 'dashboard' && teacherTab === 'doubts', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('doubts'); } },
    { id: 't-more', label: t('teacher_tab_more'), icon: LayoutGrid, active: (currentView === 'dashboard' && teacherTab === 'more') || currentView !== 'dashboard', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('more'); } },
  ];

  const adminItems = [
    { id: 'a-overview', label: t('admin_tab_overview'), icon: BarChart3, active: currentView === 'dashboard' && adminTab === 'overview', onClick: () => { setCurrentView('dashboard'); setAdminTab('overview'); } },
    { id: 'a-users', label: t('admin_tab_users'), icon: Users, active: currentView === 'dashboard' && adminTab === 'users', onClick: () => { setCurrentView('dashboard'); setAdminTab('users'); } },
    { id: 'a-acad', label: t('admin_tab_academics'), icon: BookOpen, active: currentView === 'dashboard' && adminTab === 'academics', onClick: () => { setCurrentView('dashboard'); setAdminTab('academics'); } },
    { id: 'a-notices', label: t('admin_tab_notices'), icon: BellRing, active: currentView === 'dashboard' && adminTab === 'notices', onClick: () => { setCurrentView('dashboard'); setAdminTab('notices'); } },
    { id: 'a-settings', label: t('admin_tab_settings'), icon: Settings, active: currentView === 'dashboard' && adminTab === 'settings', onClick: () => { setCurrentView('dashboard'); setAdminTab('settings'); } },
  ];

  const items =
    activeRole === 'parent'
      ? parentItems
      : activeRole === 'teacher'
        ? teacherItems
        : activeRole === 'admin'
          ? adminItems
          : studentItems;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--vg-surface)] border-t border-[var(--vg-border-hairline)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex items-center justify-around px-1 py-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center flex-1 min-h-[52px] py-1 px-1 rounded-xl transition-colors min-w-0 ${
                item.active
                  ? 'text-[var(--vg-accent-ink)] bg-[var(--vg-accent-soft)]'
                  : 'text-[var(--vg-ink-secondary)] hover:text-[var(--vg-ink-primary)]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className={`text-[10px] mt-0.5 truncate max-w-full leading-tight ${item.active ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
