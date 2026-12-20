// VidyaGram - Frosted-Glass iOS Top Header (Clickable Logo, Role Actions, Mobile Menu, Theme, Language, Account Switch)
// Created by Team AROHA

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { LANGUAGES } from '../../services/i18n';
import {
  Globe,
  Wifi,
  WifiOff,
  Zap,
  Bell,
  ArrowLeftRight,
  CheckCheck,
  MessageSquare,
  GraduationCap,
  Sun,
  Moon,
  Menu,
} from 'lucide-react';

export const Navbar = ({ onOpenAuthModal }) => {
  const {
    language,
    setLanguage,
    currentUser,
    activeRole,
    lowDataMode,
    setLowDataMode,
    simulateOffline,
    notifications,
    setNotifications,
    setCurrentView,
    goToRoleHome,
    setIsMobileMenuOpen,
    schoolSettings,
    theme,
    toggleTheme,
    t,
  } = useApp();

  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const langRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const schoolName = schoolSettings?.schoolName || currentUser.school || 'GHS Rampur 01';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setShowLangDropdown(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleLogoClick = () => {
    if (typeof goToRoleHome === 'function') {
      goToRoleHome();
    } else {
      setCurrentView('dashboard');
    }
  };

  return (
    <header className="relative z-20 bg-[var(--vg-surface)] border-b border-[var(--vg-border-hairline)]">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-1 sm:gap-3">
        {/* Clickable Brand Logo -> Returns to Active Role's Home */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="flex items-center gap-2 text-left min-w-0 shrink cursor-pointer hover:opacity-90 active:scale-[0.97] transition-all min-h-[44px]"
          aria-label="Return to VidyaGram home"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-center shadow-md shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="leading-tight min-w-0">
            <span className="font-display font-extrabold text-sm sm:text-lg tracking-tight text-[#0F172A] dark:text-slate-50 block truncate max-w-[92px] sm:max-w-none">
              {t('app_title', 'VidyaGram')}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-[#475569] dark:text-slate-300 truncate">
              {schoolName}
            </span>
          </div>
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Quick 1-Tap Ask Tutor Pill (iOS Accent — Zero Purple, Student / Teacher only) */}
          {(activeRole === 'student' || activeRole === 'teacher') && (
            <button
              type="button"
              onClick={() => setCurrentView(activeRole === 'teacher' ? 'teacher_ai' : 'doubts_ai')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold vg-bg-accent hover:opacity-90 shrink-0 min-h-[38px] transition-opacity"
              title="Open Study Tutor or Teacher Helper"
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span>{activeRole === 'teacher' ? 'Lesson Helper' : 'Ask Tutor'}</span>
            </button>
          )}

          {/* Theme Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            className="clay-pill min-w-[40px] min-h-[40px] flex items-center justify-center bg-white dark:bg-slate-800 text-[#0F172A] dark:text-slate-100 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-700 shrink-0"
            title={theme === 'dark' ? t('theme_light', 'Switch to Light Mode') : t('theme_dark', 'Switch to Dark Mode')}
            aria-label={t('toggle_theme', 'Toggle Light or Dark Theme')}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-[#1E3A8A]" />
            )}
          </button>

          {/* Low-Data / Online Pill */}
          <button
            type="button"
            onClick={() => setLowDataMode(!lowDataMode)}
            className={`hidden sm:flex clay-pill items-center gap-1 px-2.5 sm:px-3 min-h-[40px] text-xs font-semibold border transition-colors shrink-0 ${
              simulateOffline
                ? 'bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950 dark:text-rose-200'
                : lowDataMode
                  ? 'bg-amber-100 text-[#7C2D12] border-amber-200 dark:bg-amber-950 dark:text-amber-200'
                  : 'bg-emerald-50 text-[#064E3B] border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200'
            }`}
            title="Toggle Low-Data Mode"
            aria-label="Toggle Online / Low-Data Mode"
          >
            {simulateOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-rose-700 dark:text-rose-300 shrink-0" />
                <span className="hidden md:inline">{t('offline', 'Offline')}</span>
              </>
            ) : lowDataMode ? (
              <>
                <Zap className="w-3.5 h-3.5 text-[#C2410C] dark:text-amber-300 fill-current shrink-0" />
                <span className="hidden md:inline">{t('low_data_mode', 'Low-Data')}: ON</span>
                <span className="md:hidden text-[10px] font-mono-data">2G</span>
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5 text-[#0F766E] dark:text-emerald-300 shrink-0" />
                <span className="hidden lg:inline">{t('online', 'Online')} · {t('low_data_mode', 'Low-Data')}</span>
              </>
            )}
          </button>

          {/* Language Switcher */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              className="clay-pill flex items-center gap-1 px-2 sm:px-2.5 min-h-[40px] text-xs font-semibold bg-white dark:bg-slate-800 text-[#0F172A] dark:text-slate-100 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-700 shrink-0"
              aria-label="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-300 shrink-0" />
              <span className="uppercase font-mono-data">{language}</span>
            </button>

            {showLangDropdown && (
              <div className="clay-card ios-glass-strong absolute right-0 mt-2 w-48 p-2 z-50 text-xs vg-sheet-enter">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#475569] dark:text-slate-300">
                  Language
                </div>
                {LANGUAGES.slice(0, 3).map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      setShowLangDropdown(false);
                    }}
                    className={`w-full min-h-[40px] text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors ${
                      language === lang.code
                        ? 'bg-[#1D4ED8] text-white font-semibold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-[#0F172A] dark:text-slate-100 font-medium'
                    }`}
                  >
                    <span>
                      {lang.native} <span className="opacity-80">({lang.name})</span>
                    </span>
                    <span>{lang.flag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              className="clay-pill min-w-[40px] min-h-[40px] flex items-center justify-center bg-white dark:bg-slate-800 text-[#0F172A] dark:text-slate-100 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-700 relative shrink-0"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="font-mono-data absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifDropdown && (
              <div className="clay-card ios-glass-strong fixed sm:absolute right-2 sm:right-0 left-2 sm:left-auto top-16 sm:top-auto sm:mt-2 sm:w-80 p-4 z-50 text-xs space-y-3 vg-sheet-enter">
                <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 pb-2">
                  <span className="font-display font-bold text-[#0F172A] dark:text-slate-50">
                    {t('notifications', 'Notifications')}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[11px] text-[#1D4ED8] dark:text-blue-300 font-semibold flex items-center gap-1 hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark read
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-[#475569] dark:text-slate-300 text-center py-4">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-2xl border text-xs space-y-0.5 ${
                          n.read
                            ? 'bg-[#F4F6F9] dark:bg-slate-800/70 border-slate-200/70 dark:border-white/10'
                            : 'bg-blue-50/90 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/60'
                        }`}
                      >
                        <div className="font-bold text-[#0F172A] dark:text-slate-50">{n.title}</div>
                        <p className="text-[#475569] dark:text-slate-300 text-[11px] leading-relaxed">{n.body}</p>
                        <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account Switch Pill (Desktop & Tablet) */}
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="hidden sm:flex clay-pill items-center gap-1.5 sm:gap-2 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 pl-1 pr-2 sm:pr-3 py-1 border border-blue-200/90 dark:border-white/10 shrink-0 min-h-[42px]"
            title="Switch Account"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-100 dark:bg-blue-950 text-base sm:text-lg flex items-center justify-center shrink-0">
              {currentUser.avatar || '🧑‍🎓'}
            </span>
            <span className="hidden md:block text-left leading-tight">
              <span className="text-xs font-bold text-[#0F172A] dark:text-slate-50 block max-w-[96px] truncate">
                {currentUser.name.split(' ')[0]}
              </span>
              <span className="text-[10px] font-semibold text-[#1D4ED8] dark:text-blue-300 block capitalize">
                {activeRole === 'student' ? currentUser.className : activeRole}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 bg-[#1D4ED8] text-white text-[10px] sm:text-[11px] font-semibold px-2 py-1 rounded-full">
              <ArrowLeftRight className="w-3 h-3" />
              <span>{t('switch_btn', 'Switch')}</span>
            </span>
          </button>

          {/* Mobile Menu Drawer Trigger (< 768px) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen?.(true)}
            aria-label={t('menu_open', 'Open mobile menu')}
            className="md:hidden clay-pill min-w-[42px] min-h-[42px] flex items-center justify-center bg-[#1D4ED8] text-white shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
