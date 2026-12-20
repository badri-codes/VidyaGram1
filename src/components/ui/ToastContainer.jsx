// VidyaGram - Global Accessible iOS-Style Toast Notification System
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const TONE_MAP = {
  success: {
    icon: CheckCircle2,
    classes:
      'bg-emerald-50/95 dark:bg-emerald-950/95 text-[#064E3B] dark:text-emerald-100 border-emerald-200 dark:border-emerald-700/60',
    iconColor: 'text-[#059669] dark:text-emerald-400',
  },
  error: {
    icon: AlertCircle,
    classes:
      'bg-rose-50/95 dark:bg-rose-950/95 text-rose-900 dark:text-rose-100 border-rose-200 dark:border-rose-700/60',
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    classes:
      'bg-amber-50/95 dark:bg-amber-950/95 text-[#7C2D12] dark:text-amber-100 border-amber-200 dark:border-amber-700/60',
    iconColor: 'text-[#D97706] dark:text-amber-400',
  },
  info: {
    icon: Info,
    classes:
      'bg-blue-50/95 dark:bg-slate-900/95 text-[#1E3A8A] dark:text-blue-100 border-blue-200 dark:border-blue-700/60',
    iconColor: 'text-[#1D4ED8] dark:text-blue-400',
  },
};

export const ToastContainer = () => {
  const { toasts = [], dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed top-4 inset-x-0 z-[100] flex flex-col items-center gap-2 px-3 pointer-events-none"
    >
      {toasts.map((toast) => {
        const tone = TONE_MAP[toast.type] || TONE_MAP.success;
        const Icon = tone.icon;

        return (
          <div
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto vg-sheet-enter max-w-md w-full sm:w-auto min-w-[260px] flex items-center gap-2.5 px-4 py-2.5 rounded-full border shadow-[0_14px_32px_-8px_rgba(15,23,42,0.28)] backdrop-blur-md text-xs sm:text-sm font-semibold ${tone.classes}`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${tone.iconColor}`} aria-hidden="true" />
            <span className="flex-1 leading-snug break-words">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-full opacity-70 hover:opacity-100 transition-opacity shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
