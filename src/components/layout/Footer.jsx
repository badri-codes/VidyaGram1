// VidyaGram - Application Footer
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';

export const Footer = () => {
  const { setCurrentView } = useApp();

  return (
    <footer className="border-t border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-[#141D2E]/80 mt-8 pt-6 pb-24 md:pb-8 text-xs text-slate-600 dark:text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="text-center md:text-left">
          <span className="font-extrabold text-slate-900 dark:text-slate-50">VidyaGram</span> · Built by{' '}
          <strong>Team AROHA</strong> for Rural Government Schools (Classes 1–12)
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 font-semibold">
          <button onClick={() => setCurrentView('downloads')} className="hover:text-blue-700 dark:hover:text-blue-300">
            Downloads
          </button>
          <button onClick={() => setCurrentView('virtual_labs')} className="hover:text-blue-700 dark:hover:text-blue-300">
            Virtual Labs
          </button>
          <button onClick={() => setCurrentView('scholarships')} className="hover:text-blue-700 dark:hover:text-blue-300">
            Scholarships
          </button>
          <button onClick={() => setCurrentView('feedback')} className="hover:text-blue-700 dark:hover:text-blue-300">
            Feedback
          </button>
        </div>
      </div>
    </footer>
  );
};
