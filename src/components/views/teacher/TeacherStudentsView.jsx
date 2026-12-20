// VidyaGram - Dedicated Teacher Students Directory & Individual Student Performance View
// Created by Team AROHA

import React, { useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { STUDENT_MASTERY_ROSTER } from '../../../data/demoAccounts';
import { Button } from '../../ui/Button';
import {
  Search,
  ChevronRight,
  ArrowLeft,
  Send,
  AlertCircle,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';

const STATUS_DOT = {
  green: { dot: 'bg-emerald-500', label: 'On Track' },
  yellow: { dot: 'bg-amber-500', label: 'Needs Practice' },
  red: { dot: 'bg-rose-500', label: 'Needs Attention' },
};

const CLASS_FILTERS = ['All', 'Class 8-A', 'Class 5-B', 'Class 9-B'];

export const TeacherStudentsView = () => {
  const {
    accounts,
    accountDataMap,
    doubts = [],
    teacherRemarks = [],
    selectedStudentDetailId,
    setSelectedStudentDetailId,
    addTeacherRemark,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [remarkDraft, setRemarkDraft] = useState('');
  const [remarkCategory, setRemarkCategory] = useState('support');
  const [remarkError, setRemarkError] = useState('');

  // Merge roster with any newly added student accounts
  const allStudents = useMemo(() => {
    const base = STUDENT_MASTERY_ROSTER || [];
    const ids = new Set(base.map((s) => s.id));
    const extras = (accounts || [])
      .filter((a) => a.role === 'student' && !ids.has(a.id))
      .map((a) => ({
        id: a.id,
        rollNo: a.rollNo || 'NEW-01',
        name: a.name,
        avatar: a.avatar || '🧑‍🎓',
        classId: a.classId || 'cls-8a',
        className: `${a.className || 'Class 8'}${a.section ? `-${a.section}` : ''}`,
        section: a.section || 'A',
        attendancePct: 90,
        quizAvg: 75,
        overallScore: a.overallProgress || 75,
        labsDone: accountDataMap?.[a.id]?.completedLabs?.length || 0,
        quizzesTaken: accountDataMap?.[a.id]?.quizAttempts?.length || 0,
        status: 'green',
        focusNote: 'Recently enrolled student',
        subjects: (accountDataMap?.[a.id]?.studentMarks || []).map((m) => ({
          name: m.subject,
          score: m.midterm,
          maxMarks: m.maxMarks || 80,
          grade: m.grade,
          teacher: m.teacher,
        })),
        recentQuizzes: [],
      }));
    return [...base, ...extras];
  }, [accounts, accountDataMap]);

  const selectedStudent = useMemo(
    () => allStudents.find((s) => s.id === selectedStudentDetailId) || null,
    [allStudents, selectedStudentDetailId]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allStudents.filter((st) => {
      const matchesClass = classFilter === 'All' || st.className === classFilter;
      const matchesQuery =
        !q ||
        st.name.toLowerCase().includes(q) ||
        (st.rollNo || '').toLowerCase().includes(q) ||
        (st.className || '').toLowerCase().includes(q);
      return matchesClass && matchesQuery;
    });
  }, [allStudents, searchQuery, classFilter]);

  const handleSaveRemark = (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setRemarkError('');
    if (!remarkDraft.trim()) {
      setRemarkError('Please write a remark before saving.');
      showToast?.('Remark cannot be empty.', 'error');
      return;
    }
    const res = addTeacherRemark?.(selectedStudent.id, remarkDraft.trim(), remarkCategory);
    if (res?.success === false) {
      setRemarkError(res.message || 'Could not save remark.');
      return;
    }
    setRemarkDraft('');
  };

  // INDIVIDUAL STUDENT PERFORMANCE PAGE
  if (selectedStudent) {
    const statusInfo = STATUS_DOT[selectedStudent.status] || STATUS_DOT.green;
    const studentDoubts = doubts.filter(
      (d) => d.studentId === selectedStudent.id || d.studentName === selectedStudent.name
    );
    const studentRemarks = (teacherRemarks || []).filter((r) => r.studentId === selectedStudent.id);
    const studentSubjects =
      selectedStudent.subjects?.length
        ? selectedStudent.subjects
        : (accountDataMap?.[selectedStudent.id]?.studentMarks || []).map((m) => ({
            name: m.subject,
            score: m.midterm,
            maxMarks: m.maxMarks || 80,
            grade: m.grade,
            teacher: m.teacher,
          }));
    const labsDone = Math.max(
      selectedStudent.labsDone || 0,
      accountDataMap?.[selectedStudent.id]?.completedLabs?.length || 0
    );
    const quizzesTaken = Math.max(
      selectedStudent.quizzesTaken || 0,
      selectedStudent.recentQuizzes?.length || 0,
      accountDataMap?.[selectedStudent.id]?.quizAttempts?.length || 0
    );

    return (
      <div className="space-y-6">
        {/* Sticky Back Header */}
        <div className="sticky top-16 z-20 -mx-3 px-3 sm:mx-0 sm:px-0 py-2 bg-[#F8FAFC]/95 dark:bg-[#0B1120]/95 backdrop-blur-sm border-b border-slate-200/80 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              setSelectedStudentDetailId?.(null);
              setRemarkError('');
              setRemarkDraft('');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Students
          </button>
        </div>

        {/* Profile Heading */}
        <header className="flex items-center gap-3.5">
          <span className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 text-2xl flex items-center justify-center shrink-0">
            {selectedStudent.avatar || selectedStudent.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold text-[#0F172A] dark:text-slate-50 truncate">
                {selectedStudent.name}
              </h1>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-slate-300">
                <span className={`w-2 h-2 rounded-full ${statusInfo.dot}`} aria-hidden="true" />
                {statusInfo.label}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-400 font-mono-data">
              {selectedStudent.className} · Roll {selectedStudent.rollNo}
            </p>
          </div>
        </header>

        {/* Key Stats Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 border-y border-slate-200/80 dark:border-white/10 py-4 gap-y-4">
          <div className="pr-3">
            <div className="text-xs text-[#475569] dark:text-slate-400">Attendance</div>
            <div className="font-mono-data text-2xl font-extrabold text-[#0F172A] dark:text-white mt-0.5">
              {selectedStudent.attendancePct}%
            </div>
          </div>
          <div className="sm:border-l border-slate-200/80 dark:border-white/10 sm:pl-4">
            <div className="text-xs text-[#475569] dark:text-slate-400">Overall Score</div>
            <div className="font-mono-data text-2xl font-extrabold text-[#0F172A] dark:text-white mt-0.5">
              {selectedStudent.overallScore ?? selectedStudent.quizAvg}%
            </div>
          </div>
          <div className="sm:border-l border-slate-200/80 dark:border-white/10 sm:pl-4">
            <div className="text-xs text-[#475569] dark:text-slate-400">Quizzes Taken</div>
            <div className="font-mono-data text-2xl font-extrabold text-[#0F172A] dark:text-white mt-0.5">
              {quizzesTaken}
            </div>
          </div>
          <div className="sm:border-l border-slate-200/80 dark:border-white/10 sm:pl-4">
            <div className="text-xs text-[#475569] dark:text-slate-400">Labs Completed</div>
            <div className="font-mono-data text-2xl font-extrabold text-[#0F172A] dark:text-white mt-0.5">
              {labsDone}
            </div>
          </div>
        </section>

        {/* Subject-Wise Breakdown */}
        <section className="space-y-2">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-50">
            Subject Performance
          </h2>
          <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
            {studentSubjects.map((sub, idx) => {
              const pct = Math.round(((sub.score || 0) / Math.max(1, sub.maxMarks || 80)) * 100);
              return (
                <div key={idx} className="py-3 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-semibold text-[#0F172A] dark:text-slate-50">{sub.name}</span>
                    <span className="font-mono-data text-xs font-bold text-[#0F172A] dark:text-slate-200">
                      {sub.score}/{sub.maxMarks} ({pct}%) {sub.grade ? `· ${sub.grade}` : ''}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 75 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Quizzes */}
        {selectedStudent.recentQuizzes?.length > 0 && (
          <section className="space-y-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-50">
              Recent Quizzes
            </h2>
            <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
              {selectedStudent.recentQuizzes.map((qz, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-medium text-[#0F172A] dark:text-slate-100">{qz.title}</div>
                    <div className="text-xs font-mono-data text-[#475569] dark:text-slate-400">{qz.date}</div>
                  </div>
                  <span className="font-mono-data text-sm font-bold text-[#1D4ED8] dark:text-blue-400 shrink-0">
                    {qz.score}/{qz.total}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Student Doubts */}
        <section className="space-y-2">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-50">
            Doubts Raised ({studentDoubts.length})
          </h2>
          {studentDoubts.length === 0 ? (
            <p className="text-sm text-[#475569] dark:text-slate-400 py-3 border-t border-slate-200/80 dark:border-white/10">
              No doubts raised by this student yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
              {studentDoubts.map((d) => (
                <div key={d.id} className="py-3 space-y-1 text-sm">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                      {d.subject} · {d.topic}
                    </span>
                    <span className="font-mono-data text-[#475569] dark:text-slate-400">{d.status}</span>
                  </div>
                  <p className="text-[#0F172A] dark:text-slate-100">{d.question}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Add Teacher Remark Form (syncs immediately to Parent Overview) */}
        <section className="space-y-3 pt-4 border-t border-slate-200/80 dark:border-white/10">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
            <span>Add Teacher Remark</span>
          </h2>
          <p className="text-xs text-[#475569] dark:text-slate-400">
            Saved remarks appear immediately in the Parent Overview for {selectedStudent.name}.
          </p>

          <form onSubmit={handleSaveRemark} className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'praise', label: 'Praise' },
                { id: 'support', label: 'Needs Support' },
                { id: 'reminder', label: 'Reminder' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setRemarkCategory(cat.id)}
                  className={`min-h-[36px] px-3 rounded-full text-xs font-semibold border transition-colors ${
                    remarkCategory === cat.id
                      ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-white dark:text-[#0F172A] dark:border-white'
                      : 'bg-white dark:bg-[#111827] text-[#475569] dark:text-slate-300 border-slate-300 dark:border-white/15'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={remarkDraft}
              onChange={(e) => {
                setRemarkDraft(e.target.value);
                if (remarkError) setRemarkError('');
              }}
              placeholder={`Write feedback or an encouraging note for ${selectedStudent.name.split(' ')[0]}'s parents...`}
              className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
            />

            {remarkError && (
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1" role="alert">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{remarkError}</span>
              </p>
            )}

            <Button type="submit" leftIcon={Send}>
              Save & Share with Parent
            </Button>
          </form>

          {studentRemarks.length > 0 && (
            <div className="pt-3 divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
              {studentRemarks.map((rem) => (
                <div key={rem.id} className="py-3 space-y-1 text-sm">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F766E] dark:text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {rem.teacherName}
                    </span>
                    <span className="font-mono-data text-[#475569] dark:text-slate-400">{rem.date}</span>
                  </div>
                  <p className="font-reading text-[#0F172A] dark:text-slate-200">{rem.text}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // STUDENTS DIRECTORY LIST
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-slate-50">
            Students ({filteredStudents.length})
          </h2>
          <p className="text-xs text-[#475569] dark:text-slate-400">
            Tap any student to inspect marks, quizzes, labs, doubts, and add parent remarks.
          </p>
        </div>
      </div>

      {/* Search + Class Filter Pills */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name or roll number..."
            className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CLASS_FILTERS.map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setClassFilter(cls)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                classFilter === cls
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white dark:bg-[#111827] text-[#475569] dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Flat Student Rows */}
      <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
        {filteredStudents.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#475569] dark:text-slate-400">
            No students match "{searchQuery}".
          </p>
        ) : (
          filteredStudents.map((st) => {
            const statusInfo = STATUS_DOT[st.status] || STATUS_DOT.green;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStudentDetailId?.(st.id)}
                className="w-full py-3.5 px-1 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors rounded-lg"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-lg flex items-center justify-center shrink-0">
                    {st.avatar || st.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#0F172A] dark:text-slate-50 truncate">
                        {st.name}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${statusInfo.dot}`}
                        title={statusInfo.label}
                        aria-label={statusInfo.label}
                      />
                    </div>
                    <div className="text-xs text-[#475569] dark:text-slate-400 font-mono-data">
                      {st.className} · {st.rollNo}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right font-mono-data">
                    <div className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                      {st.overallScore ?? st.quizAvg}%
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-slate-400">
                      Att {st.attendancePct}%
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
