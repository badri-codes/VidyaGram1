// VidyaGram - "More" Hub (Doubts & AI, Live Classes, Attendance, Marks, Scholarships, Profile, Feedback, Sign Out)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import {
  Video,
  CalendarCheck,
  GraduationCap,
  Award,
  Trophy,
  User,
  MessageSquareHeart,
  ShieldCheck,
  Lock,
  MessageCircleQuestion,
  LogOut,
  ArrowLeftRight,
  BookOpen,
  Phone,
  Mail,
} from 'lucide-react';

export const MoreHubView = ({ onOpenAuthModal }) => {
  const { currentUser, setCurrentView, attendanceStats, scholarships, badges, doubts, signOut, schoolSettings, t } = useApp();
  const openDoubtsCount = doubts.filter((d) => d.status === 'open').length;

  const tiles = [
    {
      id: 'learn',
      title: 'Learn Hub & Library',
      desc: 'Recordings, study notes, quizzes & storybooks',
      icon: BookOpen,
      tone: 'clay-sky',
    },
    {
      id: 'doubts_ai',
      title: t('nav_doubts_ai'),
      desc: `VidyaMitra AI & Teacher Desk (${openDoubtsCount} open)`,
      icon: MessageCircleQuestion,
      tone: 'clay-lavender',
    },
    {
      id: 'live_classes',
      title: t('nav_live_classes'),
      desc: 'Schedule & interactive class room',
      icon: Video,
      tone: 'clay-sky',
    },
    {
      id: 'attendance',
      title: t('nav_attendance'),
      desc: `${attendanceStats.rate}% recorded attendance`,
      icon: CalendarCheck,
      tone: 'clay-sage',
    },
    {
      id: 'marks',
      title: t('nav_marks'),
      desc: 'Term grades & progress bars',
      icon: GraduationCap,
      tone: 'clay-lavender',
    },
    {
      id: 'scholarships',
      title: t('nav_scholarships'),
      desc: `${scholarships.length} verified govt schemes`,
      icon: Award,
      tone: 'clay-amber',
    },
    {
      id: 'leaderboard',
      title: t('nav_leaderboard'),
      desc: `${badges.length} badges earned`,
      icon: Trophy,
      tone: 'clay-coral',
    },
    {
      id: 'profile',
      title: t('profile'),
      desc: 'Language, offline toggle & account',
      icon: User,
      tone: 'clay-sky',
    },
    {
      id: 'feedback',
      title: t('nav_feedback'),
      desc: 'Share suggestions with school',
      icon: MessageSquareHeart,
      tone: 'clay-sage',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-14 h-14 rounded-2xl bg-blue-100 text-3xl flex items-center justify-center shrink-0">
            {currentUser.avatar}
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">{t('nav_more')}</h1>
            <p className="text-xs sm:text-sm text-[#475569] font-medium">
              {currentUser.name} · {currentUser.className} · {currentUser.school}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" leftIcon={ArrowLeftRight} onClick={onOpenAuthModal}>
            Switch Account
          </Button>
          <Button variant="secondary" size="sm" leftIcon={LogOut} onClick={signOut}>
            {t('sign_out', 'Sign Out')}
          </Button>
        </div>
      </div>

      {/* Navigation Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => setCurrentView(tile.id)}
              className={`${tile.tone} clay-card-interactive p-5 text-left flex items-start gap-3.5`}
            >
              <span className="p-3 rounded-2xl bg-white/85 shrink-0 shadow-2xs">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg">{tile.title}</h3>
                <p className="text-xs opacity-85 mt-0.5">{tile.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Privacy & Shared-Phone Safety Card */}
      <div className="clay-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-[#0F172A] font-display font-bold text-base">
          <ShieldCheck className="w-5 h-5 text-[#0F766E] shrink-0" />
          <span>Privacy & Shared-Phone Safety</span>
        </div>
        <p className="font-reading text-sm text-[#475569] leading-relaxed">
          All profiles, downloaded lessons, lab badges, and quiz attempts stay locally on this smartphone. Personal exam marks are never shown on public leaderboards, and you can set a 4-digit PIN or picture lock per child anytime.
        </p>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] dark:text-blue-300">
          <Lock className="w-3.5 h-3.5" />
          <span>Compliant with NDEAR & child data protection practices</span>
        </div>
        <div className="pt-2 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <a
            href={`tel:${schoolSettings?.helplinePhone || '+918023456789'}`}
            className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-300 hover:underline min-h-[36px]"
          >
            <Phone className="w-3.5 h-3.5 shrink-0" />
            <span>{schoolSettings?.helplineDisplay || '+91 80 2345 6789'}</span>
          </a>
          <a
            href={`mailto:${schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}`}
            className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-300 hover:underline break-all min-h-[36px]"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>{schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
