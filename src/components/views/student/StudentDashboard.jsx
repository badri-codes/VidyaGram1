// VidyaGram - Minimalist Student Home (Zero Live Classes, Flat Layout, Clean Hairline Rows)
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
  CheckCircle2,
  X,
  BookOpen,
  ChevronRight,
  Flame,
  BellRing,
  ClipboardList,
} from 'lucide-react';

const SUBJECT_ICON_BG = {
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  sage: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  lavender: 'bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
  coral: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
};

const BAR_COLORS = {
  blue: 'bg-[#1D4ED8]',
  sage: 'bg-[#059669]',
  amber: 'bg-[#D97706]',
  lavender: 'bg-[#7C3AED]',
  coral: 'bg-[#E11D48]',
};

export const StudentDashboard = () => {
  const {
    currentUser,
    language,
    continueLesson,
    markContinueLessonComplete,
    subjects,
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

  const avgSyllabusPct = subjects.length
    ? Math.round(subjects.reduce((sum, s) => sum + (s.progress || 0), 0) / subjects.length)
    : currentUser.overallProgress || 0;

  const classHomework = homework
    .filter((h) => !currentUser.classId || h.classId === currentUser.classId)
    .slice(0, 3);

  const studentNotices = notices
    .filter((n) => n.audience === 'all' || n.audience === 'students')
    .slice(0, 3);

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
    if (!ok) setSpeakingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Compact Greeting Row */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-slate-50 truncate">
              {t('welcome_back', 'Namaste')}, {currentUser.name.split(' ')[0]}
            </h1>
            <button
              type="button"
              onClick={() =>
                triggerSpeech(
                  'greeting',
                  `${t('welcome_back', 'Namaste')} ${currentUser.name}. ${currentUser.className} Section ${currentUser.section}. Attendance is ${attendanceStats.rate} percent. Syllabus progress is ${avgSyllabusPct} percent.`
                )
              }
              className={`w-9 h-9 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                speakingId === 'greeting'
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white dark:bg-[#1E293B] text-[#1D4ED8] dark:text-blue-300 border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
              title="Read greeting aloud"
              aria-label="Read greeting aloud"
            >
              {speakingId === 'greeting' ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-400 mt-0.5">
            {currentUser.className}
            {currentUser.section ? `-${currentUser.section}` : ''} · {currentUser.school}
          </p>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200 text-xs font-semibold shrink-0">
          <Flame className="w-3.5 h-3.5 shrink-0" />
          <span className="font-mono-data">{currentUser.streakDays || 1}d</span>
        </span>
      </header>

      {speechNotice && (
        <p className="text-xs font-medium text-[#475569] dark:text-slate-300">{speechNotice}</p>
      )}

      {/* Clean Minimal 2-Column Metric Strip separated by a hairline */}
      <section className="grid grid-cols-2 border-y border-slate-200/80 dark:border-white/10 py-4 divide-x divide-slate-200/80 dark:divide-white/10">
        <button
          type="button"
          onClick={() => setCurrentView('attendance')}
          className="pr-4 text-left hover:opacity-80 transition-opacity"
        >
          <span className="text-xs font-medium text-[#475569] dark:text-slate-400 block">
            {t('attendance_rate', 'Attendance')}
          </span>
          <span className="font-mono-data text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-slate-50 mt-0.5 block">
            {attendanceStats.rate}%
          </span>
          <span className="text-[11px] text-[#0F766E] dark:text-emerald-400 font-medium">
            {attendanceStats.present}/{attendanceStats.total} days present
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('marks')}
          className="pl-5 text-left hover:opacity-80 transition-opacity"
        >
          <span className="text-xs font-medium text-[#475569] dark:text-slate-400 block">
            {t('learning_progress', 'Syllabus Progress')}
          </span>
          <span className="font-mono-data text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-slate-50 mt-0.5 block">
            {avgSyllabusPct}%
          </span>
          <span className="text-[11px] text-[#1D4ED8] dark:text-blue-400 font-medium">
            {completedLabs.length}/8 labs completed
          </span>
        </button>
      </section>

      {/* Flat Continue Offline Lesson Row */}
      <section className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#1D4ED8] dark:text-blue-300">
            {t('continue_offline', 'Continue Offline Lesson')} · {continueLesson.subject}
          </div>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-50 truncate">
            {continueLesson.title}
          </h2>
          <p className="text-xs text-[#475569] dark:text-slate-300 font-mono-data">
            {continueLesson.duration} · {continueLesson.progress}% complete
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="primary"
            leftIcon={Play}
            onClick={() => setLessonOpen(true)}
            className="min-h-[42px]"
          >
            Resume
          </Button>
          <button
            type="button"
            onClick={() =>
              triggerSpeech(
                'continue',
                `${continueLesson.subject}. ${continueLesson.title}. ${continueLesson.summary || ''}`
              )
            }
            aria-label="Listen to lesson summary"
            className="w-10 h-10 rounded-xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/15 text-[#0F172A] dark:text-slate-100 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {speakingId === 'continue' ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </section>

      {/* Clean Vertical My Syllabus List (zero nested cards) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-50">
            {t('my_syllabus', 'My Syllabus')}
          </h2>
          <button
            type="button"
            onClick={() => setCurrentView('learn')}
            className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline min-h-[36px]"
          >
            All Materials →
          </button>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
          {subjects.map((subj) => {
            const syllabus = getSyllabusForSubject(subj.id, subj.name);
            const totalChapters = syllabus?.chapters?.length || subj.totalLessons || 10;
            const statusObj = chapterStatusMap?.[subj.id] || {};
            const completedCount = Object.values(statusObj).filter((s) => s === 'completed').length;
            const chaptersDone = completedCount || subj.lessonsDone || 0;
            const pct = Math.min(100, Math.round((chaptersDone / Math.max(1, totalChapters)) * 100)) || subj.progress || 0;
            const iconBg = SUBJECT_ICON_BG[subj.color] || SUBJECT_ICON_BG.blue;
            const barColor = BAR_COLORS[subj.color] || BAR_COLORS.blue;

            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => openSubject(subj.id)}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors rounded-lg px-1"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center shrink-0 ${iconBg}`}>
                    {subj.icon || '📘'}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-sm text-[#0F172A] dark:text-slate-50 truncate">
                        {subj.name}
                      </span>
                      <span className="font-mono-data text-[11px] font-medium text-[#475569] dark:text-slate-400 shrink-0">
                        {chaptersDone}/{totalChapters} Chapters
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[11px] text-[#475569] dark:text-slate-400 truncate hidden sm:inline max-w-[140px]">
                        {subj.teacher || 'School Faculty'}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Flat Homework Section */}
      {classHomework.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
              <span>Homework</span>
            </h2>
            <span className="text-xs font-mono-data text-[#475569] dark:text-slate-400">
              {classHomework.length} assigned
            </span>
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
            {classHomework.map((hw) => {
              const isDone = Boolean(hw.submissions?.[currentUser.id]);
              return (
                <div key={hw.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0F172A] dark:text-slate-50 truncate">
                      {hw.title}
                    </div>
                    <div className="text-xs text-[#475569] dark:text-slate-400 font-mono-data">
                      {hw.subject} · Due {hw.dueDate}
                    </div>
                  </div>
                  {isDone ? (
                    <span className="shrink-0 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Done ✓
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => submitHomework?.(hw.id, currentUser.id, 90)}
                      className="shrink-0"
                    >
                      Mark Done
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Flat School Notices Section */}
      {studentNotices.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
              <BellRing className="w-4 h-4 text-[#C2410C] dark:text-amber-400 shrink-0" />
              <span>School Notices</span>
            </h2>
            <button
              type="button"
              onClick={() => setCurrentView('scholarships')}
              className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline min-h-[36px]"
            >
              Scholarships →
            </button>
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
            {studentNotices.map((n) => (
              <div key={n.id} className="py-3 space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0F172A] dark:text-slate-50">{n.title}</span>
                  <span className="text-[11px] font-mono-data text-[#475569] dark:text-slate-400 shrink-0">
                    {n.date}
                  </span>
                </div>
                <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">{n.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Flat Offline Lesson Modal */}
      {lessonOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-5"
          onClick={() => {
            stopSpeech();
            setLessonOpen(false);
          }}
        >
          <div
            className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 max-w-lg w-full rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4 max-h-[88vh] overflow-y-auto vg-sheet-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 dark:border-white/10 pb-3">
              <div>
                <span className="font-mono-data text-[11px] font-semibold uppercase tracking-wide text-[#1D4ED8] dark:text-blue-400">
                  Offline Lesson · {continueLesson.size}
                </span>
                <h3 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50 mt-0.5">
                  {continueLesson.subject}: {continueLesson.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setLessonOpen(false);
                }}
                className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-[#0F172A] dark:text-white flex items-center justify-center shrink-0"
                aria-label="Close lesson"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="font-semibold text-[#0F172A] dark:text-slate-100 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                <span>Quick Notes</span>
              </div>
              <p className="font-reading text-[#475569] dark:text-slate-300 leading-relaxed">
                {continueLesson.summary}
              </p>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-white/10 border-t border-slate-200/70 dark:border-white/10">
              {(continueLesson.keyPoints || []).map((pt, idx) => (
                <div key={idx} className="py-2.5 text-sm text-[#0F172A] dark:text-slate-200 flex gap-2.5">
                  <span className="font-mono-data text-xs font-bold text-[#1D4ED8] dark:text-blue-400 shrink-0 mt-0.5">
                    0{idx + 1}
                  </span>
                  <span className="font-reading">{pt}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Button
                variant="secondary"
                className="flex-1"
                leftIcon={Volume2}
                onClick={() =>
                  triggerSpeech(
                    'modal-lesson',
                    `${continueLesson.title}. ${continueLesson.summary}. ${(continueLesson.keyPoints || []).join('. ')}`
                  )
                }
              >
                {speakingId === 'modal-lesson' ? t('stop_audio', 'Stop Audio') : t('listen_audio', 'Listen')}
              </Button>
              <Button
                className="flex-1"
                leftIcon={CheckCircle2}
                onClick={() => {
                  markContinueLessonComplete();
                  setLessonOpen(false);
                }}
              >
                Mark Complete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
