// VidyaGram - Strictly Role-Separated Mobile Menu Drawer (< 768px)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  ArrowLeftRight,
  Sun,
  Moon,
  Globe,
  LogOut,
  Zap,
  Phone,
  Mail,
  Info,
  WifiOff,
  ShieldCheck,
  User,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Award,
  MessageSquareHeart,
  MessageSquare,
  Users,
  BellRing,
  Settings,
  MessageCircleQuestion,
} from 'lucide-react';

export const MobileMenuDrawer = ({ onOpenAuthModal }) => {
  const {
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    currentUser,
    activeRole,
    setCurrentView,
    setTeacherTab,
    setSelectedStudentDetailId,
    setParentTab,
    setAdminTab,
    theme,
    toggleTheme,
    language,
    setLanguage,
    lowDataMode,
    setLowDataMode,
    signOut,
    schoolSettings,
    openInfoModal,
    t,
  } = useApp();

  if (!isMobileMenuOpen) return null;

  const close = () => setIsMobileMenuOpen(false);
  const schoolName = schoolSettings?.schoolName || currentUser.school || 'GHS Rampur 01';
  const helplinePhone = schoolSettings?.helplinePhone || '+918023456789';
  const helplineDisplay = schoolSettings?.helplineDisplay || '+91 80 2345 6789';
  const supportEmail = schoolSettings?.supportEmail || 'support@vidyagram.edu.in';

  const navigateItem = (action) => {
    action();
    close();
  };

  // Zero Live Classes in Student; Zero Student Tabs in Parent!
  const quickLinks =
    activeRole === 'parent'
      ? [
          { label: t('parent_tab_overview'), icon: ShieldCheck, onClick: () => { setCurrentView('dashboard'); setParentTab('overview'); } },
          { label: t('parent_tab_attendance'), icon: CalendarCheck, onClick: () => { setCurrentView('dashboard'); setParentTab('attendance'); } },
          { label: t('parent_tab_marks'), icon: GraduationCap, onClick: () => { setCurrentView('dashboard'); setParentTab('marks'); } },
          { label: t('parent_tab_notices'), icon: BellRing, onClick: () => { setCurrentView('dashboard'); setParentTab('notices'); } },
        ]
      : activeRole === 'teacher'
        ? [
            { label: t('teacher_tab_overview'), icon: BookOpen, onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('overview'); } },
            { label: t('teacher_tab_students'), icon: Users, onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('students'); } },
            { label: t('teacher_tab_attendance'), icon: CalendarCheck, onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('attendance'); } },
            { label: t('teacher_tab_doubts'), icon: MessageCircleQuestion, onClick: () => { setCurrentView('dashboard'); setSelectedStudentDetailId?.(null); setTeacherTab('doubts'); } },
            { label: t('lesson_helper'), icon: MessageSquare, onClick: () => setCurrentView('teacher_ai') },
            { label: t('profile'), icon: User, onClick: () => setCurrentView('profile') },
          ]
        : activeRole === 'admin'
          ? [
              { label: t('admin_tab_overview'), icon: GraduationCap, onClick: () => { setCurrentView('dashboard'); setAdminTab('overview'); } },
              { label: t('admin_tab_users'), icon: Users, onClick: () => { setCurrentView('dashboard'); setAdminTab('users'); } },
              { label: t('admin_tab_academics'), icon: BookOpen, onClick: () => { setCurrentView('dashboard'); setAdminTab('academics'); } },
              { label: t('admin_tab_notices'), icon: BellRing, onClick: () => { setCurrentView('dashboard'); setAdminTab('notices'); } },
              { label: t('admin_tab_settings'), icon: Settings, onClick: () => { setCurrentView('dashboard'); setAdminTab('settings'); } },
              { label: t('nav_feedback'), icon: MessageSquareHeart, onClick: () => setCurrentView('feedback') },
            ]
          : [
              { label: t('nav_learn'), icon: BookOpen, onClick: () => setCurrentView('learn') },
              { label: t('nav_attendance'), icon: CalendarCheck, onClick: () => setCurrentView('attendance') },
              { label: t('nav_marks'), icon: GraduationCap, onClick: () => setCurrentView('marks') },
              { label: t('nav_scholarships'), icon: Award, onClick: () => setCurrentView('scholarships') },
              { label: t('profile'), icon: User, onClick: () => setCurrentView('profile') },
              { label: t('nav_feedback'), icon: MessageSquareHeart, onClick: () => setCurrentView('feedback') },
            ];

  return (
    <div
      className="md:hidden fixed inset-0 z-[80] bg-slate-950/50 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile menu"
      onClick={close}
    >
      <div
        className="w-[86vw] max-w-sm h-full bg-[var(--vg-surface)] text-[var(--vg-ink-primary)] border-l border-[var(--vg-border-hairline)] flex flex-col justify-between overflow-y-auto vg-sheet-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-xl flex items-center justify-center shrink-0">
                {currentUser.avatar}
              </span>
              <div className="min-w-0">
                <div className="font-display font-bold text-sm truncate">{currentUser.name}</div>
                <div className="text-[11px] text-[#475569] dark:text-slate-400 truncate capitalize">
                  {activeRole === 'student' ? currentUser.className : activeRole} · {schoolName}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Switch Account */}
          <button
            type="button"
            onClick={() => navigateItem(() => onOpenAuthModal?.())}
            className="w-full min-h-[44px] px-4 rounded-xl vg-bg-accent text-xs font-semibold flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 shrink-0" />
              <span>{t('switch_account_role')}</span>
            </span>
            <span className="uppercase text-[10px] opacity-90">{activeRole}</span>
          </button>

          {/* Navigation */}
          <div className="divide-y divide-slate-200/70 dark:divide-white/10 border-t border-slate-200/70 dark:border-white/10">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigateItem(item.onClick)}
                  className="w-full min-h-[46px] px-1 flex items-center gap-3 text-left text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                >
                  <Icon className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Theme, Low-Data, Language */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-white/10">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>{t('theme_light')}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[var(--vg-accent-ink)]" />
                    <span>{t('theme_dark')}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLowDataMode(!lowDataMode)}
                className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                  lowDataMode
                    ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/30'
                    : 'bg-slate-50 dark:bg-slate-800 text-[#0F172A] dark:text-slate-100 border-slate-200 dark:border-white/15'
                }`}
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>{lowDataMode ? '2G ON' : 'Low-Data'}</span>
              </button>
            </div>

            <div className="ios-segmented flex items-center gap-1">
              <Globe className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 ml-2 mr-1 shrink-0" />
              {[
                { code: 'en', label: 'EN' },
                { code: 'hi', label: 'हिन्दी' },
                { code: 'kn', label: 'ಕನ್ನಡ' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`flex-1 min-h-[36px] rounded-[11px] text-xs font-semibold ${
                    language === lang.code
                      ? 'bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-white'
                      : 'text-[#475569] dark:text-slate-400'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Info Links */}
          <div className="space-y-1 pt-2 border-t border-[var(--vg-border-hairline)] text-xs">
            <button type="button" onClick={() => navigateItem(() => openInfoModal?.('about'))} className="w-full min-h-[40px] flex items-center gap-2 text-[var(--vg-ink-secondary)] font-medium">
              <Info className="w-4 h-4" /> {t('footer_about')}
            </button>
            <button type="button" onClick={() => navigateItem(() => openInfoModal?.('offline'))} className="w-full min-h-[40px] flex items-center gap-2 text-[var(--vg-ink-secondary)] font-medium">
              <WifiOff className="w-4 h-4" /> {t('footer_offline_guide')}
            </button>
            <button type="button" onClick={() => navigateItem(() => openInfoModal?.('privacy'))} className="w-full min-h-[40px] flex items-center gap-2 text-[var(--vg-ink-secondary)] font-medium">
              <ShieldCheck className="w-4 h-4" /> {t('footer_privacy')}
            </button>
            <div className="pt-2 space-y-1.5 font-semibold">
              <a href={`tel:${helplinePhone}`} className="flex items-center gap-2 text-[var(--vg-accent-ink)]">
                <Phone className="w-3.5 h-3.5" /> {helplineDisplay}
              </a>
              <a href={`mailto:${supportEmail}`} className="flex items-center gap-2 text-[var(--vg-accent-ink)] break-all">
                <Mail className="w-3.5 h-3.5" /> {supportEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[var(--vg-border-hairline)] pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => navigateItem(signOut)}
            className="w-full min-h-[44px] rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-500/30 text-sm font-semibold flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" /> {t('sign_out')}
          </button>
        </div>
      </div>
    </div>
  );
};
