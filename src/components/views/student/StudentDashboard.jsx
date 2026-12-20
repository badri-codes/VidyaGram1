// VidyaGram - Offline-First Student Home Dashboard (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { getSyllabusForSubject } from '../../../data/subjectSyllabus';
import { speakText, stopSpeech } from '../../../services/speech';
import { Button } from '../../ui/Button';
import {
  Play,
  Volume2,
  Square,
  CalendarCheck,
  Flame,
  Video,
  ArrowRight,
  CheckCircle2,
  DownloadCloud,
  X,
  BookOpen,
  FlaskConical,
  ChevronRight,
  Radio,
  BellRing,
  ClipboardList,
} from 'lucide-react';

const BANNER_FALLBACKS = {
  blue: 'linear-gradient(135deg, #1d4ed8, #0284c7)',
  sage: 'linear-gradient(135deg, #059669, #0f766e)',
  amber: 'linear-gradient(135deg, #d97706, #c2410c)',
  lavender: 'linear-gradient(135deg, #6d28d9, #4f46e5)',
  coral: 'linear-gradient(135deg, #e11d48, #db2777)',
};

export const StudentDashboard = () => {
  const {
    currentUser,
    language,
    lowDataMode,
    continueLesson,
    markContinueLessonComplete,
    subjects,
    recordings,
    liveSessions,
    attendanceStats,
    completedLabs,
    chapterStatusMap,
    homework = [],
    notices = [],
    submitHomework,
    openSubject,
    setCurrentView,
    t,
  } = useApp();

  const [speakingId, setSpeakingId] = useState(null);
  const [speechNotice, setSpeechNotice] = useState('');
  const [lessonOpen, setLessonOpen] = useState(false);

  const todaysLive = liveSessions
    .filter((s) => s.status === 'live' || s.status === 'upcoming')
    .filter((s) => !currentUser.classId || s.classId === currentUser.classId);

  const todaysClassesList = (todaysLive.length ? todaysLive : liveSessions.filter((s) => s.status === 'live' || s.status === 'upcoming')).slice(0, 2);
  const latestRecording = recordings.find((r) => !currentUser.classId || r.classId === currentUser.classId) || recordings[0];

  const triggerSpeech = (id, text) => {
    if (speakingId === id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }
    const ok = speakText(text, language, {
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId(null),
      onUnsupported: () => {
        setSpeechNotice('Read-aloud is not supported on this browser.');
        setTimeout(() => setSpeechNotice(''), 3000);
      },
    });
    if (!ok) {
      setSpeakingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Compact Greeting Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-2xl sm:text-3xl" aria-hidden="true">{currentUser.avatar}</span>
            <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#0F172A]">
              {t('welcome_back')}, {currentUser.name.split(' ')[0]}!
            </h1>
            <button
              type="button"
              onClick={() =>
                triggerSpeech(
                  'greeting',
                  `${t('welcome_back')} ${currentUser.name}. You are in ${currentUser.className} Section ${currentUser.section}. Attendance is ${attendanceStats.rate} percent.`
                )
              }
              className={`clay-pill p-2 border transition-colors ${
                speakingId === 'greeting'
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#1D4ED8] border-blue-200 hover:bg-blue-50'
              }`}
              title="Read greeting aloud"
              aria-label="Read greeting aloud"
            >
              {speakingId === 'greeting' ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
          <p className="text-xs text-[#475569] font-medium mt-0.5">
            {currentUser.className} · Sec {currentUser.section} · {currentUser.school}
          </p>
        </div>

        <span className="clay-pill bg-amber-100 text-[#7C2D12] border border-amber-200 px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 shrink-0">
          <Flame className="w-3.5 h-3.5 text-[#C2410C] fill-current" />
          <span className="font-mono-data font-bold">{currentUser.streakDays || 1}</span>
          <span>{t('learning_streak')}</span>
        </span>
      </div>

      {speechNotice && (
        <div className="clay-amber px-4 py-2 text-xs font-semibold">{speechNotice}</div>
      )}

      {/* 1. TOP ROW (Compact 2-Column Stats: Attendance % & Today's Classes) */}
      <section aria-label={t('quick_stats')} className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setCurrentView('attendance')}
          className="clay-sage clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-90">
            <span className="truncate">{t('attendance_rate', 'Attendance')}</span>
            <CalendarCheck className="w-4 h-4 shrink-0" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">
            {attendanceStats.rate}%
          </div>
          <span className="font-mono-data text-[11px] font-medium opacity-85 block truncate">
            {attendanceStats.present}/{attendanceStats.total} days present
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('live_classes')}
          className="clay-sky clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-90">
            <span className="truncate">{t('todays_classes', "Today's Classes")}</span>
            <Video className="w-4 h-4 shrink-0" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">
            {todaysClassesList.length}
          </div>
          <span className="text-[11px] font-medium opacity-85 block truncate">
            {todaysClassesList.some((s) => s.status === 'live') ? '1 Live Now · Tap to join' : 'Tap to view schedule'}
          </span>
        </button>
      </section>

      {/* 2. TODAY'S CLASSES (Compact vertical card with 1-tap access) */}
      <section className="clay-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-2 rounded-xl bg-blue-100 text-[#1D4ED8] shrink-0">
              <Video className="w-4 h-4" />
            </span>
            <h2 className="font-display font-bold text-base sm:text-lg text-[#0F172A] truncate">
              {t('todays_classes', "Today's Classes")}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('live_classes')}
            className="text-xs font-bold text-[#1D4ED8] hover:underline shrink-0 flex items-center gap-1"
          >
            <span>{t('view_schedule', 'Schedule')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {todaysClassesList.map((session) => (
            <div
              key={session.id}
              className="p-3 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A]">
                    {session.subject}
                  </span>
                  {session.status === 'live' && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                      <Radio className="w-3 h-3" /> LIVE
                    </span>
                  )}
                  <span className="font-mono-data text-[11px] text-[#475569]">{session.time}</span>
                </div>
                <div className="font-display font-bold text-xs sm:text-sm text-[#0F172A] truncate mt-1">
                  {session.title}
                </div>
              </div>
              <Button size="sm" onClick={() => setCurrentView('live_classes')} className="shrink-0">
                {session.status === 'live' ? t('btn_join', 'Join') : 'Open'}
              </Button>
            </div>
          ))}

          {/* Quick Offline Lesson / Latest Recording Bar */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-100">
                <DownloadCloud className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Offline Lesson · {continueLesson.subject} ({continueLesson.size})</span>
              </div>
              <div className="font-display font-bold text-xs sm:text-sm truncate mt-0.5">
                {continueLesson.title}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={Play}
                onClick={() => setLessonOpen(true)}
                className="!text-[#1E3A8A]"
              >
                Resume
              </Button>
              {latestRecording && (
                <button
                  type="button"
                  onClick={() => setCurrentView('recordings')}
                  className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold"
                >
                  Replays
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAIN SECTION: MY SYLLABUS & SUBJECTS (Google Classroom Style) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-[#0F172A]">
              {t('my_syllabus', 'My Syllabus & Subjects')}
            </h2>
            <p className="text-xs text-[#475569]">
              Tap any subject card to view chapters, notes, quizzes & virtual labs
            </p>
          </div>
          <span className="font-mono-data text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-[#1E3A8A] shrink-0">
            {subjects.length} Subjects
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.map((sub) => {
            const syllabus = getSyllabusForSubject(sub.name, currentUser.className, chapterStatusMap);
            const totalChapters = syllabus ? syllabus.chapters.length : (sub.totalLessons || 10);
            const doneChapters = syllabus
              ? syllabus.chapters.filter((c) => c.status === 'completed').length
              : (sub.lessonsDone || 0);
            const pct = totalChapters > 0 ? Math.round((doneChapters / totalChapters) * 100) : (sub.progress || 0);
            const nextChapter = syllabus?.chapters.find((c) => c.status === 'in_progress' || c.status === 'upcoming');
            const nextTopicText = nextChapter ? `Ch ${nextChapter.number}: ${nextChapter.title}` : (sub.nextTopic || sub.chapter);
            const bannerBg = sub.bannerColor || syllabus?.headerGradient || BANNER_FALLBACKS[sub.color] || BANNER_FALLBACKS.blue;
            const teacher = sub.teacher || syllabus?.teacher || 'Class Teacher';

            return (
              <div
                key={sub.id}
                className="clay-card clay-card-interactive overflow-hidden flex flex-col"
              >
                {/* Bold Google Classroom Subject Header */}
                <button
                  type="button"
                  onClick={() => openSubject(sub.id)}
                  className="p-4 sm:p-5 text-left text-white relative flex items-start justify-between gap-3 w-full"
                  style={{ background: bannerBg }}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] font-semibold text-white/90 uppercase tracking-wide">
                      {currentUser.className} {lowDataMode ? '· Offline Ready' : ''}
                    </div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-white truncate">
                      {sub.name}
                    </h3>
                    <p className="text-xs text-white/90 font-medium truncate">
                      {teacher}
                    </p>
                  </div>

                  <span className="w-11 h-11 rounded-2xl bg-white/20 text-2xl flex items-center justify-center shrink-0">
                    {sub.icon}
                  </span>
                </button>

                {/* Card Body: Syllabus Progress & Next Upcoming Topic */}
                <button
                  type="button"
                  onClick={() => openSubject(sub.id)}
                  className="p-4 text-left space-y-3 flex-1 flex flex-col justify-between w-full"
                >
                  <div className="space-y-1.5 w-full">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#475569]">Syllabus Progress</span>
                      <span className="font-mono-data font-bold text-[#0F172A]">
                        {doneChapters} / {totalChapters} Chapters • {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, background: bannerBg }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70 w-full">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#475569] block">
                        Next Topic
                      </span>
                      <span className="text-xs font-semibold text-[#0F172A] truncate block">
                        {nextTopicText}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] shrink-0">
                      Open <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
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
                {completedLabs.length}/8 Completed
              </span>
            </div>
            <p className="text-xs sm:text-sm text-emerald-50 mt-0.5">
              Run 8 interactive Chemistry, Physics, and Biology experiments offline in Full-Scale mode.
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

      {/* LIVE SHARED STORE: Assigned Homework & School Notices */}
      {(homework.length > 0 || notices.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Assigned Homework from Teacher */}
          <div className="clay-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#1D4ED8] dark:text-blue-300 shrink-0" />
                <span>Assigned Homework</span>
              </h2>
              <span className="font-mono-data text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200">
                {homework.filter((h) => !currentUser.classId || h.classId === currentUser.classId).length} active
              </span>
            </div>
            <div className="space-y-2.5">
              {homework
                .filter((h) => !currentUser.classId || h.classId === currentUser.classId)
                .slice(0, 3)
                .map((hw) => {
                  const sub = hw.submissions?.[currentUser.id];
                  const isDone = Boolean(sub);
                  return (
                    <div
                      key={hw.id}
                      className="p-3 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0F172A] dark:text-slate-50 truncate">
                          {hw.title}
                        </div>
                        <div className="text-[11px] text-[#475569] dark:text-slate-300 font-mono-data">
                          {hw.subject} · Due {hw.dueDate}
                        </div>
                      </div>
                      {isDone ? (
                        <span className="self-start sm:self-auto shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-200">
                          Submitted ✓
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => submitHomework?.(hw.id, currentUser.id, 90)}
                          className="self-start sm:self-auto shrink-0 min-h-[36px] px-3 py-1 rounded-full text-[11px] font-bold bg-[#1D4ED8] text-white hover:bg-[#1E3A8A]"
                        >
                          Mark Done
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* School Notices from Admin / Teacher */}
          <div className="clay-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
                <BellRing className="w-4 h-4 text-[#C2410C] dark:text-amber-300 shrink-0" />
                <span>School Notices</span>
              </h2>
              <button
                type="button"
                onClick={() => setCurrentView('scholarships')}
                className="text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline"
              >
                Scholarships →
              </button>
            </div>
            <div className="space-y-2.5">
              {notices
                .filter((n) => n.audience === 'all' || n.audience === 'students')
                .slice(0, 3)
                .map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 space-y-0.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0F172A] dark:text-slate-50 truncate">{n.title}</span>
                      <span className="font-mono-data text-[10px] text-[#475569] dark:text-slate-400 shrink-0">
                        {n.date}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#475569] dark:text-slate-300 leading-relaxed">{n.body}</p>
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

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
