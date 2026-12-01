// VidyaGram - Frosted-Glass iOS Top Header (Language, Low-Data, Ask AI Pill, Notifications, Avatar + Switch)
// Created by Team AROHA

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { LANGUAGES } from '../../services/i18n';
import { Globe, Wifi, WifiOff, Zap, Bell, ArrowLeftRight, CheckCheck, Sparkles, GraduationCap, Sun, Moon } from 'lucide-react';

export const Navbar = ({ onOpenAuthModal }) => {
  const {
    language,
    setLanguage,
    currentUser,
    lowDataMode,
    setLowDataMode,
    simulateOffline,
    notifications,
    setNotifications,
    setCurrentView,
    theme,
    toggleTheme,
    t,
  } = useApp();

  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const langRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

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

  return (
    <header className="sticky top-0 z-40 ios-glass-strong border-b border-white/60">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => setCurrentView('dashboard')}
          className="flex items-center gap-2 text-left min-w-0 shrink active:scale-[0.97] transition-transform"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-center shadow-md shrink-0">
            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="leading-tight min-w-0">
            <span className="font-display font-extrabold text-sm sm:text-lg tracking-tight text-[#0F172A] block truncate max-w-[96px] sm:max-w-none">
              {t('app_title')}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-[#475569] truncate">
              {currentUser.school}
            </span>
          </div>
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Quick 1-Tap Ask AI / Doubt Pill */}
          <button
            type="button"
            onClick={() => setCurrentView('doubts_ai')}
            className="hidden sm:inline-flex clay-pill items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#5B21B6] text-white hover:bg-[#4C1D95] shrink-0"
            title="Ask VidyaMitra AI or Teacher Doubt"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Ask AI</span>
          </button>

          {/* Animated Light / Dark Theme Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            className="clay-pill p-2 bg-white text-[#0F172A] border border-slate-200 hover:bg-slate-50 relative shrink-0 overflow-hidden"
            title={theme === 'dark' ? t('theme_light', 'Switch to Light Mode') : t('theme_dark', 'Switch to Dark Mode')}
            aria-label={t('toggle_theme', 'Toggle Light or Dark Theme')}
            aria-pressed={theme === 'dark'}
          >
            <span className={`block transition-transform duration-300 ${theme === 'dark' ? 'rotate-0 scale-100' : 'rotate-12 scale-100'}`}>
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-[#1E3A8A]" />
              )}
            </span>
          </button>

          {/* Single Online / Low-Data Pill */}
          <button
            type="button"
            onClick={() => setLowDataMode(!lowDataMode)}
            className={`clay-pill flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-semibold border transition-colors shrink-0 ${
              simulateOffline
                ? 'bg-rose-100 text-rose-900 border-rose-200'
                : lowDataMode
                  ? 'bg-amber-100 text-[#7C2D12] border-amber-200'
                  : 'bg-emerald-50 text-[#064E3B] border-emerald-200'
            }`}
            title="Toggle Low-Data Mode"
            aria-label="Toggle Online / Low-Data Mode"
          >
            {simulateOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                <span className="hidden md:inline">{t('offline')}</span>
              </>
            ) : lowDataMode ? (
              <>
                <Zap className="w-3.5 h-3.5 text-[#C2410C] fill-current shrink-0" />
                <span className="hidden md:inline">{t('low_data_mode')}: ON</span>
                <span className="md:hidden text-[10px] font-mono-data">2G</span>
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                <span className="hidden lg:inline">{t('online')} · {t('low_data_mode')}</span>
              </>
            )}
          </button>

          {/* Single Language Switcher */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              className="clay-pill flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-xs font-semibold bg-white text-[#0F172A] border border-slate-200 hover:bg-slate-50 shrink-0"
              aria-label="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
              <span className="uppercase font-mono-data">{language}</span>
            </button>

            {showLangDropdown && (
              <div className="clay-card ios-glass-strong absolute right-0 mt-2 w-48 p-2 z-50 text-xs vg-sheet-enter">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#475569]">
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
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors ${
                      language === lang.code
                        ? 'bg-[#1D4ED8] text-white font-semibold'
                        : 'hover:bg-slate-100 text-[#0F172A] font-medium'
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
              className="clay-pill p-2 bg-white text-[#0F172A] border border-slate-200 hover:bg-slate-50 relative shrink-0"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="font-mono-data absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifDropdown && (
              <div className="clay-card ios-glass-strong absolute right-0 mt-2 w-72 sm:w-80 p-4 z-50 text-xs space-y-3 vg-sheet-enter">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                  <span className="font-display font-bold text-[#0F172A]">{t('notifications')}</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[11px] text-[#1D4ED8] font-semibold flex items-center gap-1 hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark read
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-[#475569] text-center py-4">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-2xl border text-xs space-y-0.5 ${
                          n.read ? 'bg-[#F4F6F9] border-slate-200/70' : 'bg-blue-50/80 border-blue-200'
                        }`}
                      >
                        <div className="font-bold text-[#0F172A]">{n.title}</div>
                        <p className="text-[#475569] text-[11px] leading-relaxed">{n.body}</p>
                        <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Prominent Avatar + Name + Switch Pill */}
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="clay-pill flex items-center gap-1 sm:gap-2 bg-white hover:bg-blue-50 pl-1 pr-1.5 sm:pr-3 py-1 border border-blue-200/90 shrink-0"
            title="Switch Account"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-100 text-base sm:text-lg flex items-center justify-center shrink-0">
              {currentUser.avatar || '🧑‍🎓'}
            </span>
            <span className="hidden md:block text-left leading-tight">
              <span className="text-xs font-bold text-[#0F172A] block max-w-[96px] truncate">
                {currentUser.name.split(' ')[0]}
              </span>
              <span className="text-[10px] font-semibold text-[#1D4ED8] block">
                {currentUser.className}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 bg-[#1D4ED8] text-white text-[10px] sm:text-[11px] font-semibold px-1.5 sm:px-2 py-1 rounded-full">
              <ArrowLeftRight className="w-3 h-3" />
              <span className="hidden sm:inline">{t('switch_btn')}</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
