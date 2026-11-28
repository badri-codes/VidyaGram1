// VidyaGram - Application Footer
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';

export const Footer = () => {
  const { setCurrentView } = useApp();

  return (
    <footer className="border-t border-slate-200/80 bg-white/70 mt-8 pt-6 pb-24 md:pb-8 text-xs text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="text-center md:text-left">
          <span className="font-extrabold text-slate-900">VidyaGram</span> · Built by{' '}
          <strong>Team AROHA</strong> for Rural Government Schools (Classes 1–12)
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 font-semibold">
          <button onClick={() => setCurrentView('downloads')} className="hover:text-blue-700">
            Downloads
          </button>
          <button onClick={() => setCurrentView('virtual_labs')} className="hover:text-blue-700">
            Virtual Labs
          </button>
          <button onClick={() => setCurrentView('scholarships')} className="hover:text-blue-700">
            Scholarships
          </button>
          <button onClick={() => setCurrentView('feedback')} className="hover:text-blue-700">
            Feedback
          </button>
        </div>
      </div>
    </footer>
  );
};
