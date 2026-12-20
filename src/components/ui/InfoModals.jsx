// VidyaGram - Footer Information Modals (About, Offline Guide, Privacy & Safety)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { Button } from './Button';
import {
  X,
  GraduationCap,
  WifiOff,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';

export const InfoModals = () => {
  const { infoModal, closeInfoModal, schoolSettings, t } = useApp();

  if (!infoModal) return null;

  const schoolName = schoolSettings?.schoolName || 'GHS Rampur 01';
  const helplinePhone = schoolSettings?.helplinePhone || '+918023456789';
  const helplineDisplay = schoolSettings?.helplineDisplay || '+91 80 2345 6789';
  const supportEmail = schoolSettings?.supportEmail || 'support@vidyagram.edu.in';
  const address = schoolSettings?.address || 'Main Road, Rampur, Karnataka 560099';

  return (
    <div
      className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Information dialog"
      onClick={closeInfoModal}
    >
      <div
        className="clay-card ios-glass-strong w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 max-h-[88vh] overflow-y-auto space-y-4 vg-sheet-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {infoModal === 'about' && (
              <span className="p-2.5 rounded-2xl bg-blue-100 text-[#1D4ED8] shrink-0">
                <GraduationCap className="w-5 h-5" />
              </span>
            )}
            {infoModal === 'offline' && (
              <span className="p-2.5 rounded-2xl bg-amber-100 text-[#C2410C] shrink-0">
                <WifiOff className="w-5 h-5" />
              </span>
            )}
            {infoModal === 'privacy' && (
              <span className="p-2.5 rounded-2xl bg-emerald-100 text-[#0F766E] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-slate-50 truncate">
                {infoModal === 'about' && t('footer_about', 'About VidyaGram')}
                {infoModal === 'offline' && t('footer_offline_guide', 'Offline Learning Guide')}
                {infoModal === 'privacy' && t('footer_privacy', 'Privacy & Safety')}
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-300">{schoolName} · Team AROHA</p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeInfoModal}
            aria-label="Close dialog"
            className="min-w-[44px] min-h-[44px] rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-[#475569] dark:text-slate-200 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {infoModal === 'about' && (
          <div className="space-y-3 text-xs sm:text-sm text-[#475569] dark:text-slate-300">
            <p className="font-reading leading-relaxed">
              <strong className="text-[#0F172A] dark:text-slate-100 font-ui">VidyaGram</strong> is an
              offline-first digital learning platform built for rural Indian government schools
              (Classes 1–12). Designed for shared family smartphones and 2G/3G networks, it unites
              students, teachers, and school administrators in English, Hindi, and Kannada.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="clay-sky p-3.5 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> NCERT Aligned
                </div>
                <p className="opacity-85">Interactive science labs, quizzes, and revision packs.</p>
              </div>
              <div className="clay-sage p-3.5 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Role Workspaces
                </div>
                <p className="opacity-85">Dedicated dashboards for Students, Teachers, and Admins.</p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 space-y-2 text-xs">
              <div className="flex items-start gap-2 text-[#0F172A] dark:text-slate-100">
                <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <a
                href={`tel:${helplinePhone}`}
                className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-300 font-semibold hover:underline"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>{helplineDisplay}</span>
              </a>
              <a
                href={`mailto:${supportEmail}`}
                className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-300 font-semibold hover:underline break-all"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{supportEmail}</span>
              </a>
            </div>
          </div>
        )}

        {infoModal === 'offline' && (
          <div className="space-y-3 text-xs sm:text-sm text-[#475569] dark:text-slate-300">
            <p className="font-reading leading-relaxed">
              Every lesson, quiz attempt, attendance mark, and virtual lab completion saves directly
              inside your phone’s local storage—so learning never stops when mobile signal drops.
            </p>
            <ul className="space-y-2">
              {[
                'Turn on Low-Data Mode from the top bar to simplify visuals and pause animations.',
                'Download study notes and revision packs while on school Wi-Fi or morning 4G.',
                'Use the Shared Phone Switcher to keep siblings’ progress separate with optional 4-digit PINs.',
                'Teachers can mark daily attendance and post notices offline; updates sync locally right away.',
              ].map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-2 p-2.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 text-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {infoModal === 'privacy' && (
          <div className="space-y-3 text-xs sm:text-sm text-[#475569] dark:text-slate-300">
            <p className="font-reading leading-relaxed">
              Student safety and family privacy come first at {schoolName}. VidyaGram follows
              child-safe digital learning practices suitable for shared household phones.
            </p>
            <ul className="space-y-2 text-xs">
              {[
                'Zero third-party ad trackers or commercial analytics.',
                'Exam marks and attendance alerts are never exposed on public leaderboards.',
                'Profiles stay stored locally on the device and can be protected with a 4-digit PIN.',
                'Only school administrators can activate or deactivate faculty and student accounts.',
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 p-2.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80"
                >
                  <ShieldCheck className="w-4 h-4 text-[#0F766E] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="p-3 rounded-2xl bg-blue-50/80 dark:bg-blue-950/50 text-xs space-y-1">
              <div className="font-bold text-[#1E3A8A] dark:text-blue-200">
                Questions about student data?
              </div>
              <a
                href={`mailto:${supportEmail}`}
                className="text-[#1D4ED8] dark:text-blue-300 font-semibold hover:underline break-all inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                {supportEmail}
              </a>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <Button type="button" onClick={closeInfoModal} size="md" className="min-h-[44px]">
            {t('btn_close', 'Close')}
          </Button>
        </div>
      </div>
    </div>
  );
};
