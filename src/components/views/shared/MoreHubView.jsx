// VidyaGram - Minimalist Student "More" Hub (Zero Live Classes, Flat Hairline Rows)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import {
  CalendarCheck,
  GraduationCap,
  Award,
  Trophy,
  User,
  MessageSquareHeart,
  ShieldCheck,
  MessageCircleQuestion,
  LogOut,
  ArrowLeftRight,
  BookOpen,
  ChevronRight,
  Phone,
  Mail,
} from 'lucide-react';

export const MoreHubView = ({ onOpenAuthModal }) => {
  const { currentUser, setCurrentView, attendanceStats, scholarships, badges, doubts, signOut, schoolSettings, t } = useApp();
  const openDoubtsCount = doubts.filter((d) => d.status === 'open').length;

  const items = [
    {
      id: 'learn',
      title: t('learn_hub_library'),
      desc: t('learn_hub_desc'),
      icon: BookOpen,
    },
    {
      id: 'doubts_ai',
      title: t('nav_doubts_ai'),
      desc: `${t('doubts_ai_desc')} (${openDoubtsCount} ${t('open')})`,
      icon: MessageCircleQuestion,
    },
    {
      id: 'attendance',
      title: t('nav_attendance'),
      desc: `${attendanceStats.rate}% ${t('attendance_desc')}`,
      icon: CalendarCheck,
    },
    {
      id: 'marks',
      title: t('nav_marks'),
      desc: t('marks_desc'),
      icon: GraduationCap,
    },
    {
      id: 'scholarships',
      title: t('nav_scholarships'),
      desc: `${scholarships.length} ${t('scholarships_desc')}`,
      icon: Award,
    },
    {
      id: 'leaderboard',
      title: t('nav_leaderboard'),
      desc: `${badges.length} ${t('badges_desc')}`,
      icon: Trophy,
    },
    {
      id: 'profile',
      title: t('profile'),
      desc: t('profile_desc'),
      icon: User,
    },
    {
      id: 'feedback',
      title: t('nav_feedback'),
      desc: t('feedback_desc'),
      icon: MessageSquareHeart,
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-white/10">
        <div className="flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-2xl flex items-center justify-center shrink-0">
            {currentUser.avatar}
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#0F172A] dark:text-slate-50">
              {t('nav_more', 'More')}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-400">
              {currentUser.name} · {currentUser.className} · {currentUser.school}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" leftIcon={ArrowLeftRight} onClick={onOpenAuthModal}>
            {t('switch_account')}
          </Button>
          <Button variant="secondary" size="sm" leftIcon={LogOut} onClick={signOut}>
            {t('sign_out')}
          </Button>
        </div>
      </header>

      <div className="divide-y divide-slate-200/80 dark:divide-white/10">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentView(item.id)}
              className="w-full py-3.5 px-1 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] rounded-lg transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-5 h-5 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[#0F172A] dark:text-slate-50">{item.title}</div>
                  <div className="text-xs text-[#475569] dark:text-slate-400 truncate">{item.desc}</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>

      <section className="pt-4 border-t border-slate-200/80 dark:border-white/10 space-y-2 text-xs text-[#475569] dark:text-slate-400">
        <div className="flex items-center gap-2 font-semibold text-[var(--vg-ink-primary)]">
          <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span>{t('privacy_shared_title')}</span>
        </div>
        <p className="font-reading text-sm leading-relaxed">
          {t('privacy_shared_desc')}
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-4 font-semibold">
          <a
            href={`tel:${schoolSettings?.helplinePhone || '+918023456789'}`}
            className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            <Phone className="w-3.5 h-3.5 shrink-0" />
            <span>{schoolSettings?.helplineDisplay || '+91 80 2345 6789'}</span>
          </a>
          <a
            href={`mailto:${schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}`}
            className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-400 hover:underline break-all"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>{schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}</span>
          </a>
        </div>
      </section>
    </div>
  );
};
