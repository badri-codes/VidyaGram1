// VidyaGram - Branded Splash Loader & iOS Shimmer Skeleton Components
// Created by Team AROHA

import React from 'react';
import { GraduationCap, Sparkles } from 'lucide-react';

const LEARNING_TIPS = {
  en: [
    'Tip: Downloaded chapters work smoothly without internet.',
    'Tip: Tap the speaker button on any card to listen aloud.',
    'Tip: Each family member keeps private progress on this phone.',
  ],
  hi: [
    'सुझाव: डाउनलोड किए गए पाठ बिना इंटरनेट के चलते हैं।',
    'सुझाव: किसी भी कार्ड पर स्पीकर बटन दबाकर सुनें।',
    'सुझाव: हर विद्यार्थी की प्रगति इस फ़ोन पर अलग से सुरक्षित रहती है।',
  ],
  kn: [
    'ಸಲಹೆ: ಡೌನ್‌ಲೋಡ್ ಮಾಡಿದ ಪಾಠಗಳು ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ ಕೆಲಸ ಮಾಡುತ್ತವೆ.',
    'ಸಲಹೆ: ಯಾವುದೇ ಕಾರ್ಡ್‌ನಲ್ಲಿ ಸ್ಪೀಕರ್ ಬಟನ್ ಒತ್ತಿ ಪಾಠ ಕೇಳಿ.',
    'ಸಲಹೆ: ಕುಟುಂಬದ ಪ್ರತಿಯೊಬ್ಬರ ಪ್ರಗತಿ ಈ ಫೋನ್‌ನಲ್ಲಿ ಪ್ರತ್ಯೇಕವಾಗಿ ಉಳಿಯುತ್ತದೆ.',
  ],
};

export const AppSplashLoader = ({ language = 'en', message = 'Preparing your learning workspace...', lowDataMode = false }) => {
  const tips = LEARNING_TIPS[language] || LEARNING_TIPS.en;
  const tip = tips[0];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 vg-ambient-mesh flex flex-col items-center justify-center p-6 text-center"
    >
      <div className="clay-card max-w-sm w-full p-7 space-y-5 vg-sheet-enter">
        <div className="mx-auto w-16 h-16 rounded-[22px] bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-center shadow-[0_14px_30px_-8px_rgba(29,78,216,0.5)]">
          <GraduationCap className={`w-8 h-8 ${lowDataMode ? '' : 'animate-pulse'}`} />
        </div>

        <div className="space-y-1">
          <h2 className="font-display text-2xl font-extrabold text-[#0F172A]">VidyaGram</h2>
          <p className="text-xs font-medium text-[#475569]">{message}</p>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
          <div
            className={`h-full w-2/3 rounded-full ${
              lowDataMode
                ? 'bg-[#1D4ED8]'
                : 'bg-gradient-to-r from-[#1D4ED8] via-[#5B21B6] to-[#0F766E] vg-shimmer'
            }`}
          />
        </div>

        <div className="clay-sky px-3.5 py-2.5 text-xs font-medium flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#1D4ED8]" />
          <span>{tip}</span>
        </div>
      </div>
    </div>
  );
};

export const ShimmerBlock = ({ className = 'h-4 w-full rounded-xl', lowDataMode = false }) => (
  <div
    aria-hidden="true"
    className={`${lowDataMode ? 'bg-slate-200/80' : 'vg-shimmer'} ${className}`}
  />
);

export const DashboardSkeleton = ({ lowDataMode = false }) => (
  <div className="space-y-5" aria-busy="true" aria-label="Loading dashboard">
    <div className="flex items-center justify-between gap-3">
      <div className="space-y-2">
        <ShimmerBlock lowDataMode={lowDataMode} className="h-8 w-56 rounded-2xl" />
        <ShimmerBlock lowDataMode={lowDataMode} className="h-4 w-40 rounded-xl" />
      </div>
      <ShimmerBlock lowDataMode={lowDataMode} className="h-9 w-28 rounded-full" />
    </div>

    <div className="clay-card p-6 sm:p-7 space-y-4">
      <ShimmerBlock lowDataMode={lowDataMode} className="h-6 w-44 rounded-full" />
      <ShimmerBlock lowDataMode={lowDataMode} className="h-8 w-3/4 rounded-2xl" />
      <ShimmerBlock lowDataMode={lowDataMode} className="h-4 w-full rounded-xl" />
      <div className="flex gap-3 pt-2">
        <ShimmerBlock lowDataMode={lowDataMode} className="h-11 w-36 rounded-2xl" />
        <ShimmerBlock lowDataMode={lowDataMode} className="h-11 w-36 rounded-2xl" />
      </div>
    </div>

    <div className="grid grid-cols-3 gap-3">
      {[1, 2, 3].map((idx) => (
        <div key={idx} className="clay-card p-4 space-y-2.5">
          <ShimmerBlock lowDataMode={lowDataMode} className="h-3.5 w-20 rounded-lg" />
          <ShimmerBlock lowDataMode={lowDataMode} className="h-8 w-16 rounded-xl" />
        </div>
      ))}
    </div>
  </div>
);

export const LabBenchSkeleton = ({ lowDataMode = false }) => (
  <div className="clay-card p-6 space-y-4" aria-busy="true" aria-label="Loading virtual lab">
    <div className="flex items-center justify-between gap-4">
      <ShimmerBlock lowDataMode={lowDataMode} className="h-7 w-64 rounded-xl" />
      <ShimmerBlock lowDataMode={lowDataMode} className="h-9 w-28 rounded-full" />
    </div>
    <ShimmerBlock lowDataMode={lowDataMode} className="h-64 w-full rounded-3xl" />
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <ShimmerBlock lowDataMode={lowDataMode} className="h-16 w-full rounded-2xl" />
      <ShimmerBlock lowDataMode={lowDataMode} className="h-16 w-full rounded-2xl" />
    </div>
  </div>
);
