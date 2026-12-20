// VidyaGram - iOS Slide-Over Mobile Menu Drawer (< 768px)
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
  Sparkles,
  Users,
  BellRing,
  Settings,
  ClipboardList,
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

  const quickLinks =
    activeRole === 'teacher'
      ? [
          { label: 'Overview', icon: BookOpen, onClick: () => { setCurrentView('dashboard'); setTeacherTab('overview'); } },
          { label: '1-Tap Attendance', icon: CalendarCheck, onClick: () => { setCurrentView('dashboard'); setTeacherTab('attendance'); } },
          { label: 'Classes & Homework', icon: ClipboardList, onClick: () => { setCurrentView('dashboard'); setTeacherTab('homework'); } },
          { label: 'Student Doubts', icon: MessageCircleQuestion, onClick: () => { setCurrentView('dashboard'); setTeacherTab('doubts'); } },
          { label: 'GuruSahayak AI', icon: Sparkles, onClick: () => setCurrentView('teacher_ai') },
          { label: 'Profile & Settings', icon: User, onClick: () => setCurrentView('profile') },
        ]
      : activeRole === 'admin'
        ? [
            { label: 'School Overview', icon: GraduationCap, onClick: () => { setCurrentView('dashboard'); setAdminTab('overview'); } },
            { label: 'Users & Classes', icon: Users, onClick: () => { setCurrentView('dashboard'); setAdminTab('users'); } },
            { label: 'Academics', icon: BookOpen, onClick: () => { setCurrentView('dashboard'); setAdminTab('academics'); } },
            { label: 'Notices & Scholarships', icon: BellRing, onClick: () => { setCurrentView('dashboard'); setAdminTab('notices'); } },
            { label: 'School Settings', icon: Settings, onClick: () => { setCurrentView('dashboard'); setAdminTab('settings'); } },
            { label: 'Feedback Desk', icon: MessageSquareHeart, onClick: () => setCurrentView('feedback') },
          ]
        : [
            { label: t('nav_learn', 'Learn Hub'), icon: BookOpen, onClick: () => setCurrentView('learn') },
            { label: t('nav_attendance', 'Attendance'), icon: CalendarCheck, onClick: () => setCurrentView('attendance') },
            { label: t('nav_marks', 'Marks & Progress'), icon: GraduationCap, onClick: () => setCurrentView('marks') },
            { label: t('nav_scholarships', 'Scholarships'), icon: Award, onClick: () => setCurrentView('scholarships') },
            { label: t('profile', 'Profile & Settings'), icon: User, onClick: () => setCurrentView('profile') },
            { label: t('nav_feedback', 'Feedback'), icon: MessageSquareHeart, onClick: () => setCurrentView('feedback') },
          ];

  return (
    <div
      className="md:hidden fixed inset-0 z-[80] bg-slate-950/55 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile menu"
      onClick={close}
    >
      <div
        className="w-[88vw] max-w-sm h-full bg-[var(--vg-surface)] text-[var(--vg-ink-primary)] shadow-2xl flex flex-col justify-between overflow-y-auto vg-sheet-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 space-y-4">
          {/* Drawer Header */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950 text-2xl flex items-center justify-center shrink-0">
                {currentUser.avatar}
              </span>
              <div className="min-w-0">
                <div className="font-display font-bold text-sm truncate text-[#0F172A] dark:text-slate-50">
                  {currentUser.name}
                </div>
                <div className="text-[11px] font-medium text-[#475569] dark:text-slate-300 truncate">
                  {currentUser.className} · {schoolName}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="min-w-[44px] min-h-[44px] rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#0F172A] dark:text-slate-100 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Switch Account / Role */}
          <button
            type="button"
            onClick={() => navigateItem(() => onOpenAuthModal?.())}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white text-xs font-bold flex items-center justify-between shadow-sm active:scale-[0.98]"
          >
            <span className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 shrink-0" />
              <span>{t('menu_switch_role', 'Switch Account / Role')}</span>
            </span>
            <span className="uppercase text-[10px] bg-white/20 px-2 py-0.5 rounded-full">
              {activeRole}
            </span>
          </button>

          {/* Secondary Navigation */}
          <div className="space-y-1">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {t('menu_quick_links', 'Quick Links')}
            </div>
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigateItem(item.onClick)}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-2xl flex items-center gap-3 text-left text-xs font-semibold text-[#0F172A] dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-slate-800 active:scale-[0.98]"
                >
                  <Icon className="w-4 h-4 text-[#1D4ED8] dark:text-blue-300 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Theme, Low-Data & Language Controls */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200/70 dark:border-white/10">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#475569] dark:text-slate-400">
              {t('menu_preferences', 'Preferences')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[44px] px-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-[#F4F6F9] dark:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>{t('theme_light', 'Light')}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[#1E3A8A]" />
                    <span>{t('theme_dark', 'Dark')}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setLowDataMode(!lowDataMode)}
                className={`min-h-[44px] px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                  lowDataMode
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-[#7C2D12] dark:text-amber-200 border-amber-300 dark:border-amber-700'
                    : 'bg-[#F4F6F9] dark:bg-slate-800 text-[#0F172A] dark:text-slate-100 border-slate-200 dark:border-white/10'
                }`}
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>{lowDataMode ? '2G ON' : 'Low-Data'}</span>
              </button>
            </div>

            <div className="p-2 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800 flex items-center gap-1">
              <Globe className="w-4 h-4 text-[#1D4ED8] dark:text-blue-300 mx-1.5 shrink-0" />
              {[
                { code: 'en', label: 'EN' },
                { code: 'hi', label: 'हिन्दी' },
                { code: 'kn', label: 'ಕನ್ನಡ' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-bold transition-colors ${
                    language === lang.code
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Guides & Helpline */}
          <div className="space-y-1.5 pt-3 border-t border-slate-200/70 dark:border-white/10 text-xs">
            <button
              type="button"
              onClick={() => navigateItem(() => openInfoModal?.('about'))}
              className="w-full min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
            >
              <Info className="w-4 h-4 shrink-0" /> {t('footer_about', 'About VidyaGram')}
            </button>
            <button
              type="button"
              onClick={() => navigateItem(() => openInfoModal?.('offline'))}
              className="w-full min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
            >
              <WifiOff className="w-4 h-4 shrink-0" /> {t('footer_offline_guide', 'Offline Guide')}
            </button>
            <button
              type="button"
              onClick={() => navigateItem(() => openInfoModal?.('privacy'))}
              className="w-full min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" /> {t('footer_privacy', 'Privacy & Safety')}
            </button>

            <div className="pt-2 space-y-1 px-3">
              <a
                href={`tel:${helplinePhone}`}
                className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-300 font-semibold min-h-[36px]"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" /> {helplineDisplay}
              </a>
              <a
                href={`mailto:${supportEmail}`}
                className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-300 font-semibold min-h-[36px] break-all"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" /> {supportEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Sign Out */}
        <div className="p-4 border-t border-slate-200/70 dark:border-white/10 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => navigateItem(signOut)}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800 text-xs font-bold flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t('sign_out', 'Sign Out')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
