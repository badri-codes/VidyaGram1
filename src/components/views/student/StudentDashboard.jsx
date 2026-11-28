// VidyaGram - Offline-First Student Home Dashboard (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { speakText, stopSpeech } from '../../../services/speech';
import { Button } from '../../ui/Button';
import {
  Play,
  Volume2,
  Square,
  CalendarCheck,
  TrendingUp,
  FileCheck,
  Flame,
  Video,
  ArrowRight,
  CheckCircle2,
  DownloadCloud,
  X,
  BookOpen,
  FlaskConical,
} from 'lucide-react';

export const StudentDashboard = () => {
  const {
    currentUser,
    language,
    lowDataMode,
    continueLesson,
    markContinueLessonComplete,
    subjects,
    liveSessions,
    attendanceStats,
    quizzes,
    quizAttempts,
    completedLabs,
    setCurrentView,
    setLearnTab,
    t,
  } = useApp();

  const [isSpeakingHero, setIsSpeakingHero] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [speechNotice, setSpeechNotice] = useState('');
  const [lessonOpen, setLessonOpen] = useState(false);

  const pendingQuizzes = quizzes.filter((q) => !quizAttempts.some((a) => a.quizId === q.id));
  const upcomingSessions = liveSessions
    .filter((s) => s.status === 'live' || s.status === 'upcoming')
    .filter((s) => !currentUser.classId || s.classId === currentUser.classId)
    .slice(0, 2);

  const fallbackUpcoming = upcomingSessions.length
    ? upcomingSessions
    : liveSessions.filter((s) => s.status === 'live' || s.status === 'upcoming').slice(0, 2);

  const triggerSpeech = (id, text) => {
    if (speakingId === id) {
      stopSpeech();
      setSpeakingId(null);
      setIsSpeakingHero(false);
      return;
    }
    const ok = speakText(text, language, {
      onStart: () => {
        setSpeakingId(id);
        setIsSpeakingHero(id === 'hero');
      },
      onEnd: () => {
        setSpeakingId(null);
        setIsSpeakingHero(false);
      },
      onUnsupported: () => {
        setSpeechNotice('Read-aloud is not supported on this browser.');
        setTimeout(() => setSpeechNotice(''), 3000);
      },
    });
    if (!ok) {
      setSpeakingId(null);
      setIsSpeakingHero(false);
    }
  };

  const subjectCardClass = (color) => {
    if (color === 'sage') return 'clay-sage';
    if (color === 'amber') return 'clay-amber';
    if (color === 'lavender') return 'clay-lavender';
    if (color === 'coral') return 'clay-coral';
    return 'clay-sky';
  };

  return (
    <div className="space-y-6">
      {/* Compact Greeting Row with Voice Read-Aloud */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-3xl" aria-hidden="true">{currentUser.avatar}</span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              {t('welcome_back')}, {currentUser.name}!
            </h1>
            <button
              type="button"
              onClick={() =>
                triggerSpeech(
                  'greeting',
                  `${t('welcome_back')} ${currentUser.name}. You are in ${currentUser.className} Section ${currentUser.section} at ${currentUser.school}. Today's offline lesson is ${continueLesson.subject}, ${continueLesson.title}.`
                )
              }
              className={`clay-pill p-2.5 border transition-colors ${
                speakingId === 'greeting'
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#1D4ED8] border-blue-200 hover:bg-blue-50'
              }`}
              title="Read greeting aloud"
              aria-label="Read greeting aloud"
            >
              {speakingId === 'greeting' ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] font-medium mt-1">
            {currentUser.className} · Section {currentUser.section} · {currentUser.school}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="clay-pill bg-amber-100 text-[#7C2D12] border border-amber-200 px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#C2410C] fill-current" />
            <span className="font-mono-data font-bold">{currentUser.streakDays || 1}</span>
            <span>{t('learning_streak')}</span>
          </span>
        </div>
      </div>

      {speechNotice && (
        <div className="clay-amber px-4 py-2 text-xs font-semibold">{speechNotice}</div>
      )}

      {/* OFFLINE-FIRST HERO CARD (Crisp #FFFFFF text on Deep Cobalt Indigo Clay) */}
      <section className="clay-hero-blue p-5 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3.5 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold">
                <DownloadCloud className="w-3.5 h-3.5" />
                {t('continue_offline')}
              </span>
              <span className="font-mono-data px-2.5 py-1 rounded-full bg-[#0F766E] text-white text-xs font-bold border border-white/25">
                {continueLesson.size}
              </span>
            </div>

            <div>
              <p className="text-xs sm:text-sm text-blue-100 font-medium">
                {continueLesson.subject} · {continueLesson.chapter}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 leading-tight">
                {continueLesson.subject} • {continueLesson.title}
              </h2>
            </div>

            <p className="font-reading text-sm sm:text-base text-white/95 leading-relaxed">
              {continueLesson.summary}
            </p>

            {/* Progress Bar */}
            <div className="space-y-1.5 max-w-md pt-1">
              <div className="flex justify-between text-xs font-semibold text-white">
                <span className="font-mono-data">{continueLesson.duration} · Offline Pack</span>
                <span className="font-mono-data">{continueLesson.progress}% complete</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${continueLesson.progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Primary Tactile CTAs */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
            <Button
              variant="secondary"
              size="lg"
              leftIcon={Play}
              onClick={() => setLessonOpen(true)}
              className="!text-[#1E3A8A] font-bold"
            >
              {t('play_lesson')}
            </Button>

            <Button
              variant="glass"
              size="lg"
              leftIcon={isSpeakingHero ? Square : Volume2}
              onClick={() =>
                triggerSpeech(
                  'hero',
                  `${continueLesson.subject}, ${continueLesson.title}. ${continueLesson.summary}. Key points: ${(continueLesson.keyPoints || []).join('. ')}`
                )
              }
              className="!bg-white/15 hover:!bg-white/25 !text-white !border-white/30"
            >
              {isSpeakingHero ? t('stop_audio') : t('listen_audio')}
            </Button>
          </div>
        </div>
      </section>

      {/* DEDUPLICATED QUICK STATS (Attendance shown ONLY ONCE) */}
      <section aria-label={t('quick_stats')} className="grid grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            setLearnTab('subjects');
            setCurrentView('learn');
          }}
          className="clay-lavender clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-85">
            <span className="truncate">{t('learning_progress')}</span>
            <TrendingUp className="w-4 h-4 shrink-0" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1.5">
            {currentUser.overallProgress ?? 75}%
          </div>
          <span className="text-[11px] font-medium opacity-80 hidden sm:inline">
            {currentUser.focusArea}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('attendance')}
          className="clay-sage clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-85">
            <span className="truncate">{t('attendance_rate')}</span>
            <CalendarCheck className="w-4 h-4 shrink-0" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1.5">
            {attendanceStats.rate}%
          </div>
          <span className="font-mono-data text-[11px] font-medium opacity-80 hidden sm:inline">
            {attendanceStats.present}/{attendanceStats.total} days
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setLearnTab('quizzes');
            setCurrentView('learn');
          }}
          className="clay-amber clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-85">
            <span className="truncate">Pending Quizzes</span>
            <FileCheck className="w-4 h-4 shrink-0" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1.5">
            {pendingQuizzes.length}
          </div>
          <span className="text-[11px] font-medium opacity-80 hidden sm:inline">
            Tap to practice
          </span>
        </button>
      </section>

      {/* NCERT VIRTUAL LABS SPOTLIGHT STRIP */}
      <section className="clay-hero-emerald p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="p-3 rounded-2xl bg-white/15 text-white shrink-0">
            <FlaskConical className="w-6 h-6" />
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display text-lg font-extrabold text-white">
                NCERT Virtual Science Labs
              </h3>
              <span className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/20 text-white">
                {completedLabs.length}/4 Completed
              </span>
            </div>
            <p className="text-xs sm:text-sm text-emerald-50 mt-0.5">
              Run interactive pH, Ohm’s Law, Ray Optics, and Microscope experiments offline.
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="md"
          rightIcon={ArrowRight}
          onClick={() => setCurrentView('virtual_labs')}
          className="shrink-0 !text-[#064E3B]"
        >
          Open Virtual Labs
        </Button>
      </section>

      {/* SUBJECTS GRID */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
            {t('subjects_title')}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            rightIcon={ArrowRight}
            onClick={() => {
              setLearnTab('subjects');
              setCurrentView('learn');
            }}
            className="!text-[#1D4ED8]"
          >
            Open {t('nav_learn')}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {subjects.map((sub) => (
            <div
              key={sub.id}
              className={`${subjectCardClass(sub.color)} clay-card-interactive p-5 flex flex-col justify-between gap-3`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLearnTab('subjects');
                    setCurrentView('learn');
                  }}
                  className="flex items-start gap-3 text-left flex-1 min-w-0"
                >
                  <span className="w-12 h-12 rounded-2xl bg-white/85 text-2xl flex items-center justify-center shrink-0 shadow-2xs">
                    {sub.icon}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-base sm:text-lg truncate">{sub.name}</h3>
                    <p className="text-xs opacity-85 truncate">{sub.chapter}</p>
                    <p className="font-mono-data text-[11px] font-semibold mt-1 opacity-80">
                      {sub.lessonsDone}/{sub.totalLessons} lessons {lowDataMode ? '· 2.4 MB' : ''}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    triggerSpeech(sub.id, `${sub.name}. Current topic: ${sub.chapter}. ${sub.progress} percent completed.`)
                  }
                  className={`p-2 rounded-full bg-white/80 hover:bg-white transition-colors shrink-0 ${
                    speakingId === sub.id ? 'ring-2 ring-[#1D4ED8]' : ''
                  }`}
                  title={`Listen to ${sub.name}`}
                  aria-label={`Listen to ${sub.name}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span>Progress</span>
                  <span className="font-mono-data font-bold">{sub.progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/65 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F172A]/80"
                    style={{ width: `${sub.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* COMPACT UPCOMING LIVE CLASSES */}
      <section className="clay-card p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-blue-100 text-[#1D4ED8]">
              <Video className="w-4 h-4" />
            </span>
            <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">
              {t('upcoming_live')}
            </h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            rightIcon={ArrowRight}
            onClick={() => setCurrentView('live_classes')}
            className="!text-[#1D4ED8]"
          >
            {t('view_schedule')}
          </Button>
        </div>

        <div className="space-y-2.5">
          {fallbackUpcoming.map((session) => (
            <div
              key={session.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#F4F6F9] border border-slate-200/80"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A]">
                    {session.subject}
                  </span>
                  {session.status === 'live' && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                      LIVE NOW
                    </span>
                  )}
                  <span className="text-[11px] text-[#475569] font-semibold">{session.className}</span>
                </div>
                <h4 className="font-display font-bold text-sm sm:text-base text-[#0F172A] truncate">{session.title}</h4>
                <p className="text-xs text-[#475569]">
                  {session.teacherName} · <span className="font-mono-data">{session.time}</span> ({session.date})
                </p>
              </div>

              <Button
                size="sm"
                onClick={() => setCurrentView('live_classes')}
                className="shrink-0"
              >
                {t('btn_join')}
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* OFFLINE LESSON PLAYER MODAL */}
      {lessonOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-5">
          <div className="clay-card ios-glass-strong max-w-lg w-full rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 space-y-4 vg-sheet-enter">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 pb-3">
              <div>
                <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] bg-blue-50 px-2.5 py-1 rounded-full">
                  Offline Lesson · {continueLesson.size}
                </span>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A] mt-2">
                  {continueLesson.subject} • {continueLesson.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setLessonOpen(false);
                }}
                className="clay-pill p-2 bg-slate-100 text-[#0F172A]"
                aria-label="Close lesson"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="clay-sky p-4 text-sm space-y-2">
              <div className="font-ui font-bold flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>Quick Concept Notes</span>
              </div>
              <p className="font-reading leading-relaxed">{continueLesson.summary}</p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#475569] uppercase tracking-wide">
                Step-by-Step Key Points
              </div>
              {(continueLesson.keyPoints || []).map((pt, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-[#F4F6F9] border border-slate-200 text-xs sm:text-sm text-[#0F172A] flex gap-2.5">
                  <span className="font-mono-data w-6 h-6 rounded-full bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-reading">{pt}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Button
                variant="secondary"
                className="flex-1 !bg-amber-100 !text-[#7C2D12]"
                leftIcon={Volume2}
                onClick={() =>
                  triggerSpeech(
                    'modal-lesson',
                    `${continueLesson.title}. ${continueLesson.summary}. ${(continueLesson.keyPoints || []).join('. ')}`
                  )
                }
              >
                {speakingId === 'modal-lesson' ? t('stop_audio') : t('listen_audio')}
              </Button>
              <Button
                className="flex-1 !bg-none !bg-[#0F766E] hover:!bg-[#0D5F59] text-white"
                leftIcon={CheckCircle2}
                onClick={() => {
                  markContinueLessonComplete();
                  setLessonOpen(false);
                }}
              >
                Mark Lesson Complete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
