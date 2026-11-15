// VidyaGram - Marks, Grades & Academic Progress Engine
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  GraduationCap, 
  TrendingUp, 
  Award, 
  BarChart3, 
  Edit3, 
  Save, 
  ShieldCheck, 
  UserCheck, 
  BookOpen,
  PieChart
} from 'lucide-react';

export const MarksProgressView = () => {
  const { studentMarks, setStudentMarks, activeRole, currentUser, t } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [marksState, setMarksState] = useState(studentMarks);

  const calculateOverall = () => {
    let totalScore = 0;
    let totalMax = 0;
    studentMarks.forEach(m => {
      totalScore += m.midterm;
      totalMax += m.maxMarks;
    });
    const pct = Math.round((totalScore / totalMax) * 100);
    return { totalScore, totalMax, pct };
  };
  const stats = calculateOverall();

  const handleScoreChange = (index, field, value) => {
    const val = Number(value);
    setMarksState(prev => prev.map((m, idx) => {
      if (idx === index) {
        const updated = { ...m, [field]: val };
        // Recalculate grade
        const pct = (updated.midterm / updated.maxMarks) * 100;
        updated.grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : 'C';
        return updated;
      }
      return m;
    }));
  };

  const handleSaveMarks = () => {
    setStudentMarks(marksState);
    setIsEditing(false);
    alert('Student grades updated successfully and synced to parent & student dashboard!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-purple-100 text-purple-700 rounded-xl">
            <GraduationCap className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Marks & Academic Progress</h1>
            <p className="text-sm text-slate-500">Subject-wise evaluations, term grades, and progress trajectory</p>
          </div>
        </div>

        {activeRole === 'teacher' && (
          <div>
            {isEditing ? (
              <button
                onClick={handleSaveMarks}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-4 h-4" /> Save Updated Grades
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <Edit3 className="w-4 h-4" /> Edit Student Marks
              </button>
            )}
          </div>
        )}
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Midterm Aggregate</span>
          <div className="text-3xl font-extrabold text-purple-700 mt-1">
            {stats.totalScore} / {stats.totalMax}
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold">{stats.pct}% Total Performance</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Overall Academic Grade</span>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">
            {stats.pct >= 85 ? 'Grade A+' : stats.pct >= 75 ? 'Grade A' : 'Grade B+'}
          </div>
          <span className="text-[11px] text-slate-400">Distinction Class Standard</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Evaluated Subjects</span>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">
            {studentMarks.length}
          </div>
          <span className="text-[11px] text-slate-400">Class 9 State Curriculum</span>
        </div>
      </div>

      {/* Subject-wise Progress Bars & Charts */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="text-base font-bold text-slate-800">Subject-wise Mastery Analysis</h3>
          <span className="text-xs text-slate-500 font-medium">Term 1 Evaluated</span>
        </div>

        <div className="space-y-4">
          {(isEditing ? marksState : studentMarks).map((sub, idx) => {
            const pct = Math.round((sub.midterm / sub.maxMarks) * 100);

            return (
              <div key={idx} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm text-slate-800">{sub.subject}</span>
                    <span className="text-xs text-slate-400 ml-2">Teacher: {sub.teacher}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {isEditing ? (
                      <div className="flex items-center gap-2 text-xs">
                        <span>UT1 (25):</span>
                        <input
                          type="number"
                          value={sub.ut1}
                          onChange={(e) => handleScoreChange(idx, 'ut1', e.target.value)}
                          className="w-14 p-1 border rounded text-center"
                        />
                        <span>Midterm (80):</span>
                        <input
                          type="number"
                          value={sub.midterm}
                          onChange={(e) => handleScoreChange(idx, 'midterm', e.target.value)}
                          className="w-14 p-1 border rounded text-center font-bold"
                        />
                      </div>
                    ) : (
                      <div className="text-xs font-semibold text-slate-700">
                        <span>Unit Test: {sub.ut1}/25</span> · <span>Midterm: {sub.midterm}/{sub.maxMarks}</span>
                      </div>
                    )}

                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      sub.grade === 'A+' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {sub.grade}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      pct >= 85 ? 'bg-emerald-500' : pct >= 75 ? 'bg-purple-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          <strong>Data Privacy Protocol:</strong> Student grades are private and only viewable by Rahul Gowda, authorized teachers, linked parents, and school administration. Marks are never published on the public leaderboard.
        </span>
      </div>
    </div>
  );
};
