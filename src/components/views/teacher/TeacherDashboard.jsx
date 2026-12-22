// VidyaGram - Dedicated Flat Minimalist Teacher Workspace (5 Tabs: Overview, Students, Attendance, Doubts, More)
// Created by Team AROHA

import React, { useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { STUDENT_MASTERY_ROSTER } from '../../../data/demoAccounts';
import { TeacherStudentsView } from './TeacherStudentsView';
import { Button } from '../../ui/Button';
import { SectionHeadingStrip } from '../../ui/SectionHeadingStrip';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  CheckCheck,
  Save,
  Send,
  AlertCircle,
  MessageCircleQuestion,
  MessageSquare,
  ChevronRight,
  Users,
  BookOpen,
  FileText,
  User,
  Phone,
  Mail,
  BellRing,
  ClipboardList,
} from 'lucide-react';

const ROSTER_DATA = STUDENT_MASTERY_ROSTER || [];
const STATUS_DOT = {
  green: 'bg-emerald-500',
  yellow: 'bg-amber-500',
  red: 'bg-rose-500',
};

export const TeacherDashboard = () => {
  const {
    currentUser,
    accounts,
    classes,
    doubts,
    homework = [],
    syllabusUnits = [],
    notices = [],
    attendanceThreshold,
    schoolSettings,
    teacherTab = 'overview',
    setTeacherTab,
    setSelectedStudentDetailId,
    saveClassAttendance,
    assignHomework,
    toggleSyllabusUnit,
    publishNotice,
    replyToDoubt,
    setCurrentView,
    showToast,
    t,
  } = useApp();

  // Attendance state
  const [selectedClassId, setSelectedClassId] = useState('cls-8a');
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [statusMap, setStatusMap] = useState({});

  // Doubts state
  const [doubtFilter, setDoubtFilter] = useState('open');
  const [activeDoubtId, setActiveDoubtId] = useState(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState('');

  // More tab: Homework & Notice composer state
  const [hwTitle, setHwTitle] = useState('');
  const [hwSubject, setHwSubject] = useState('Mathematics');
  const [hwClassId, setHwClassId] = useState('cls-8a');
  const [hwDueDate, setHwDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split('T')[0];
  });
  const [hwError, setHwError] = useState('');
  const [noticeText, setNoticeText] = useState('');
  const [noticeError, setNoticeError] = useState('');

  const roster = ROSTER_DATA;
  const unresolvedDoubts = doubts.filter((d) => d.status === 'open');
  const attentionStudents = roster.filter((s) => s.status === 'red' || s.status === 'yellow').slice(0, 4);

  const classAttendancePct = useMemo(() => {
    if (!ROSTER_DATA.length) return 90;
    return Math.round(ROSTER_DATA.reduce((sum, s) => sum + (s.attendancePct || 0), 0) / ROSTER_DATA.length);
  }, []);

  const classAvgScore = useMemo(() => {
    if (!ROSTER_DATA.length) return 78;
    return Math.round(
      ROSTER_DATA.reduce((sum, s) => sum + (s.overallScore ?? s.quizAvg ?? 0), 0) / ROSTER_DATA.length
    );
  }, []);

  const rosterForClass = useMemo(() => {
    const matched = ROSTER_DATA.filter((s) => s.classId === selectedClassId);
    if (matched.length) return matched;
    return accounts
      .filter((a) => a.role === 'student' && (!selectedClassId || a.classId === selectedClassId))
      .map((a) => ({
        id: a.id,
        rollNo: a.rollNo || '08A-01',
        name: a.name,
        classId: a.classId || 'cls-8a',
        className: a.className || 'Class 8-A',
        attendancePct: 90,
      }));
  }, [selectedClassId, accounts]);

  const effectiveAttendance = useMemo(() => {
    const map = {};
    rosterForClass.forEach((student) => {
      map[student.id] = statusMap[student.id] || 'present';
    });
    return map;
  }, [rosterForClass, statusMap]);

  const filteredDoubts = doubts.filter((d) => {
    if (doubtFilter === 'open') return d.status === 'open';
    if (doubtFilter === 'resolved') return d.status === 'resolved';
    return true;
  });

  const handleMarkAllPresent = () => {
    const next = { ...statusMap };
    rosterForClass.forEach((s) => {
      next[s.id] = 'present';
    });
    setStatusMap(next);
    showToast?.(`Marked all ${rosterForClass.length} students present`, 'info');
  };

  const handleSaveAttendance = () => {
    saveClassAttendance?.(selectedClassId, attendanceDate, effectiveAttendance);
  };

  const handleReplySubmit = (doubtId) => {
    setReplyError('');
    if (!replyDraft.trim()) {
      setReplyError('Please write a reply before sending.');
      return;
    }
    replyToDoubt(doubtId, replyDraft.trim());
    setActiveDoubtId(null);
    setReplyDraft('');
  };

  const handleAssignHomework = (e) => {
    e.preventDefault();
    setHwError('');
    if (!hwTitle.trim()) {
      setHwError('Assignment title is required.');
      return;
    }
    const targetCls = classes.find((c) => c.id === hwClassId);
    const res = assignHomework?.({
      title: hwTitle.trim(),
      subject: hwSubject,
      classId: hwClassId,
      className: targetCls ? `${targetCls.name}-${targetCls.section}` : 'Class 8-A',
      type: 'homework',
      chapter: 'NCERT Chapter Exercise',
      dueDate: hwDueDate,
      description: 'Complete the assigned chapter questions in your notebook.',
    });
    if (res?.success !== false) setHwTitle('');
  };

  const handleBroadcastNotice = (e) => {
    e.preventDefault();
    setNoticeError('');
    if (!noticeText.trim()) {
      setNoticeError('Notice message cannot be empty.');
      return;
    }
    publishNotice?.({
      title: `Class Notice · ${currentUser.name}`,
      body: noticeText.trim(),
      category: 'announcement',
      audience: 'students',
      pinned: false,
    });
    setNoticeText('');
  };

  const openStudentProfile = (studentId) => {
    setSelectedStudentDetailId?.(studentId);
    setTeacherTab('students');
  };

  const attendanceCounts = Object.values(effectiveAttendance).reduce(
    (acc, st) => {
      acc[st] = (acc[st] || 0) + 1;
      return acc;
    },
    { present: 0, absent: 0, late: 0 }
  );

  const tabs = [
    { id: 'overview', label: t('teacher_tab_overview') },
    { id: 'students', label: t('teacher_tab_students') },
    { id: 'attendance', label: t('teacher_tab_attendance') },
    { id: 'doubts', label: t('teacher_tab_doubts'), badge: unresolvedDoubts.length || undefined },
    { id: 'more', label: t('teacher_tab_more') },
  ];

  return (
    <div className="space-y-6">
      {/* Flat Minimal Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--vg-border-hairline)]">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--vg-ink-secondary)]">
            {t('teacher_workspace')} · {schoolSettings?.schoolName || currentUser.school}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--vg-ink-primary)] mt-0.5 truncate">
            {t('welcome_back')}, {currentUser.name.split(' ')[0]}
          </h1>
        </div>

        <Button
          variant="secondary"
          size="sm"
          leftIcon={MessageSquare}
          onClick={() => setCurrentView('teacher_ai')}
          className="self-start sm:self-auto shrink-0 min-h-[44px]"
        >
          {t('lesson_helper')}
        </Button>
      </header>

      {/* Clean Flat Segmented Tabs */}
      <div className="ios-segmented grid grid-cols-5 gap-0.5" role="tablist" aria-label="Teacher sections">
        {tabs.map((tab) => {
          const active = teacherTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (tab.id !== 'students') setSelectedStudentDetailId?.(null);
                setTeacherTab(tab.id);
              }}
              className={`min-h-[40px] px-1 sm:px-2 py-2 rounded-[11px] text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors truncate ${
                active
                  ? 'bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-white'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <span className="truncate">{tab.label}</span>
              {tab.badge ? (
                <span className="font-mono-data text-[10px] px-1.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200 hidden sm:inline">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {teacherTab === 'overview' && (
        <div className="space-y-6">
          {/* Minimal 3-stat hairline strip */}
          <section className="grid grid-cols-3 border-y border-slate-200/80 dark:border-white/10 py-4 divide-x divide-slate-200/80 dark:divide-white/10">
            <button
              type="button"
              onClick={() => setTeacherTab('attendance')}
              className="pr-3 text-left hover:opacity-80 transition-opacity"
            >
              <span className="text-[11px] sm:text-xs text-[#475569] dark:text-slate-400 block">Attendance</span>
              <span className="font-mono-data text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white mt-0.5 block">
                {classAttendancePct}%
              </span>
              <span className="text-[11px] text-[#0F766E] dark:text-emerald-400">Target {attendanceThreshold}%+</span>
            </button>

            <button
              type="button"
              onClick={() => setTeacherTab('doubts')}
              className="px-3 text-left hover:opacity-80 transition-opacity"
            >
              <span className="text-[11px] sm:text-xs text-[#475569] dark:text-slate-400 block">Pending Doubts</span>
              <span className="font-mono-data text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white mt-0.5 block">
                {unresolvedDoubts.length}
              </span>
              <span className="text-[11px] text-[#C2410C] dark:text-amber-400">Awaiting reply</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedStudentDetailId?.(null);
                setTeacherTab('students');
              }}
              className="pl-3 text-left hover:opacity-80 transition-opacity"
            >
              <span className="text-[11px] sm:text-xs text-[#475569] dark:text-slate-400 block">Class Avg</span>
              <span className="font-mono-data text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white mt-0.5 block">
                {classAvgScore}%
              </span>
              <span className="text-[11px] text-[#1D4ED8] dark:text-blue-400">{roster.length} students</span>
            </button>
          </section>

          {/* Quick Actions */}
          <section className="mt-8 space-y-3">
            <SectionHeadingStrip title="Quick Actions" icon={Users} tone="blue" />
            <div className="divide-y divide-slate-200/80 dark:divide-white/10">
              {[
                { label: 'View All Students & Performance', desc: `${roster.length} students across Classes 5, 8 & 9`, icon: Users, onClick: () => { setSelectedStudentDetailId?.(null); setTeacherTab('students'); } },
                { label: 'Take Daily Attendance', desc: '1-tap Present / Absent / Late register', icon: CalendarCheck, onClick: () => setTeacherTab('attendance') },
                { label: 'Answer Student Doubts', desc: `${unresolvedDoubts.length} open questions waiting`, icon: MessageCircleQuestion, onClick: () => setTeacherTab('doubts') },
                { label: 'Assign Homework or Post Notice', desc: 'Updates student screens immediately', icon: ClipboardList, onClick: () => setTeacherTab('more') },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className="w-full py-3.5 px-1 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors rounded-lg"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="w-5 h-5 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] dark:text-slate-50 truncate">{item.label}</div>
                        <div className="text-xs text-[#475569] dark:text-slate-400 truncate">{item.desc}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Students Needing Attention */}
          {attentionStudents.length > 0 && (
            <section className="mt-8 space-y-3">
              <SectionHeadingStrip
                title="Needs Follow-Up"
                icon={AlertCircle}
                tone="amber"
                right={
                  <button
                    type="button"
                    onClick={() => { setSelectedStudentDetailId?.(null); setTeacherTab('students'); }}
                    className="text-xs sm:text-sm font-semibold text-[#C2410C] dark:text-amber-300 hover:underline"
                  >
                    All Students →
                  </button>
                }
              />
              <div className="divide-y divide-slate-200/80 dark:divide-white/10">
                {attentionStudents.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => openStudentProfile(st.id)}
                    className="w-full py-3 px-1 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] rounded-lg"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${STATUS_DOT[st.status] || 'bg-amber-500'}`} />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] dark:text-slate-50 truncate">{st.name}</div>
                        <div className="text-xs text-[#475569] dark:text-slate-400 truncate">
                          {st.className} · {st.focusNote}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono-data text-xs text-[#475569] dark:text-slate-300">
                      <span>{st.attendancePct}%</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* DEDICATED STUDENTS PAGE TAB */}
      {teacherTab === 'students' && <TeacherStudentsView />}

      {/* ATTENDANCE TAB */}
      {teacherTab === 'attendance' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                aria-label="Select class"
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-xs font-semibold text-[#0F172A] dark:text-white"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}-{c.section}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                aria-label="Attendance date"
                className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-xs font-mono-data font-semibold text-[#0F172A] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" leftIcon={CheckCheck} onClick={handleMarkAllPresent}>
                Mark All Present
              </Button>
              <Button size="sm" leftIcon={Save} onClick={handleSaveAttendance}>
                Save Attendance
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-mono-data font-semibold text-[#475569] dark:text-slate-300 py-2 border-y border-slate-200/80 dark:border-white/10">
            <span className="text-emerald-700 dark:text-emerald-400">Present: {attendanceCounts.present}</span>
            <span className="text-rose-700 dark:text-rose-400">Absent: {attendanceCounts.absent}</span>
            <span className="text-amber-700 dark:text-amber-400">Late: {attendanceCounts.late}</span>
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-white/10">
            {rosterForClass.map((st) => {
              const current = effectiveAttendance[st.id] || 'present';
              return (
                <div
                  key={st.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#0F172A] dark:text-slate-50 truncate">{st.name}</div>
                    <div className="text-xs font-mono-data text-[#475569] dark:text-slate-400">
                      {st.rollNo} · {st.className}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 w-full sm:w-auto sm:min-w-[260px]">
                    {[
                      { id: 'present', label: 'Present', icon: CheckCircle2, active: 'bg-emerald-600 text-white border-emerald-600' },
                      { id: 'absent', label: 'Absent', icon: XCircle, active: 'bg-rose-600 text-white border-rose-600' },
                      { id: 'late', label: 'Late', icon: Clock, active: 'bg-amber-600 text-white border-amber-600' },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const isActive = current === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStatusMap((prev) => ({ ...prev, [st.id]: opt.id }))}
                          aria-pressed={isActive}
                          className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1 transition-colors ${
                            isActive
                              ? opt.active
                              : 'bg-white dark:bg-[#111827] text-[#475569] dark:text-slate-300 border-slate-300 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DOUBTS TAB */}
      {teacherTab === 'doubts' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'open', label: `Open (${unresolvedDoubts.length})` },
              { id: 'resolved', label: 'Resolved' },
              { id: 'all', label: 'All' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setDoubtFilter(f.id)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition-colors ${
                  doubtFilter === f.id
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white dark:bg-[#111827] text-[#475569] dark:text-slate-300 border-slate-200 dark:border-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
            {filteredDoubts.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#475569] dark:text-slate-400">
                All caught up! No doubts in this filter.
              </p>
            ) : (
              filteredDoubts.map((d) => (
                <div key={d.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                      {d.subject} · {d.topic}
                    </span>
                    <span className="font-mono-data text-[#475569] dark:text-slate-400">
                      {d.studentName} · {d.status === 'resolved' ? 'Resolved' : 'Open'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-50">{d.question}</p>

                  {d.teacherReply ? (
                    <div className="pl-3 border-l-2 border-[#1D4ED8] text-xs sm:text-sm text-[#475569] dark:text-slate-300">
                      <span className="font-semibold text-[#0F172A] dark:text-slate-100">
                        {d.teacherReply.teacherName}:{' '}
                      </span>
                      {d.teacherReply.text}
                    </div>
                  ) : activeDoubtId === d.id ? (
                    <div className="space-y-2 pt-1">
                      <textarea
                        rows={3}
                        value={replyDraft}
                        onChange={(e) => {
                          setReplyDraft(e.target.value);
                          if (replyError) setReplyError('');
                        }}
                        placeholder={`Reply to ${d.studentName}...`}
                        className="w-full p-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-sm text-[#0F172A] dark:text-white"
                      />
                      {replyError && (
                        <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">{replyError}</p>
                      )}
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setActiveDoubtId(null)}>
                          Cancel
                        </Button>
                        <Button size="sm" leftIcon={Send} onClick={() => handleReplySubmit(d.id)}>
                          Send Reply
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setActiveDoubtId(d.id);
                        setReplyDraft('');
                        setReplyError('');
                      }}
                    >
                      Reply
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MORE TAB: Homework, Notices, Syllabus & Quick Links */}
      {teacherTab === 'more' && (
        <div className="space-y-8">
          {/* Assign Homework */}
          <section className="space-y-3">
            <SectionHeadingStrip
              title="Assign Homework"
              icon={ClipboardList}
              tone="blue"
              right={
                <span className="text-xs font-mono-data font-bold text-[#1D4ED8] dark:text-blue-300">
                  {homework.length} active
                </span>
              }
            />
            <form onSubmit={handleAssignHomework} className="space-y-2.5 text-sm">
              <input
                type="text"
                value={hwTitle}
                onChange={(e) => {
                  setHwTitle(e.target.value);
                  if (hwError) setHwError('');
                }}
                placeholder="Homework title (e.g. Linear Equations Worksheet)"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={hwClassId}
                  onChange={(e) => setHwClassId(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-xs"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}-{c.section}
                    </option>
                  ))}
                </select>
                <select
                  value={hwSubject}
                  onChange={(e) => setHwSubject(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-xs"
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science</option>
                  <option value="EVS">EVS</option>
                  <option value="English">English</option>
                </select>
                <input
                  type="date"
                  value={hwDueDate}
                  onChange={(e) => setHwDueDate(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-xs font-mono-data"
                />
              </div>
              {hwError && (
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {hwError}
                </p>
              )}
              <Button type="submit" size="sm" leftIcon={Send}>
                Assign to Class
              </Button>
            </form>
          </section>

          {/* Broadcast Notice */}
          <section className="mt-8 space-y-3">
            <SectionHeadingStrip
              title="Post Class Notice"
              icon={BellRing}
              tone="amber"
              right={
                <span className="text-xs font-mono-data font-bold text-[#C2410C] dark:text-amber-300">
                  {notices.length} posted
                </span>
              }
            />
            <form onSubmit={handleBroadcastNotice} className="space-y-2.5">
              <textarea
                rows={2}
                value={noticeText}
                onChange={(e) => {
                  setNoticeText(e.target.value);
                  if (noticeError) setNoticeError('');
                }}
                placeholder="Write a short reminder for students and parents..."
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-sm text-[#0F172A] dark:text-white"
              />
              {noticeError && (
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">{noticeError}</p>
              )}
              <Button type="submit" variant="secondary" size="sm" leftIcon={Send}>
                Publish Notice
              </Button>
            </form>
          </section>

          {/* Syllabus Chapter Toggle */}
          <section className="mt-8 space-y-3">
            <SectionHeadingStrip title="Syllabus Progress" icon={BookOpen} tone="emerald" />
            <div className="divide-y divide-slate-200/80 dark:divide-white/10">
              {syllabusUnits.map((unit) => (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => toggleSyllabusUnit?.(unit.id)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#0F172A] dark:text-slate-100 truncate">
                      {unit.chapter}: {unit.title}
                    </div>
                    <div className="text-xs text-[#475569] dark:text-slate-400">
                      {unit.className} · {unit.subject}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      unit.completed
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {unit.completed ? 'Done ✓' : 'Pending'}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Utility Links */}
          <section className="pt-4 border-t border-slate-200/80 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10">
            {[
              { label: 'Study Materials', icon: BookOpen, onClick: () => setCurrentView('materials') },
              { label: 'Marks & Progress', icon: FileText, onClick: () => setCurrentView('marks') },
              { label: 'Lesson Helper', icon: MessageSquare, onClick: () => setCurrentView('teacher_ai') },
              { label: 'Profile & Settings', icon: User, onClick: () => setCurrentView('profile') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] px-1 rounded-lg"
                >
                  <span className="flex items-center gap-3 text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                    <Icon className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                    {item.label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              );
            })}
            <div className="pt-3 flex flex-wrap gap-4 text-xs font-semibold">
              <a
                href={`tel:${schoolSettings?.helplinePhone || '+918023456789'}`}
                className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-400 hover:underline"
              >
                <Phone className="w-3.5 h-3.5" /> {schoolSettings?.helplineDisplay || '+91 80 2345 6789'}
              </a>
              <a
                href={`mailto:${schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}`}
                className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-400 hover:underline break-all"
              >
                <Mail className="w-3.5 h-3.5" /> {schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}
              </a>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
