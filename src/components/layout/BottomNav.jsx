// VidyaGram - Sticky Frosted-Glass iOS Mobile Bottom Tab Bar (< 768px)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { getActiveHub } from '../../utils/navigation';
import { Home, FlaskConical, Sparkles, DownloadCloud, LayoutGrid } from 'lucide-react';

export const BottomNav = () => {
  const { currentView, setCurrentView, downloads, t } = useApp();
  const activeHub = getActiveHub(currentView);

  const items = [
    { id: 'dashboard', label: t('nav_home', 'Home'), icon: Home },
    { id: 'virtual_labs', label: t('nav_labs_short', 'Labs'), icon: FlaskConical },
    { id: 'doubts_ai', label: t('nav_ai_tutor', 'AI Tutor'), icon: Sparkles },
    { id: 'downloads', label: t('nav_downloads', 'Downloads'), icon: DownloadCloud, count: downloads.length },
    { id: 'more', label: t('nav_more', 'More'), icon: LayoutGrid },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 bg-gradient-to-t from-[var(--vg-canvas)] via-[var(--vg-canvas)]/90 to-transparent"
    >
      <div className="ios-glass-strong rounded-[26px] shadow-[0_12px_32px_-8px_rgba(15,23,42,0.18)] px-1.5 py-1.5 flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeHub === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentView(item.id)}
              className={`relative flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-[18px] transition-all duration-200 active:scale-[0.94] min-w-0 ${
                isActive
                  ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-[#475569]'}`} />
              <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full leading-tight">
                {item.label}
              </span>
              {typeof item.count === 'number' && item.count > 0 && !isActive && (
                <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-[#0F766E]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
