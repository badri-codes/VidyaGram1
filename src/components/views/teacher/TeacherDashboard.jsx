// VidyaGram - Dedicated Role-Based Teacher Dashboard (iOS Tactile Clay, Mobile-First)
// Created by Team AROHA

import React, { useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import { STUDENT_MASTERY_ROSTER } from '../../../data/demoAccounts';
import {
  Users,
  Video,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  HelpCircle,
  BellRing,
  Sparkles,
  CheckCircle2,
  ClipboardList,
  MessageCircleQuestion,
  LayoutGrid,
  Plus,
  FlaskConical,
  Send,
  AlertCircle,
  CheckCheck,
  Clock,
  XCircle,
  User,
  FileText,
  Save,
  Award,
  Phone,
  Mail,
} from 'lucide-react';

const STATUS_BADGE = {
  green: {
    label: 'Mastered',
    classes:
      'bg-emerald-100 text-[#064E3B] border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700/60',
    dot: 'bg-[#059669] dark:bg-emerald-400',
  },
  yellow: {
    label: 'Needs Practice',
    classes:
      'bg-amber-100 text-[#7C2D12] border-amber-200 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700/60',
    dot: 'bg-[#D97706] dark:bg-amber-400',
  },
  red: {
    label: 'Needs Attention',
    classes:
      'bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-700/60',
    dot: 'bg-rose-600 dark:bg-rose-400',
  },
};

export const TeacherDashboard = () => {
  const {
    currentUser,
    accounts,
    classes,
    liveSessions,
    doubts,
    homework = [],
    syllabusUnits = [],
    notices = [],
    accountDataMap,
    attendanceThreshold,
    schoolSettings,
    teacherTab = 'overview',
    setTeacherTab,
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

  // Homework assignment state
  const [hwTitle, setHwTitle] = useState('');
  const [hwSubject, setHwSubject] = useState('Mathematics');
  const [hwClassId, setHwClassId] = useState('cls-8a');
  const [hwType, setHwType] = useState('homework');
  const [hwChapter, setHwChapter] = useState('');
  const [hwDueDate, setHwDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split('T')[0];
  });
  const [hwDesc, setHwDesc] = useState('');
  const [hwError, setHwError] = useState('');

  // Doubts reply state
  const [doubtFilter, setDoubtFilter] = useState('open');
  const [activeDoubtId, setActiveDoubtId] = useState(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState('');

  // Notice broadcast state
  const [noticeText, setNoticeText] = useState('');
  const [noticeError, setNoticeError] = useState('');

  // Mastery filter
  const [masteryFilter, setMasteryFilter] = useState('all');

  const rosterForClass = useMemo(() => {
    const base = STUDENT_MASTERY_ROSTER || [];
    const matched = base.filter((s) => s.classId === selectedClassId);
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
        quizAvg: 80,
        labsDone: 2,
        status: 'green',
        focusNote: 'Active learner',
      }));
  }, [selectedClassId, accounts]);

  const effectiveAttendance = useMemo(() => {
    const map = {};
    rosterForClass.forEach((student) => {
      map[student.id] = statusMap[student.id] || 'present';
    });
    return map;
  }, [rosterForClass, statusMap]);

  const unresolvedDoubts = doubts.filter((d) => d.status === 'open');
  const todaysClasses = liveSessions.filter((s) => s.status === 'live' || s.status === 'upcoming');

  const avgQuizScore = useMemo(() => {
    const list = STUDENT_MASTERY_ROSTER || [];
    if (!list.length) return 0;
    return Math.round(list.reduce((acc, s) => acc + (s.quizAvg || 0), 0) / list.length);
  }, []);

  const classAttendancePct = useMemo(() => {
    const list = STUDENT_MASTERY_ROSTER || [];
    if (!list.length) return 92;
    return Math.round(list.reduce((acc, s) => acc + (s.attendancePct || 0), 0) / list.length);
  }, []);

  const totalLabsDone = useMemo(() => {
    const studentLabs = Object.values(accountDataMap || {}).reduce(
      (sum, entry) => sum + (entry?.completedLabs?.length || 0),
      0
    );
    const rosterLabs = (STUDENT_MASTERY_ROSTER || []).reduce((sum, s) => sum + (s.labsDone || 0), 0);
    return Math.max(studentLabs, rosterLabs);
  }, [accountDataMap]);

  const filteredMastery = (STUDENT_MASTERY_ROSTER || []).filter((s) =>
    masteryFilter === 'all' ? true : s.status === masteryFilter
  );

  const filteredDoubts = doubts.filter((d) => {
    if (doubtFilter === 'open') return d.status === 'open';
    if (doubtFilter === 'resolved') return d.status === 'resolved';
    return true;
  });

  const handleSetAttendance = (studentId, nextStatus) => {
    setStatusMap((prev) => ({ ...prev, [studentId]: nextStatus }));
  };

  const handleMarkAllPresent = () => {
    const next = { ...statusMap };
    rosterForClass.forEach((student) => {
      next[student.id] = 'present';
    });
    setStatusMap(next);
    showToast?.(`All ${rosterForClass.length} students marked Present`, 'info');
  };

  const handleSaveAttendanceSheet = () => {
    if (typeof saveClassAttendance === 'function') {
      saveClassAttendance(selectedClassId, attendanceDate, effectiveAttendance);
    } else {
      showToast?.('Attendance saved successfully!', 'success');
    }
  };

  const handleAssignHomework = (e) => {
    e.preventDefault();
    setHwError('');
    if (!hwTitle.trim()) {
      setHwError('Please enter an assignment title.');
      showToast?.('Assignment title is required.', 'error');
      return;
    }
    const targetCls = classes.find((c) => c.id === hwClassId);
    const payload = {
      title: hwTitle.trim(),
      subject: hwSubject,
      classId: hwClassId,
      className: targetCls ? `${targetCls.name}-${targetCls.section}` : 'Class 8-A',
      type: hwType,
      chapter: hwChapter.trim() || 'NCERT Core Chapter',
      dueDate: hwDueDate,
      description: hwDesc.trim() || 'Complete the assigned chapter exercises and submit in class.',
    };
    const res = assignHomework?.(payload);
    if (res?.success === false) {
      setHwError(res.message || 'Could not assign homework.');
      return;
    }
    setHwTitle('');
    setHwChapter('');
    setHwDesc('');
  };

  const handleReplySubmit = (doubtId) => {
    setReplyError('');
    if (!replyDraft.trim()) {
      setReplyError('Please write a helpful reply before sending.');
      showToast?.('Reply cannot be empty.', 'error');
      return;
    }
    replyToDoubt(doubtId, replyDraft.trim());
    setActiveDoubtId(null);
    setReplyDraft('');
  };

  const handleBroadcastNotice = (e) => {
    e.preventDefault();
    setNoticeError('');
    if (!noticeText.trim()) {
      setNoticeError('Please enter a short notice message.');
      return;
    }
    publishNotice?.({
      title: `Class Notice from ${currentUser.name}`,
      body: noticeText.trim(),
      category: 'announcement',
      audience: 'students',
      pinned: false,
    });
    setNoticeText('');
  };

  const tabs = [
    { id: 'overview', label: t('teacher_tab_overview', 'Overview'), icon: GraduationCap },
    { id: 'attendance', label: t('teacher_tab_attendance', 'Attendance'), icon: CalendarCheck },
    { id: 'homework', label: t('teacher_tab_homework', 'Classes & HW'), icon: ClipboardList },
    {
      id: 'doubts',
      label: t('teacher_tab_doubts', 'Doubts'),
      icon: MessageCircleQuestion,
      badge: unresolvedDoubts.length || undefined,
    },
    { id: 'more', label: t('teacher_tab_more', 'More'), icon: LayoutGrid },
  ];

  const attendanceCounts = Object.values(effectiveAttendance).reduce(
    (acc, st) => {
      acc[st] = (acc[st] || 0) + 1;
      return acc;
    },
    { present: 0, absent: 0, late: 0 }
  );

  return (
    <div className="space-y-5">
      {/* Role Hero Header */}
      <div className="clay-hero-blue p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-[11px] font-semibold text-white">
              {schoolSettings?.schoolName || currentUser.school}
            </span>
            <span className="bg-white/15 px-2.5 py-1 rounded-full text-[11px] font-medium text-blue-50">
              {currentUser.designation || 'Mathematics & Science'}
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-3xl font-extrabold text-white break-words">
            Namaste, {currentUser.name}
          </h1>
          <p className="text-xs sm:text-sm text-blue-50 max-w-xl leading-relaxed">
            Dedicated Teacher Workspace · Mark 1-tap attendance, assign NCERT homework or virtual labs, track mastery, and answer student doubts.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          leftIcon={Sparkles}
          onClick={() => setCurrentView('teacher_ai')}
          className="shrink-0 min-h-[44px] !text-[#1E3A8A] dark:!bg-white dark:!text-[#1E3A8A]"
        >
          GuruSahayak AI
        </Button>
      </div>

      {/* Role-Scoped Tab Strip (wrapped cleanly, zero horizontal overflow) */}
      <div className="clay-card p-2">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5" role="tablist" aria-label="Teacher workspace tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = teacherTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTeacherTab(tab.id)}
                className={`min-h-[44px] px-2.5 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.97] ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm'
                    : 'text-[#475569] dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
                {tab.badge ? (
                  <span
                    className={`font-mono-data text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      active ? 'bg-white/25 text-white' : 'bg-amber-200 text-[#7C2D12] dark:bg-amber-900 dark:text-amber-100'
                    }`}
                  >
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {teacherTab === 'overview' && (
        <div className="space-y-5">
          {/* Quick KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setTeacherTab('attendance')}
              className="clay-sage clay-card-interactive p-4 text-left min-h-[104px]"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>Class Attendance</span>
                <CalendarCheck className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">
                {classAttendancePct}%
              </div>
              <div className="text-[11px] opacity-80">Target {attendanceThreshold}%+</div>
            </button>

            <button
              type="button"
              onClick={() => setTeacherTab('doubts')}
              className="clay-amber clay-card-interactive p-4 text-left min-h-[104px]"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>Pending Doubts</span>
                <HelpCircle className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">
                {unresolvedDoubts.length}
              </div>
              <div className="text-[11px] opacity-80">Tap to reply</div>
            </button>

            <button
              type="button"
              onClick={() => setTeacherTab('homework')}
              className="clay-sky clay-card-interactive p-4 text-left min-h-[104px]"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>Avg Quiz Score</span>
                <Award className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">
                {avgQuizScore}%
              </div>
              <div className="text-[11px] opacity-80">Across active classes</div>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('virtual_labs')}
              className="clay-lavender clay-card-interactive p-4 text-left min-h-[104px]"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>Virtual Labs Done</span>
                <FlaskConical className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">
                {totalLabsDone}
              </div>
              <div className="text-[11px] opacity-80">Student completions</div>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Traffic-Light Mastery List */}
            <div className="lg:col-span-7 clay-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50">
                    Traffic-Light Mastery List
                  </h2>
                  <p className="text-xs text-[#475569] dark:text-slate-300">
                    Green = mastered · Yellow = needs practice · Red = needs attention
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'green', label: 'Mastered' },
                    { id: 'yellow', label: 'Practice' },
                    { id: 'red', label: 'Attention' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setMasteryFilter(f.id)}
                      className={`min-h-[34px] px-3 rounded-full text-[11px] font-bold border transition-colors ${
                        masteryFilter === f.id
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-[#F4F6F9] dark:bg-slate-800 text-[#475569] dark:text-slate-300 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredMastery.map((st) => {
                  const badge = STATUS_BADGE[st.status] || STATUS_BADGE.yellow;
                  return (
                    <div
                      key={st.id}
                      className="p-3.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${badge.dot}`} aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-[#0F172A] dark:text-slate-50 truncate">
                            {st.name}
                          </div>
                          <div className="text-[11px] text-[#475569] dark:text-slate-300">
                            {st.rollNo} · {st.className} · {st.focusNote}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <span className="font-mono-data text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
                          Att: {st.attendancePct}%
                        </span>
                        <span className="font-mono-data text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
                          Quiz: {st.quizAvg}%
                        </span>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badge.classes}`}>
                          {badge.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Today's Classes & Quick Notice */}
            <div className="lg:col-span-5 space-y-5">
              <div className="clay-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#1D4ED8]" /> Today’s Classes
                  </h2>
                  <button
                    type="button"
                    onClick={() => setCurrentView('live_classes')}
                    className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline min-h-[32px]"
                  >
                    Manage →
                  </button>
                </div>

                {todaysClasses.slice(0, 3).map((cls) => (
                  <div
                    key={cls.id}
                    className="p-3.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300">
                        {cls.className} · {cls.subject}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          cls.status === 'live'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                            : 'bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200'
                        }`}
                      >
                        {cls.status}
                      </span>
                    </div>
                    <div className="font-semibold text-xs text-[#0F172A] dark:text-slate-50">{cls.title}</div>
                    <div className="font-mono-data text-[11px] text-[#475569] dark:text-slate-300">
                      {cls.date} · {cls.time}
                    </div>
                  </div>
                ))}
              </div>

              <div className="clay-card p-5 space-y-3">
                <h2 className="font-display text-base font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-[#1D4ED8]" /> Quick Class Notice
                </h2>
                <form onSubmit={handleBroadcastNotice} className="space-y-2.5">
                  <textarea
                    rows={3}
                    value={noticeText}
                    onChange={(e) => {
                      setNoticeText(e.target.value);
                      if (noticeError) setNoticeError('');
                    }}
                    placeholder="Share a reminder for Class 8-A or Class 5-B students..."
                    className="w-full p-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                  {noticeError && (
                    <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {noticeError}
                    </p>
                  )}
                  <Button type="submit" fullWidth leftIcon={Send} className="min-h-[44px]">
                    Broadcast to Students
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1-TAP ATTENDANCE TAB */}
      {teacherTab === 'attendance' && (
        <div className="clay-card p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 dark:border-white/10 pb-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-slate-50">
                1-Tap Attendance Sheet
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-300">
                Updates immediately reflect in each student’s Attendance view & notifications.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                aria-label="Select class"
                className="min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-bold"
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
                className="min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-mono-data font-bold"
              />
            </div>
          </div>

          {/* Summary & Mark All */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-xs font-mono-data font-bold">
              <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-200">
                Present: {attendanceCounts.present}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200">
                Absent: {attendanceCounts.absent}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-amber-100 text-[#7C2D12] dark:bg-amber-950 dark:text-amber-200">
                Late: {attendanceCounts.late}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={CheckCheck}
                onClick={handleMarkAllPresent}
                className="min-h-[44px]"
              >
                Mark All Present
              </Button>
              <Button
                type="button"
                size="sm"
                leftIcon={Save}
                onClick={handleSaveAttendanceSheet}
                className="min-h-[44px]"
              >
                Save Attendance
              </Button>
            </div>
          </div>

          {/* Mobile-first stacked rows (ZERO horizontal table scroll) */}
          <div className="space-y-3">
            {rosterForClass.map((st) => {
              const current = effectiveAttendance[st.id] || 'present';
              return (
                <div
                  key={st.id}
                  className="p-3.5 sm:p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-[#0F172A] dark:text-slate-50 truncate">
                      {st.name}
                    </div>
                    <div className="text-[11px] font-mono-data text-[#475569] dark:text-slate-300">
                      {st.rollNo} · {st.className} · Overall {st.attendancePct}%
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 w-full sm:w-auto sm:min-w-[270px]">
                    <button
                      type="button"
                      onClick={() => handleSetAttendance(st.id, 'present')}
                      aria-pressed={current === 'present'}
                      className={`min-h-[44px] px-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1 border transition-all active:scale-95 ${
                        current === 'present'
                          ? 'bg-[#059669] text-white border-[#059669] shadow-sm'
                          : 'bg-white dark:bg-slate-900 text-[#064E3B] dark:text-emerald-200 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Present</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetAttendance(st.id, 'absent')}
                      aria-pressed={current === 'absent'}
                      className={`min-h-[44px] px-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1 border transition-all active:scale-95 ${
                        current === 'absent'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-white dark:bg-slate-900 text-rose-800 dark:text-rose-200 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Absent</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetAttendance(st.id, 'late')}
                      aria-pressed={current === 'late'}
                      className={`min-h-[44px] px-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1 border transition-all active:scale-95 ${
                        current === 'late'
                          ? 'bg-[#D97706] text-white border-[#D97706] shadow-sm'
                          : 'bg-white dark:bg-slate-900 text-[#7C2D12] dark:text-amber-200 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>Late</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CLASSES, HOMEWORK & SYLLABUS TAB */}
      {teacherTab === 'homework' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Assign Form */}
          <div className="lg:col-span-5 clay-card p-5 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#1D4ED8]" /> Assign Chapter / Quiz / Lab
            </h2>
            <form onSubmit={handleAssignHomework} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  value={hwTitle}
                  onChange={(e) => {
                    setHwTitle(e.target.value);
                    if (hwError) setHwError('');
                  }}
                  placeholder="e.g. Solve Linear Equations Worksheet"
                  className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Class</label>
                  <select
                    value={hwClassId}
                    onChange={(e) => setHwClassId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}-{c.section}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Type</label>
                  <select
                    value={hwType}
                    onChange={(e) => setHwType(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="homework">Homework</option>
                    <option value="quiz">Quiz</option>
                    <option value="lab">Virtual Lab</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Subject</label>
                  <select
                    value={hwSubject}
                    onChange={(e) => setHwSubject(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                    <option value="EVS">EVS</option>
                    <option value="English">English</option>
                    <option value="Social Science">Social Science</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Due Date</label>
                  <input
                    type="date"
                    value={hwDueDate}
                    onChange={(e) => setHwDueDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-mono-data"
                  />
                </div>
              </div>

              <input
                type="text"
                value={hwChapter}
                onChange={(e) => setHwChapter(e.target.value)}
                placeholder="Chapter e.g. Chapter 2 · Fractions"
                className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
              />

              <textarea
                rows={3}
                value={hwDesc}
                onChange={(e) => setHwDesc(e.target.value)}
                placeholder="Clear instructions for students..."
                className="w-full p-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
              />

              {hwError && (
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {hwError}
                </p>
              )}

              <Button type="submit" fullWidth size="md" leftIcon={Send} className="min-h-[46px]">
                Assign to Class
              </Button>
            </form>
          </div>

          {/* Assigned Work & Syllabus Toggles */}
          <div className="lg:col-span-7 space-y-5">
            <div className="clay-card p-5 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50">
                Assigned Homework & Submissions ({homework.length})
              </h2>
              <div className="space-y-2.5">
                {homework.map((hw) => {
                  const submissions = Object.entries(hw.submissions || {});
                  return (
                    <div
                      key={hw.id}
                      className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200">
                            {hw.type}
                          </span>
                          <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                            {hw.className} · {hw.subject}
                          </span>
                        </div>
                        <span className="font-mono-data text-[11px] font-semibold text-[#7C2D12] dark:text-amber-300">
                          Due {hw.dueDate}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-sm text-[#0F172A] dark:text-slate-50">
                        {hw.title}
                      </h3>
                      <p className="text-xs text-[#475569] dark:text-slate-300">{hw.description}</p>
                      <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold">
                        {submissions.length === 0 ? (
                          <span className="text-[#475569] dark:text-slate-400">No submissions recorded yet</span>
                        ) : (
                          submissions.map(([sid, sub]) => {
                            const studentName = accounts.find((a) => a.id === sid)?.name || sid;
                            return (
                              <span
                                key={sid}
                                className="px-2.5 py-1 rounded-full bg-emerald-100 text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-200 font-mono-data"
                              >
                                ✓ {studentName.split(' ')[0]} ({sub.score ?? 'Done'}%)
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="clay-card p-5 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50">
                Syllabus Chapter Completion
              </h2>
              <div className="space-y-2">
                {syllabusUnits.map((unit) => (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => toggleSyllabusUnit?.(unit.id)}
                    className={`w-full min-h-[52px] p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all active:scale-[0.99] ${
                      unit.completed
                        ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-700/50'
                        : 'bg-[#F4F6F9] dark:bg-slate-800/80 border-slate-200/70 dark:border-white/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0F172A] dark:text-slate-50 truncate">
                        {unit.chapter}: {unit.title}
                      </div>
                      <div className="text-[11px] text-[#475569] dark:text-slate-300">
                        {unit.className} · {unit.subject}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        unit.completed
                          ? 'bg-[#059669] text-white'
                          : 'bg-slate-200 text-[#0F172A] dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {unit.completed ? 'Done ✓' : 'Mark Done'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT DOUBT INBOX TAB */}
      {teacherTab === 'doubts' && (
        <div className="clay-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 dark:border-white/10 pb-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-slate-50">
                Student Doubt Inbox
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-300">
                Replies immediately appear inside the student’s Doubts view & notifications.
              </p>
            </div>
            <div className="flex gap-1.5">
              {[
                { id: 'open', label: `Open (${unresolvedDoubts.length})` },
                { id: 'resolved', label: 'Resolved' },
                { id: 'all', label: 'All' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setDoubtFilter(f.id)}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border ${
                    doubtFilter === f.id
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-[#F4F6F9] dark:bg-slate-800 text-[#475569] dark:text-slate-300 border-slate-200 dark:border-white/10'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredDoubts.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#475569] dark:text-slate-300">
              All caught up! No doubts in this filter.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDoubts.map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200">
                        {d.subject}
                      </span>
                      <span className="font-semibold text-[#0F172A] dark:text-slate-100">{d.topic}</span>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        d.status === 'resolved'
                          ? 'bg-emerald-100 text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-200'
                          : 'bg-amber-100 text-[#7C2D12] dark:bg-amber-950 dark:text-amber-200'
                      }`}
                    >
                      {d.status === 'resolved' ? 'Resolved ✓' : 'Awaiting Reply'}
                    </span>
                  </div>

                  <div className="text-xs text-[#475569] dark:text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-semibold">{d.studentName}</span>
                    <span className="font-mono-data">· {d.createdAt}</span>
                  </div>

                  <p className="font-display font-bold text-sm text-[#0F172A] dark:text-slate-50">{d.question}</p>

                  {d.teacherReply ? (
                    <div className="clay-sky p-3 text-xs space-y-1">
                      <div className="font-bold">Replied by {d.teacherReply.teacherName}:</div>
                      <p className="font-reading leading-relaxed">{d.teacherReply.text}</p>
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
                        placeholder={`Write a clear explanation for ${d.studentName}...`}
                        className="w-full p-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                      />
                      {replyError && (
                        <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">{replyError}</p>
                      )}
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setActiveDoubtId(null);
                            setReplyDraft('');
                            setReplyError('');
                          }}
                          className="min-h-[40px]"
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          leftIcon={Send}
                          onClick={() => handleReplySubmit(d.id)}
                          className="min-h-[40px]"
                        >
                          Send Reply
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={MessageCircleQuestion}
                      onClick={() => {
                        setActiveDoubtId(d.id);
                        setReplyDraft('');
                        setReplyError('');
                      }}
                      className="min-h-[42px]"
                    >
                      Write Reply
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MORE TAB */}
      {teacherTab === 'more' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Live Classes', desc: 'Schedule & host class rooms', icon: Video, view: 'live_classes', tone: 'clay-sky' },
              { title: 'Study Materials', desc: 'Upload low-data PDFs & notes', icon: BookOpen, view: 'materials', tone: 'clay-amber' },
              { title: 'Marks & Progress', desc: 'Review term grades', icon: FileText, view: 'marks', tone: 'clay-lavender' },
              { title: 'Virtual Labs', desc: 'Preview NCERT experiments', icon: FlaskConical, view: 'virtual_labs', tone: 'clay-sage' },
              { title: 'GuruSahayak AI', desc: 'Generate lesson plans & quizzes', icon: Sparkles, view: 'teacher_ai', tone: 'clay-sky' },
              { title: 'Profile & Settings', desc: 'Language, theme & low-data mode', icon: Users, view: 'profile', tone: 'clay-coral' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setCurrentView(item.view)}
                  className={`${item.tone} clay-card-interactive p-5 text-left flex items-start gap-3 min-h-[96px]`}
                >
                  <span className="p-2.5 rounded-2xl bg-white/85 dark:bg-slate-900/60 shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm">{item.title}</div>
                    <div className="text-xs opacity-85 mt-0.5">{item.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="clay-card p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold text-[#0F172A] dark:text-slate-50">
              Latest School Notices ({notices.length})
            </h2>
            <div className="space-y-2.5">
              {notices.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 text-xs space-y-1"
                >
                  <div className="flex justify-between gap-2 flex-wrap font-bold">
                    <span className="text-[#0F172A] dark:text-slate-50">{n.title}</span>
                    <span className="font-mono-data text-[#475569] dark:text-slate-400">{n.date}</span>
                  </div>
                  <p className="text-[#475569] dark:text-slate-300 leading-relaxed">{n.body}</p>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap gap-4 text-xs font-semibold">
              <a href={`tel:${schoolSettings?.helplinePhone || '+918023456789'}`} className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-300 hover:underline">
                <Phone className="w-3.5 h-3.5" /> {schoolSettings?.helplineDisplay || '+91 80 2345 6789'}
              </a>
              <a href={`mailto:${schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}`} className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-300 hover:underline break-all">
                <Mail className="w-3.5 h-3.5" /> {schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
