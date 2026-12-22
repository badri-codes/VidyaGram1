// VidyaGram - Strictly Role-Separated Minimalist Desktop Sidebar
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  MessageSquare,
  FlaskConical,
  DownloadCloud,
  LayoutGrid,
  LogOut,
  ArrowLeftRight,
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

export const Sidebar = ({ onOpenAuthModal }) => {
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
    completedLabs,
    doubts,
    currentUser,
    signOut,
    goToRoleHome,
    t,
  } = useApp();

  const openDoubts = doubts.filter((d) => d.status === 'open').length;

  const studentItems = [
    { id: 'dashboard', label: t('nav_home', 'Home'), icon: Home, active: currentView === 'dashboard', onClick: () => setCurrentView('dashboard') },
    {
      id: 'virtual_labs',
      label: t('nav_virtual_labs', 'Virtual Labs'),
      icon: FlaskConical,
      active: currentView === 'virtual_labs',
      badge: completedLabs.length > 0 ? `${completedLabs.length}/8` : undefined,
      onClick: () => setCurrentView('virtual_labs'),
    },
    {
      id: 'doubts_ai',
      label: t('nav_ai_tutor', 'Study Tutor'),
      icon: MessageSquare,
      active: ['doubts_ai', 'student_ai', 'doubts'].includes(currentView),
      onClick: () => setCurrentView('doubts_ai'),
    },
    {
      id: 'downloads',
      label: t('nav_downloads', 'Downloads'),
      icon: DownloadCloud,
      active: currentView === 'downloads',
      badge: downloads.length > 0 ? downloads.length : undefined,
      onClick: () => setCurrentView('downloads'),
    },
    {
      id: 'more',
      label: t('nav_more', 'More'),
      icon: LayoutGrid,
      active: ['more', 'learn', 'recordings', 'materials', 'quizzes', 'library', 'attendance', 'marks', 'scholarships', 'leaderboard', 'feedback', 'profile'].includes(currentView),
      onClick: () => setCurrentView('more'),
    },
  ];

  // STRICT Parent Monitoring-Only Navigation (4 tabs)
  const parentItems = [
    { id: 'p-overview', label: t('parent_tab_overview'), icon: ShieldCheck, active: parentTab === 'overview', onClick: () => { setCurrentView('dashboard'); setParentTab('overview'); } },
    { id: 'p-attendance', label: t('parent_tab_attendance'), icon: CalendarCheck, active: parentTab === 'attendance', onClick: () => { setCurrentView('dashboard'); setParentTab('attendance'); } },
    { id: 'p-marks', label: t('parent_tab_marks'), icon: GraduationCap, active: parentTab === 'marks', onClick: () => { setCurrentView('dashboard'); setParentTab('marks'); } },
    { id: 'p-notices', label: t('parent_tab_notices'), icon: BellRing, active: parentTab === 'notices', onClick: () => { setCurrentView('dashboard'); setParentTab('notices'); } },
  ];

  // Teacher Navigation (5 tabs including dedicated Students page)
  const teacherItems = [
    { id: 't-overview', label: t('teacher_tab_overview'), icon: Home, active: currentView === 'dashboard' && teacherTab === 'overview', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('overview'); } },
    { id: 't-students', label: t('teacher_tab_students'), icon: Users, active: currentView === 'dashboard' && teacherTab === 'students', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('students'); } },
    { id: 't-attendance', label: t('teacher_tab_attendance'), icon: CalendarCheck, active: currentView === 'dashboard' && teacherTab === 'attendance', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('attendance'); } },
    { id: 't-doubts', label: t('teacher_tab_doubts'), icon: MessageCircleQuestion, active: currentView === 'dashboard' && teacherTab === 'doubts', badge: openDoubts || undefined, onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('doubts'); } },
    { id: 't-more', label: t('teacher_tab_more'), icon: LayoutGrid, active: (currentView === 'dashboard' && teacherTab === 'more') || currentView !== 'dashboard', onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('more'); } },
  ];

  const adminItems = [
    { id: 'a-overview', label: t('admin_tab_overview'), icon: BarChart3, active: currentView === 'dashboard' && adminTab === 'overview', onClick: () => { setCurrentView('dashboard'); setAdminTab('overview'); } },
    { id: 'a-users', label: t('admin_tab_users'), icon: Users, active: currentView === 'dashboard' && adminTab === 'users', onClick: () => { setCurrentView('dashboard'); setAdminTab('users'); } },
    { id: 'a-academics', label: t('admin_tab_academics'), icon: BookOpen, active: currentView === 'dashboard' && adminTab === 'academics', onClick: () => { setCurrentView('dashboard'); setAdminTab('academics'); } },
    { id: 'a-notices', label: t('admin_tab_notices'), icon: BellRing, active: currentView === 'dashboard' && adminTab === 'notices', onClick: () => { setCurrentView('dashboard'); setAdminTab('notices'); } },
    { id: 'a-settings', label: t('admin_tab_settings'), icon: Settings, active: currentView === 'dashboard' && adminTab === 'settings', onClick: () => { setCurrentView('dashboard'); setAdminTab('settings'); } },
  ];

  const navItems =
    activeRole === 'parent'
      ? parentItems
      : activeRole === 'teacher'
        ? teacherItems
        : activeRole === 'admin'
          ? adminItems
          : studentItems;

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0">
      <div className="sticky top-4 space-y-5 pr-4 border-r border-slate-200/70 dark:border-white/10 min-h-[calc(100vh-4rem)]">
        <button
          type="button"
          onClick={() => (goToRoleHome ? goToRoleHome() : setCurrentView('dashboard'))}
          className="w-full text-left px-2 py-1 hover:opacity-80 transition-opacity"
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--vg-ink-secondary)]">
            {activeRole === 'student' ? t('role_student') : activeRole === 'teacher' ? t('role_teacher_short') : activeRole === 'parent' ? t('role_parent_short') : t('role_admin_short')} · {t('workspace_label')}
          </div>
          <div className="text-xs font-medium text-[#0F172A] dark:text-slate-200 truncate">
            {currentUser.school}
          </div>
        </button>

        <nav aria-label="Primary Navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`w-full min-h-[42px] flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${
                  item.active
                    ? 'bg-blue-50 text-[#1D4ED8] font-semibold dark:bg-blue-500/15 dark:text-blue-300'
                    : 'text-[#475569] dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="font-mono-data text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-[#0F172A] dark:text-slate-200">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 space-y-1.5">
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="w-full min-h-[44px] px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center justify-between gap-2 text-left transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-base flex items-center justify-center shrink-0">
                {currentUser.avatar}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#0F172A] dark:text-slate-100 truncate">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-[#475569] dark:text-slate-400 truncate capitalize">
                  {activeRole === 'student' ? currentUser.className : activeRole}
                </div>
              </div>
            </div>
            <ArrowLeftRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={signOut}
            className="w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#475569] dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>{t('sign_out', 'Sign Out')}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
