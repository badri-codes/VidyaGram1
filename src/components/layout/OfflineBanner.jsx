// VidyaGram - Subtle Low-Data & Offline Status Banners
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { WifiOff, Zap } from 'lucide-react';

export const OfflineBanner = () => {
  const { simulateOffline, lowDataMode, setCurrentView, t } = useApp();

  if (!simulateOffline && !lowDataMode) return null;

  return (
    <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 space-y-2">
      {simulateOffline && (
        <div className="clay-coral px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <WifiOff className="w-4 h-4 shrink-0 text-rose-800" />
            <span>
              <strong>{t('offline_mode')}:</strong> {t('offline_desc')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('downloads')}
            className="underline font-bold text-rose-900 shrink-0"
          >
            {t('nav_downloads')} →
          </button>
        </div>
      )}

      {lowDataMode && (
        <div className="clay-amber px-4 py-2 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <Zap className="w-4 h-4 shrink-0 text-[#C2410C] fill-current" />
            <span>{t('low_data_active')}</span>
          </div>
          <span className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/80 text-[#7C2D12]">
            DATA SAVER
          </span>
        </div>
      )}
    </div>
  );
};
