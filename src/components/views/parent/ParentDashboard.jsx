// VidyaGram - Dedicated Flat Minimalist Parent Portal (4 Strict Child-Monitoring Tabs)
// Created by Team AROHA

import React, { useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import {
  Phone,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  BellRing,
  GraduationCap,
  CalendarCheck,
  ShieldCheck,
} from 'lucide-react';

export const ParentDashboard = () => {
  const {
    currentUser,
    accounts,
    accountDataMap,
    attendanceThreshold,
    notices = [],
    scholarships = [],
    teacherRemarks = [],
    schoolSettings,
    parentTab = 'overview',
    setParentTab,
    showToast,
  } = useApp();

  const linkedIds = currentUser.linkedChildIds;
  const children = useMemo(() => {
    const students = accounts.filter((a) => a.role === 'student');
    if (linkedIds?.length) {
      const matched = students.filter((s) => linkedIds.includes(s.id));
      if (matched.length) return matched;
    }
    return students.slice(0, 2);
  }, [accounts, linkedIds]);

  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id || 'acc-aarav');
  const selectedChild = children.find((c) => c.id === selectedChildId) || children[0];
  const childData = accountDataMap?.[selectedChild?.id] || {};
  const records = childData.attendanceRecords || [];
  const marks = childData.studentMarks || [];

  const presentCount = records.filter((r) => r.status === 'present').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;
  const lateCount = records.filter((r) => r.status === 'late').length;
  const attRate = records.length ? Number(((presentCount / records.length) * 100).toFixed(1)) : 100;

  const avgMarksPct = marks.length
    ? Math.round(
        marks.reduce((sum, m) => sum + ((m.midterm || 0) / Math.max(1, m.maxMarks || 80)) * 100, 0) /
          marks.length
      )
    : selectedChild?.overallProgress || 0;

  const overallGrade =
    avgMarksPct >= 85 ? 'A+' : avgMarksPct >= 75 ? 'A' : avgMarksPct >= 65 ? 'B+' : avgMarksPct >= 55 ? 'B' : 'C';

  const childRemarks = useMemo(
    () => (teacherRemarks || []).filter((r) => r.studentId === selectedChild?.id),
    [teacherRemarks, selectedChild?.id]
  );

  const teacherAccount = accounts.find((a) => a.role === 'teacher');
  const teacherPhone = (teacherAccount?.phone || schoolSettings?.helplinePhone || '+918023456789').replace(/\s+/g, '');
  const teacherPhoneDisplay = teacherAccount?.phone || schoolSettings?.helplineDisplay || '+91 80 2345 6789';

  const parentNotices = useMemo(
    () => notices.filter((n) => n.audience === 'all' || n.audience === 'students'),
    [notices]
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: ShieldCheck },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'marks', label: 'Marks', icon: GraduationCap },
    { id: 'notices', label: 'Notices', icon: BellRing },
  ];

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-white/10">
        <div>
          <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
            Parent Portal · {schoolSettings?.schoolName || currentUser.school}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-slate-50 mt-0.5">
            Namaste, {currentUser.name.split(' ')[0]}
          </h1>
        </div>

        <a
          href={`tel:${teacherPhone}`}
          onClick={() => showToast?.(`Calling class teacher (${teacherPhoneDisplay})`, 'info')}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors shrink-0 self-start sm:self-auto"
        >
          <Phone className="w-4 h-4 shrink-0" />
          <span>Call Teacher</span>
        </a>
      </header>

      {/* Child Selector Pills */}
      {children.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select child">
          {children.map((child) => {
            const isSelected = child.id === selectedChild?.id;
            return (
              <button
                key={child.id}
                type="button"
                onClick={() => setSelectedChildId(child.id)}
                className={`min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-colors ${
                  isSelected
                    ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-white dark:text-[#0F172A] dark:border-white'
                    : 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-slate-200 border-slate-300 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span aria-hidden="true">{child.avatar}</span>
                <span>
                  {child.name.split(' ')[0]} ({child.className}-{child.section})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Flat Segmented Tabs (Desktop & Tablet mirror of bottom bar) */}
      <div className="ios-segmented grid grid-cols-4 gap-1" role="tablist" aria-label="Parent sections">
        {tabs.map((tab) => {
          const active = parentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setParentTab(tab.id)}
              className={`min-h-[40px] px-2 py-2 rounded-[11px] text-xs font-semibold transition-colors truncate ${
                active
                  ? 'bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-white'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {parentTab === 'overview' && selectedChild && (
        <div className="space-y-6">
          {/* Flat 2-column Summary Strip */}
          <section className="grid grid-cols-2 border-y border-slate-200/80 dark:border-white/10 py-4 divide-x divide-slate-200/80 dark:divide-white/10">
            <button
              type="button"
              onClick={() => setParentTab('attendance')}
              className="pr-4 text-left hover:opacity-80 transition-opacity"
            >
              <span className="text-xs font-medium text-[#475569] dark:text-slate-400 block">Attendance</span>
              <span className="font-mono-data text-3xl font-extrabold text-[#0F172A] dark:text-slate-50 mt-0.5 block">
                {attRate}%
              </span>
              <span className="text-xs font-medium text-[#0F766E] dark:text-emerald-400">
                {presentCount}/{records.length} days present
              </span>
            </button>

            <button
              type="button"
              onClick={() => setParentTab('marks')}
              className="pl-5 text-left hover:opacity-80 transition-opacity"
            >
              <span className="text-xs font-medium text-[#475569] dark:text-slate-400 block">Overall Marks</span>
              <span className="font-mono-data text-3xl font-extrabold text-[#0F172A] dark:text-slate-50 mt-0.5 block">
                {avgMarksPct}%
              </span>
              <span className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400">
                Grade {overallGrade} · {marks.length} subjects
              </span>
            </button>
          </section>

          {/* Recent Teacher Remarks */}
          <section className="space-y-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
              <span>Teacher Remarks for {selectedChild.name.split(' ')[0]}</span>
            </h2>

            {childRemarks.length === 0 ? (
              <p className="text-sm text-[#475569] dark:text-slate-400 py-4 border-t border-slate-200/80 dark:border-white/10">
                No remarks posted yet for {selectedChild.name.split(' ')[0]}.
              </p>
            ) : (
              <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
                {childRemarks.map((rem) => (
                  <div key={rem.id} className="py-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0F172A] dark:text-slate-100">
                        {rem.teacherName || 'Meera Iyer'}
                      </span>
                      <span className="font-mono-data text-[#475569] dark:text-slate-400">{rem.date}</span>
                    </div>
                    <p className="font-reading text-sm sm:text-base text-[#0F172A] dark:text-slate-200 leading-relaxed">
                      {rem.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Quick Contact Row */}
          <section className="pt-4 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-[#475569] dark:text-slate-400">
              Class Teacher: <strong className="text-[#0F172A] dark:text-slate-100">{teacherAccount?.name || 'Meera Iyer'}</strong> · {teacherPhoneDisplay}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => setParentTab('notices')}>
                View School Notices
              </Button>
            </div>
          </section>
        </div>
      )}

      {/* ATTENDANCE TAB */}
      {parentTab === 'attendance' && selectedChild && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 border-y border-slate-200/80 dark:border-white/10 py-4 divide-x divide-slate-200/80 dark:divide-white/10 text-center">
            <div>
              <div className="font-mono-data text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {presentCount}
              </div>
              <div className="text-xs text-[#475569] dark:text-slate-400">Present</div>
            </div>
            <div>
              <div className="font-mono-data text-2xl font-extrabold text-rose-700 dark:text-rose-400">
                {absentCount}
              </div>
              <div className="text-xs text-[#475569] dark:text-slate-400">Absent</div>
            </div>
            <div>
              <div className="font-mono-data text-2xl font-extrabold text-amber-700 dark:text-amber-400">
                {lateCount}
              </div>
              <div className="text-xs text-[#475569] dark:text-slate-400">Late</div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-400">
            Attendance rate for <strong>{selectedChild.name}</strong>: <strong className="font-mono-data text-[#0F172A] dark:text-white">{attRate}%</strong> (school requirement: {attendanceThreshold}%).
          </p>

          <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
            {records.length === 0 ? (
              <p className="py-6 text-sm text-[#475569] dark:text-slate-400">No attendance entries yet.</p>
            ) : (
              records.map((rec, idx) => (
                <div key={`${rec.date}-${idx}`} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-mono-data font-semibold text-[#0F172A] dark:text-slate-50">{rec.date}</div>
                    {rec.remarks && (
                      <div className="text-xs text-[#475569] dark:text-slate-400">{rec.remarks}</div>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                      rec.status === 'present'
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                        : rec.status === 'late'
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
                          : 'bg-rose-100 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200'
                    }`}
                  >
                    {rec.status === 'present' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {rec.status === 'absent' && <XCircle className="w-3.5 h-3.5" />}
                    {rec.status === 'late' && <Clock className="w-3.5 h-3.5" />}
                    {rec.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MARKS TAB */}
      {parentTab === 'marks' && selectedChild && (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/10">
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
              {selectedChild.name} · Term Marks
            </h2>
            <span className="font-mono-data text-sm font-bold text-[#1D4ED8] dark:text-blue-400">
              {avgMarksPct}% ({overallGrade})
            </span>
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-white/10">
            {marks.map((m, idx) => {
              const pct = Math.round(((m.midterm || 0) / Math.max(1, m.maxMarks || 80)) * 100);
              return (
                <div key={idx} className="py-3.5 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm sm:text-base text-[#0F172A] dark:text-slate-50">
                        {m.subject}
                      </div>
                      <div className="text-xs text-[#475569] dark:text-slate-400">
                        Teacher: {m.teacher} · Unit Test: {m.ut1}/25
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono-data text-sm font-bold text-[#0F172A] dark:text-white">
                        {m.midterm}/{m.maxMarks}
                      </span>
                      <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200">
                        {m.grade}
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-[#1D4ED8] dark:bg-blue-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* NOTICES TAB */}
      {parentTab === 'notices' && (
        <div className="space-y-6">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
              School Notices & PTM Alerts
            </h2>
            <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
              {parentNotices.map((n) => (
                <div key={n.id} className="py-3.5 space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-sm sm:text-base text-[#0F172A] dark:text-slate-50">
                      {n.title}
                    </span>
                    <span className="font-mono-data text-xs text-[#475569] dark:text-slate-400">{n.date}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">{n.body}</p>
                </div>
              ))}
            </div>
          </section>

          {scholarships.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-slate-50">
                Scholarship Alerts
              </h2>
              <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
                {scholarships.map((sch) => (
                  <div key={sch.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm text-[#0F172A] dark:text-slate-50">{sch.name}</div>
                      <div className="text-xs text-[#475569] dark:text-slate-400">
                        {sch.amount} · {sch.targetClasses} · Deadline {sch.deadline}
                      </div>
                    </div>
                    <a
                      href={sch.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline shrink-0"
                    >
                      Official Portal →
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
