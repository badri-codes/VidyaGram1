// VidyaGram - Parent View Dashboard (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import {
  CalendarCheck,
  GraduationCap,
  CheckCircle2,
  Phone,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export const ParentDashboard = () => {
  const {
    currentUser,
    accounts,
    accountDataMap,
    attendanceThreshold,
    setCurrentView,
  } = useApp();

  const children = accounts.filter((a) => a.role === 'student');
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id || 'acc-aarav');
  const [meetingRequested, setMeetingRequested] = useState(false);

  const selectedChild = children.find((c) => c.id === selectedChildId) || children[0];
  const childData = accountDataMap[selectedChild?.id] || {};
  const records = childData.attendanceRecords || [];
  const present = records.filter((r) => r.status === 'present').length;
  const attRate = records.length ? Number(((present / records.length) * 100).toFixed(1)) : 100;
  const marks = childData.studentMarks || [];

  return (
    <div className="space-y-6">
      {/* Parent Hero Banner */}
      <div className="clay-hero-blue p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <span className="inline-block bg-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white">
            Parent View · {currentUser.school}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Namaste, {currentUser.name} 👨‍👧‍👦
          </h1>
          <p className="text-xs sm:text-sm text-blue-50 max-w-xl">
            Monitor attendance, offline study progress, and subject marks for your children on one shared family smartphone.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          leftIcon={Phone}
          onClick={() => {
            setMeetingRequested(true);
            setTimeout(() => setMeetingRequested(false), 4000);
          }}
          className="shrink-0 !text-[#1E3A8A]"
        >
          Request Teacher Call
        </Button>
      </div>

      {meetingRequested && (
        <div className="clay-sage p-4 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Call request sent to Meera Iyer (Class Mentor). You will receive an SMS confirmation.</span>
        </div>
      )}

      {/* Child Selector Pills */}
      <div className="flex flex-wrap gap-2.5">
        {children.map((child) => {
          const isSelected = child.id === selectedChild?.id;
          return (
            <button
              key={child.id}
              type="button"
              onClick={() => setSelectedChildId(child.id)}
              className={`clay-pill px-4 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2 border ${
                isSelected
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#0F172A] border-slate-200 hover:bg-blue-50'
              }`}
            >
              <span className="text-lg">{child.avatar}</span>
              <span>{child.name} ({child.className}-{child.section})</span>
            </button>
          );
        })}
      </div>

      {/* Selected Child Stats */}
      {selectedChild && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="clay-sage p-4">
              <div className="flex items-center justify-between text-xs font-semibold opacity-85">
                <span>Child Attendance</span>
                <CalendarCheck className="w-4 h-4" />
              </div>
              <div className="font-mono-data text-3xl font-extrabold mt-1">{attRate}%</div>
              <span className="font-mono-data text-xs font-medium opacity-80">
                {present}/{records.length} days present (Min {attendanceThreshold}%)
              </span>
            </div>

            <div className="clay-lavender p-4">
              <div className="flex items-center justify-between text-xs font-semibold opacity-85">
                <span>Syllabus Progress</span>
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="font-mono-data text-3xl font-extrabold mt-1">{selectedChild.overallProgress ?? 70}%</div>
              <span className="text-xs font-medium opacity-80">{selectedChild.focusArea}</span>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('marks')}
              className="clay-amber clay-card-interactive p-4 text-left"
            >
              <div className="flex items-center justify-between text-xs font-semibold opacity-85">
                <span>Evaluated Subjects</span>
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="font-mono-data text-3xl font-extrabold mt-1">{marks.length}</div>
              <span className="text-xs font-medium opacity-80">Tap to open full report</span>
            </button>
          </div>

          <div className="clay-card p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
              <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">
                Subject Marks · {selectedChild.name}
              </h3>
              <span className="text-xs text-[#475569] font-semibold">{selectedChild.className} - {selectedChild.section}</span>
            </div>

            <div className="space-y-2.5">
              {marks.map((m, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F4F6F9] border border-slate-200/70 text-xs sm:text-sm"
                >
                  <div>
                    <div className="font-bold text-[#0F172A]">{m.subject}</div>
                    <div className="text-[11px] text-[#475569]">Teacher: {m.teacher}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-data font-bold text-[#0F172A]">{m.midterm}/{m.maxMarks}</span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-[#064E3B] font-bold text-xs">
                      {m.grade}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="clay-sage p-4 text-xs flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>
              <strong>Family Privacy Guard:</strong> You are viewing authorized progress strictly for your linked children ({children.map((c) => c.name).join(' & ')}).
            </span>
          </div>
        </>
      )}
    </div>
  );
};
