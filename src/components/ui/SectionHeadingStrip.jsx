// VidyaGram - Reusable Distinct Heading-Only Card Strip (Unclumped Sections)
// Created by Team AROHA

import React from 'react';

const TONE_MAP = {
  blue: {
    container:
      'bg-blue-50/75 dark:bg-blue-500/10 border-blue-200/70 dark:border-blue-500/25 border-l-4 border-l-[#1D4ED8] dark:border-l-blue-400',
    icon: 'text-[#1D4ED8] dark:text-blue-400',
  },
  emerald: {
    container:
      'bg-emerald-50/75 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/25 border-l-4 border-l-[#059669] dark:border-l-emerald-400',
    icon: 'text-[#059669] dark:text-emerald-400',
  },
  amber: {
    container:
      'bg-amber-50/80 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/25 border-l-4 border-l-[#D97706] dark:border-l-amber-400',
    icon: 'text-[#C2410C] dark:text-amber-400',
  },
  teal: {
    container:
      'bg-teal-50/75 dark:bg-teal-500/10 border-teal-200/70 dark:border-teal-500/25 border-l-4 border-l-[#0F766E] dark:border-l-teal-400',
    icon: 'text-[#0F766E] dark:text-teal-400',
  },
  rose: {
    container:
      'bg-rose-50/75 dark:bg-rose-500/10 border-rose-200/70 dark:border-rose-500/25 border-l-4 border-l-[#E11D48] dark:border-l-rose-400',
    icon: 'text-[#BE123C] dark:text-rose-400',
  },
  slate: {
    container:
      'bg-slate-100/85 dark:bg-slate-800/70 border-slate-200 dark:border-white/10 border-l-4 border-l-[#475569] dark:border-l-slate-400',
    icon: 'text-[#475569] dark:text-slate-300',
  },
};

export const SectionHeadingStrip = ({
  title,
  icon: Icon,
  tone = 'blue',
  right,
  as = 'h2',
  className = '',
}) => {
  const styles = TONE_MAP[tone] || TONE_MAP.blue;
  const HeadingTag = as;

  return (
    <div
      className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${styles.container} ${className}`}
    >
      <HeadingTag className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2.5 tracking-tight min-w-0">
        {Icon && <Icon className={`w-5 h-5 shrink-0 ${styles.icon}`} aria-hidden="true" />}
        <span className="truncate">{title}</span>
      </HeadingTag>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
};
