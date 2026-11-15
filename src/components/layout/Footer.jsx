// VidyaGram - Application Footer
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { Heart, Globe, ShieldCheck, DownloadCloud } from 'lucide-react';

export const Footer = () => {
  const { setCurrentView } = useApp();

  return (
    <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-center md:text-left">
          <span className="font-bold text-slate-800">VidyaGram</span>
          <span>·</span>
          <span>Designed with care by <strong>Team AROHA</strong> for Government Schools (Classes 1–12)</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          <button onClick={() => setCurrentView('downloads')} className="hover:text-amber-600 transition-colors">
            Offline Vault
          </button>
          <span>·</span>
          <button onClick={() => setCurrentView('virtual_labs')} className="hover:text-amber-600 transition-colors">
            Virtual Labs
          </button>
          <span>·</span>
          <button onClick={() => setCurrentView('scholarships')} className="hover:text-amber-600 transition-colors">
            Scholarships
          </button>
          <span>·</span>
          <button onClick={() => setCurrentView('feedback')} className="hover:text-amber-600 transition-colors">
            Feedback & Grievances
          </button>
        </div>

        <div className="text-[11px] text-slate-400 text-center md:text-right">
          Complies with National Digital Education Architecture (NDEAR) & NCERT syllabus standards.
        </div>
      </div>
    </footer>
  );
};
