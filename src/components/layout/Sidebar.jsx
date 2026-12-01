// VidyaGram - Compact Frosted-Glass Desktop Sidebar (5 Core Destinations)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveHub } from '../../utils/navigation';
import {
  Home,
  Sparkles,
  FlaskConical,
  DownloadCloud,
  LayoutGrid,
  LogOut,
  ArrowLeftRight,
} from 'lucide-react';

export const Sidebar = ({ onOpenAuthModal }) => {
  const { currentView, setCurrentView, downloads, completedLabs, currentUser, signOut, t } = useApp();
  const activeHub = getActiveHub(currentView);

  const navItems = [
    { id: 'dashboard', label: t('nav_home', 'Home'), icon: Home },
    {
      id: 'virtual_labs',
      label: t('nav_virtual_labs', 'Virtual Labs'),
      icon: FlaskConical,
      badge: completedLabs.length > 0 ? `${completedLabs.length}/8` : undefined,
    },
    { id: 'doubts_ai', label: t('nav_ai_tutor', 'AI Tutor'), icon: Sparkles },
    {
      id: 'downloads',
      label: t('nav_downloads', 'Downloads'),
      icon: DownloadCloud,
      badge: downloads.length > 0 ? downloads.length : undefined,
    },
    { id: 'more', label: t('nav_more', 'More'), icon: LayoutGrid },
  ];

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0">
      <div className="clay-card ios-glass-strong p-3.5 sticky top-20 space-y-2">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#475569]">
          Navigation
        </div>

        <nav aria-label="Primary Navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeHub === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-[18px] text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white shadow-[0_8px_18px_-6px_rgba(29,78,216,0.45)]'
                    : 'text-[#0F172A] hover:bg-blue-50/80 hover:text-[#1D4ED8]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-[#1D4ED8]'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`font-mono-data text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-white/25 text-white' : 'bg-blue-100 text-[#1E3A8A]'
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
        <div className="pt-3 mt-2 border-t border-slate-200/70 space-y-2">
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="w-full p-2.5 rounded-2xl bg-[#F4F6F9] hover:bg-blue-50/80 border border-slate-200/70 flex items-center justify-between gap-2 text-left transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white text-lg flex items-center justify-center shrink-0 shadow-2xs">
                {currentUser.avatar}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F172A] truncate">{currentUser.name}</div>
                <div className="text-[10px] font-medium text-[#475569] truncate">{currentUser.className}</div>
              </div>
            </div>
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
          </button>

          <button
            type="button"
            onClick={signOut}
            className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:text-rose-700 hover:bg-rose-50/80 flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
