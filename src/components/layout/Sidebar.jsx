// VidyaGram - Role-Aware Frosted-Glass Desktop Sidebar
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  Sparkles,
  FlaskConical,
  DownloadCloud,
  LayoutGrid,
  LogOut,
  ArrowLeftRight,
  CalendarCheck,
  ClipboardList,
  MessageCircleQuestion,
  Users,
  BookOpen,
  BellRing,
  Settings,
  BarChart3,
  GraduationCap,
} from 'lucide-react';

export const Sidebar = ({ onOpenAuthModal }) => {
  const {
    currentView,
    setCurrentView,
    activeRole,
    teacherTab,
    setTeacherTab,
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
      label: t('nav_ai_tutor', 'AI Tutor'),
      icon: Sparkles,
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
      active: ['more', 'learn', 'recordings', 'materials', 'quizzes', 'library', 'live_classes', 'attendance', 'marks', 'scholarships', 'leaderboard', 'feedback', 'profile'].includes(currentView),
      onClick: () => setCurrentView('more'),
    },
  ];

  const teacherItems = [
    { id: 't-overview', label: t('teacher_tab_overview', 'Overview'), icon: Home, active: currentView === 'dashboard' && teacherTab === 'overview', onClick: () => { setCurrentView('dashboard'); setTeacherTab('overview'); } },
    { id: 't-attendance', label: t('teacher_tab_attendance', 'Attendance'), icon: CalendarCheck, active: currentView === 'dashboard' && teacherTab === 'attendance', onClick: () => { setCurrentView('dashboard'); setTeacherTab('attendance'); } },
    { id: 't-homework', label: t('teacher_tab_homework', 'Classes & HW'), icon: ClipboardList, active: currentView === 'dashboard' && teacherTab === 'homework', onClick: () => { setCurrentView('dashboard'); setTeacherTab('homework'); } },
    { id: 't-doubts', label: t('teacher_tab_doubts', 'Doubts'), icon: MessageCircleQuestion, active: currentView === 'dashboard' && teacherTab === 'doubts', badge: openDoubts || undefined, onClick: () => { setCurrentView('dashboard'); setTeacherTab('doubts'); } },
    { id: 't-more', label: t('teacher_tab_more', 'More'), icon: LayoutGrid, active: (currentView === 'dashboard' && teacherTab === 'more') || currentView !== 'dashboard', onClick: () => { setCurrentView('dashboard'); setTeacherTab('more'); } },
  ];

  const adminItems = [
    { id: 'a-overview', label: t('admin_tab_overview', 'Overview'), icon: BarChart3, active: currentView === 'dashboard' && adminTab === 'overview', onClick: () => { setCurrentView('dashboard'); setAdminTab('overview'); } },
    { id: 'a-users', label: t('admin_tab_users', 'Users'), icon: Users, active: currentView === 'dashboard' && adminTab === 'users', onClick: () => { setCurrentView('dashboard'); setAdminTab('users'); } },
    { id: 'a-academics', label: t('admin_tab_academics', 'Academics'), icon: BookOpen, active: currentView === 'dashboard' && adminTab === 'academics', onClick: () => { setCurrentView('dashboard'); setAdminTab('academics'); } },
    { id: 'a-notices', label: t('admin_tab_notices', 'Notices'), icon: BellRing, active: currentView === 'dashboard' && adminTab === 'notices', onClick: () => { setCurrentView('dashboard'); setAdminTab('notices'); } },
    { id: 'a-settings', label: t('admin_tab_settings', 'Settings'), icon: Settings, active: currentView === 'dashboard' && adminTab === 'settings', onClick: () => { setCurrentView('dashboard'); setAdminTab('settings'); } },
  ];

  const navItems =
    activeRole === 'teacher' ? teacherItems : activeRole === 'admin' ? adminItems : studentItems;

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0">
      <div className="clay-card ios-glass-strong p-3.5 sticky top-20 space-y-2">
        {/* Clickable sidebar brand shortcut */}
        <button
          type="button"
          onClick={() => (goToRoleHome ? goToRoleHome() : setCurrentView('dashboard'))}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-2xl hover:bg-blue-50/70 dark:hover:bg-slate-800/70 text-left transition-colors"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-display font-extrabold text-[#0F172A] dark:text-slate-50 truncate capitalize">
              {activeRole} Workspace
            </div>
            <div className="text-[10px] font-medium text-[#475569] dark:text-slate-300 truncate">
              {currentUser.school}
            </div>
          </div>
        </button>

        <nav aria-label="Primary Navigation" className="space-y-1.5 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-[18px] text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                  item.active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white shadow-[0_8px_18px_-6px_rgba(29,78,216,0.45)]'
                    : 'text-[#0F172A] dark:text-slate-100 hover:bg-blue-50/80 dark:hover:bg-slate-800 hover:text-[#1D4ED8] dark:hover:text-blue-300'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${item.active ? 'text-white' : 'text-[#1D4ED8] dark:text-blue-300'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`font-mono-data text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      item.active
                        ? 'bg-white/25 text-white'
                        : 'bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Account & Sign Out Card */}
        <div className="pt-3 mt-2 border-t border-slate-200/70 dark:border-white/10 space-y-2">
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="w-full min-h-[48px] p-2.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800 hover:bg-blue-50/80 dark:hover:bg-slate-700 border border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2 text-left transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 text-lg flex items-center justify-center shrink-0">
                {currentUser.avatar}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F172A] dark:text-slate-50 truncate">{currentUser.name}</div>
                <div className="text-[10px] font-medium text-[#475569] dark:text-slate-300 truncate">{currentUser.className}</div>
              </div>
            </div>
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={signOut}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50/80 dark:hover:bg-rose-950/50 flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>{t('sign_out', 'Sign Out')}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
