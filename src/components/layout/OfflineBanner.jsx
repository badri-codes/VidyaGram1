// VidyaGram - Status Indicator Banners (Offline & Low-Data Saver)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { WifiOff, Zap, DownloadCloud, AlertCircle } from 'lucide-react';

export const OfflineBanner = () => {
  const { simulateOffline, lowDataMode, setCurrentView } = useApp();

  if (!simulateOffline && !lowDataMode) return null;

  return (
    <div className="space-y-1">
      {simulateOffline && (
        <div className="bg-red-600 text-white px-4 py-2 text-xs flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>
              <strong>Simulated Offline Mode Active:</strong> You are browsing downloaded notes, saved recordings, and offline virtual labs. Live Zoom sessions and cloud AI require internet.
            </span>
          </div>
          <button
            onClick={() => setCurrentView('downloads')}
            className="underline font-bold text-white hover:text-red-100 shrink-0 ml-3"
          >
            View Offline Vault
          </button>
        </div>
      )}

      {lowDataMode && !simulateOffline && (
        <div className="bg-amber-600 text-white px-4 py-1.5 text-xs flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 shrink-0 fill-current" />
            <span>
              <strong>Low-Data Mode Active:</strong> Video autoplay paused, images compressed, and lightweight formulas prioritized for rural bandwidth conservation.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
