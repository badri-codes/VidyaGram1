// VidyaGram - Reusable Tactile iOS-Clay Button Component
// Created by Team AROHA

import React from 'react';
import { Loader2, Check } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white border border-white/20 shadow-[0_10px_22px_-6px_rgba(29,78,216,0.42),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:from-[#2563EB] hover:to-[#1D4ED8]',
  secondary:
    'bg-white text-[#0F172A] border border-slate-200/90 shadow-[0_8px_18px_-6px_rgba(15,23,42,0.1),inset_2px_2px_4px_rgba(255,255,255,0.95)] hover:bg-slate-50',
  glass:
    'ios-glass text-[#0F172A] hover:bg-white/90 shadow-[0_6px_16px_-6px_rgba(15,23,42,0.12)]',
  pill:
    'rounded-full bg-white text-[#0F172A] border border-slate-200/80 shadow-[0_4px_12px_-3px_rgba(15,23,42,0.08),inset_2px_2px_4px_rgba(255,255,255,0.85)] hover:bg-blue-50/70',
  ghost:
    'bg-transparent text-[#475569] hover:text-[#0F172A] hover:bg-slate-200/55 shadow-none border border-transparent',
  danger:
    'bg-gradient-to-b from-[#DC2626] to-[#B91C1C] text-white border border-white/20 shadow-[0_10px_20px_-6px_rgba(220,38,38,0.36),inset_0_1px_1px_rgba(255,255,255,0.3)] hover:from-[#EF4444] hover:to-[#DC2626]',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs gap-1.5 rounded-[14px]',
  md: 'px-4.5 py-2.5 text-xs sm:text-sm gap-2 rounded-[18px]',
  lg: 'px-6 py-3.5 text-sm sm:text-base gap-2.5 rounded-[20px]',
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
      className={`group font-ui relative inline-flex items-center justify-center font-semibold tracking-tight select-none transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.96] disabled:opacity-55 disabled:cursor-not-allowed disabled:active:scale-100 ${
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
        LeftIcon && <LeftIcon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-105" />
      )}

      <span className="truncate">{children}</span>

      {!loading && !success && RightIcon && (
        <RightIcon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </button>
  );
};
