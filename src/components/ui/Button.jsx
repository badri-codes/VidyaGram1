// VidyaGram - Flat Minimalist iOS Button Component (High-Contrast Light & Dark)
// Created by Team AROHA

import React from 'react';
import { Loader2, Check } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#1D4ED8] text-white border border-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:border-[#2563EB] dark:hover:bg-[#1D4ED8]',
  secondary:
    'bg-white text-[#0F172A] border border-slate-300 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:border-white/15 dark:hover:bg-[#334155]',
  glass:
    'bg-slate-100 text-[#0F172A] border border-slate-200 hover:bg-slate-200 dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:border-white/15 dark:hover:bg-[#334155]',
  pill:
    'rounded-full bg-white text-[#0F172A] border border-slate-300 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:border-white/15 dark:hover:bg-[#334155]',
  ghost:
    'bg-transparent text-[#475569] hover:text-[#0F172A] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 border border-transparent',
  danger:
    'bg-[#DC2626] text-white border border-[#DC2626] hover:bg-[#B91C1C]',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs gap-1.5 rounded-xl min-h-[38px]',
  md: 'px-4 py-2.5 text-xs sm:text-sm gap-2 rounded-xl min-h-[44px]',
  lg: 'px-5 py-3 text-sm sm:text-base gap-2 rounded-xl min-h-[48px]',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  success = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  type = 'button',
  ...props
}) => {
  const isDisabled = disabled || loading;
  const isPill = variant === 'pill';

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`group font-ui relative inline-flex items-center justify-center font-semibold tracking-tight select-none transition-colors duration-150 active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed disabled:active:scale-100 ${
        SIZE_CLASSES[size] || SIZE_CLASSES.md
      } ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${
        isPill ? '!rounded-full' : ''
      } ${fullWidth ? 'w-full' : ''} ${
        loading ? 'animate-pulse' : ''
      } ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
      ) : success ? (
        <Check className="w-4 h-4 shrink-0" />
      ) : (
        LeftIcon && <LeftIcon className="w-4 h-4 shrink-0" />
      )}

      <span className="truncate">{children}</span>

      {!loading && !success && RightIcon && (
        <RightIcon className="w-4 h-4 shrink-0" />
      )}
    </button>
  );
};
