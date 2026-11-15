// VidyaGram - Responsive Accessible Navigation Bar
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LANGUAGES } from '../../services/i18n';
import { 
  Globe, 
  Wifi, 
  WifiOff, 
  Bell, 
  Menu, 
  X, 
  User, 
  Zap, 
  DownloadCloud, 
  Shield, 
  HelpCircle,
  Sparkles
} from 'lucide-react';

export const Navbar = ({ onToggleSidebar, onOpenAuthModal }) => {
  const { 
    language, 
    setLanguage, 
    activeRole, 
    currentUser, 
    lowDataMode, 
    setLowDataMode, 
    simulateOffline, 
    notifications,
    setCurrentView,
    t 
  } = useApp();

  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Menu Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden"
            title="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div 
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 flex items-center justify-center font-extrabold shadow-sm">
              VG
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight text-slate-900">VidyaGram</span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded">AROHA</span>
              </div>
              <p className="hidden sm:block text-[10px] text-slate-500 -mt-1">
                Inclusive Digital Learning for Govt. Schools
              </p>
            </div>
          </div>
        </div>

        {/* Right Tools Bar: Language Selector, Low-Data Mode, Notifications, Role Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Low-Data Saver Button */}
          <button
            onClick={() => setLowDataMode(!lowDataMode)}
            className={`hidden md:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-xl border transition-colors ${
              lowDataMode 
                ? 'bg-amber-100 border-amber-300 text-amber-900 font-bold' 
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Low-Data Bandwidth Saver"
          >
            <Zap className={`w-3.5 h-3.5 ${lowDataMode ? 'text-amber-600 fill-current' : 'text-slate-400'}`} />
            <span>{lowDataMode ? 'Low-Data: ON' : 'Low-Data Mode'}</span>
          </button>

          {/* Offline Indicator Pill */}
          {simulateOffline ? (
            <span className="flex items-center gap-1 text-[11px] font-bold bg-red-100 text-red-700 px-2.5 py-1 rounded-xl">
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Offline</span>
            </span>
          ) : (
            <span className="hidden lg:flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Online</span>
            </span>
          )}

          {/* Multilingual Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700"
              title="Change Preferred Language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span className="uppercase">{language}</span>
              <span className="text-[10px] text-slate-400">▼</span>
            </button>

            {showLangDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-50 text-xs">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Select Regional Language
                </div>
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setShowLangDropdown(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between transition-colors ${
                      language === lang.code ? 'bg-amber-50 text-amber-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{lang.native} ({lang.name})</span>
                    <span>{lang.flag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>

            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 text-xs space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-bold text-slate-800">Notifications & Alerts</span>
                  <span className="text-[10px] text-slate-400">{notifications.length} total</span>
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-0.5">
                      <div className="font-semibold text-slate-800">{n.title}</div>
                      <p className="text-slate-500 text-[11px] leading-relaxed">{n.body}</p>
                      <span className="text-[9px] text-slate-400">{n.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Active Role Switcher Pill */}
          <button
            onClick={onOpenAuthModal}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border border-slate-200"
            title="Switch User Role / Demo Profiles"
          >
            <div className="w-5 h-5 rounded-full bg-amber-500 text-slate-900 text-[10px] font-bold flex items-center justify-center">
              {currentUser.avatar || 'U'}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <span className="text-slate-900 block truncate max-w-[100px]">{currentUser.name}</span>
              <span className="text-[10px] text-amber-700 capitalize block">{activeRole}</span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
