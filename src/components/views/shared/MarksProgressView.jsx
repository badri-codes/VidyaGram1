// VidyaGram - Marks, Grades & Academic Progress (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import { GraduationCap, Edit3, Save, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const MarksProgressView = () => {
  const { studentMarks, setStudentMarks, activeRole, currentUser } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [draftMarks, setDraftMarks] = useState(null);
  const [savedToast, setSavedToast] = useState(false);

  const marksState = draftMarks ?? studentMarks;

  const calculateOverall = () => {
    if (!studentMarks.length) return { totalScore: 0, totalMax: 0, pct: 0 };
    let totalScore = 0;
    let totalMax = 0;
    studentMarks.forEach((m) => {
      totalScore += m.midterm;
      totalMax += m.maxMarks;
    });
    const pct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;
    return { totalScore, totalMax, pct };
  };
  const stats = calculateOverall();

  const handleScoreChange = (index, field, value) => {
    const val = Number(value);
    setDraftMarks((prev) =>
      (prev ?? studentMarks).map((m, idx) => {
        if (idx === index) {
          const updated = { ...m, [field]: val };
          const pct = (updated.midterm / updated.maxMarks) * 100;
          updated.grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : 'C';
          return updated;
        }
        return m;
      })
    );
  };

  const handleSaveMarks = () => {
    setStudentMarks(marksState);
    setDraftMarks(null);
    setIsEditing(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="p-3 rounded-2xl bg-[var(--vg-accent-soft)] text-[var(--vg-accent-ink)] shrink-0">
            <GraduationCap className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Marks & Progress</h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {currentUser.name} · {currentUser.className}
            </p>
          </div>
        </div>

        {activeRole === 'teacher' && (
          isEditing ? (
            <Button
              size="sm"
              leftIcon={Save}
              onClick={handleSaveMarks}
              className="!bg-none !bg-[#0F766E] hover:!bg-[#0D5F59] text-white"
            >
              Save Grades
            </Button>
          ) : (
            <Button
              size="sm"
              leftIcon={Edit3}
              onClick={() => {
                setDraftMarks(studentMarks);
                setIsEditing(true);
              }}
            >
              Edit Marks
            </Button>
          )
        )}
      </div>

      {savedToast && (
        <div className="clay-sage p-3 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Grades saved!
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="clay-lavender p-4">
          <span className="text-xs font-semibold opacity-85">Midterm Total</span>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">
            {stats.totalScore} / {stats.totalMax}
          </div>
          <span className="font-mono-data text-xs font-medium opacity-80">{stats.pct}% Aggregate</span>
        </div>
        <div className="clay-sage p-4">
          <span className="text-xs font-semibold opacity-85">Overall Grade</span>
          <div className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
            {stats.pct >= 85 ? 'A+' : stats.pct >= 75 ? 'A' : 'B+'}
          </div>
          <span className="text-xs font-medium opacity-80">Term 1 Standing</span>
        </div>
        <div className="clay-sky p-4">
          <span className="text-xs font-semibold opacity-85">Subjects</span>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">{studentMarks.length}</div>
          <span className="text-xs font-medium opacity-80">{currentUser.school}</span>
        </div>
      </div>

      <div className="clay-card p-5 space-y-4">
        <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Subject Mastery</h3>
        <div className="space-y-3">
          {(isEditing ? marksState : studentMarks).map((sub, idx) => {
            const pct = Math.round((sub.midterm / sub.maxMarks) * 100);
            return (
              <div key={idx} className="p-4 rounded-2xl bg-[#F4F6F9] border border-slate-200/70 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm text-[#0F172A]">{sub.subject}</span>
                    <span className="text-xs text-[#475569] ml-2">({sub.teacher})</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {isEditing ? (
                      <div className="flex items-center gap-2 text-xs">
                        <span>Midterm:</span>
                        <input
                          type="number"
                          value={sub.midterm}
                          onChange={(e) => handleScoreChange(idx, 'midterm', e.target.value)}
                          className="font-mono-data w-16 p-1.5 border rounded-xl text-center bg-white font-bold"
                        />
                      </div>
                    ) : (
                      <span className="font-mono-data text-xs font-bold text-[#475569]">
                        UT: {sub.ut1}/25 · Midterm: {sub.midterm}/{sub.maxMarks}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-[#064E3B]">
                      {sub.grade}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-white h-2.5 rounded-full overflow-hidden border border-slate-200">
                  <div className="h-full rounded-full bg-[#1D4ED8]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="clay-sage p-4 text-xs flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>
          <strong>Privacy Guard:</strong> Personal marks are visible only to {currentUser.name}, teachers, and linked parents.
        </span>
      </div>
    </div>
  );
};
