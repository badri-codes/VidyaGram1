// VidyaGram - Personalized Student Dashboard
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  GraduationCap, 
  Calendar, 
  Video, 
  FileCheck, 
  Clock, 
  Award, 
  Flame, 
  TrendingUp, 
  BookOpen, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Play,
  KeyRound,
  ShieldCheck,
  Zap
} from 'lucide-react';

export const StudentDashboard = () => {
  const { 
    currentUser, 
    liveSessions, 
    attendanceStats, 
    attendanceThreshold, 
    studentMarks, 
    quizzes, 
    quizAttempts, 
    recordings, 
    materials, 
    badges, 
    notifications, 
    joinClass,
    setCurrentView,
    t 
  } = useApp();

  const [classCodeInput, setClassCodeInput] = useState('');
  const [enrollToast, setEnrollToast] = useState(null);

  const upcomingSessions = liveSessions.filter(s => s.status === 'live' || s.status === 'upcoming').slice(0, 2);
  const pendingQuizzes = quizzes.filter(q => !quizAttempts.some(a => a.quizId === q.id));

  const handleJoinClass = (e) => {
    e.preventDefault();
    if (!classCodeInput) return;
    const res = joinClass(classCodeInput);
    setEnrollToast(res);
    setClassCodeInput('');
    setTimeout(() => setEnrollToast(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Student Welcome Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 rounded-3xl p-6 md:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
                {currentUser.school}
              </span>
              <span className="bg-amber-800/40 px-2.5 py-0.5 rounded-full text-xs font-mono">
                {currentUser.className} - {currentUser.section} (Roll: {currentUser.rollNo})
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {t('welcome_back')}, {currentUser.name}! 🌟
            </h1>
            <p className="text-xs md:text-sm text-amber-100 max-w-xl">
              "Education is the most powerful weapon which you can use to change the world." Let's continue today's learning journey!
            </p>

            <div className="flex items-center gap-4 pt-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold">
                <Flame className="w-4 h-4 text-orange-200 fill-current" />
                <span>{currentUser.streakDays} Day Learning Streak</span>
              </div>
              <div className="flex items-center gap-1.5 font-bold">
                <Award className="w-4 h-4 text-yellow-200" />
                <span>Rank #2 in Class 9-B</span>
              </div>
            </div>
          </div>

          {/* Class Code Quick Enroller Box */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 md:w-80 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-white">
              <KeyRound className="w-4 h-4 text-amber-200" />
              <span>Join Class via Teacher Code</span>
            </div>
            <form onSubmit={handleJoinClass} className="flex gap-2">
              <input
                type="text"
                value={classCodeInput}
                onChange={(e) => setClassCodeInput(e.target.value)}
                placeholder="e.g. VG-9B-SCI"
                className="flex-1 px-3 py-2 bg-white/20 text-white placeholder-amber-200 rounded-xl border border-white/30 focus:outline-none focus:bg-white/30 text-xs uppercase font-mono"
              />
              <button
                type="submit"
                className="bg-white text-amber-800 hover:bg-amber-100 font-bold px-3 py-2 rounded-xl"
              >
                Join
              </button>
            </form>
            {enrollToast && (
              <div className={`p-2 rounded-lg text-[11px] font-medium ${
                enrollToast.success ? 'bg-emerald-500/80 text-white' : 'bg-red-500/80 text-white'
              }`}>
                {enrollToast.message}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Attendance KPI */}
        <div 
          onClick={() => setCurrentView('attendance')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-400 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Attendance Rate</span>
            <span className={`w-2.5 h-2.5 rounded-full ${attendanceStats.isLow ? 'bg-red-500' : 'bg-emerald-500'}`} />
          </div>
          <div className={`text-3xl font-extrabold ${attendanceStats.isLow ? 'text-red-600' : 'text-emerald-600'}`}>
            {attendanceStats.rate}%
          </div>
          <span className="text-[11px] text-slate-400">
            {attendanceStats.present} of {attendanceStats.total} days present
          </span>
        </div>

        {/* Academic Grade */}
        <div 
          onClick={() => setCurrentView('marks')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-400 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Overall Grade</span>
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-extrabold text-purple-700">A+</div>
          <span className="text-[11px] text-slate-400">84.5% Midterm Avg</span>
        </div>

        {/* Pending Quizzes */}
        <div 
          onClick={() => setCurrentView('quizzes')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-400 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Pending Tests</span>
            <FileCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-800">{pendingQuizzes.length}</div>
          <span className="text-[11px] text-amber-600 font-medium">Due this week</span>
        </div>

        {/* Badges Earned */}
        <div 
          onClick={() => setCurrentView('leaderboard')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-400 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Badges Earned</span>
            <Award className="w-4 h-4 text-yellow-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-800">{badges.length}</div>
          <span className="text-[11px] text-slate-400">{currentUser.totalPoints} Learning Points</span>
        </div>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Live Classes & Quizzes & Materials */}
        <div className="lg:col-span-8 space-y-6">
          {/* Upcoming Live Classes Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-slate-800">Live Classes & Online Sessions</h3>
              </div>
              <button 
                onClick={() => setCurrentView('live_classes')}
                className="text-xs text-amber-600 hover:underline font-semibold flex items-center gap-1"
              >
                <span>View Full Schedule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {upcomingSessions.map((session) => (
                <div 
                  key={session.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                        {session.subject}
                      </span>
                      {session.status === 'live' && (
                        <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full animate-pulse">
                          🔴 LIVE NOW
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-xs text-slate-800">{session.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Teacher: {session.teacherName} · Time: {session.time} ({session.date})
                    </p>
                  </div>

                  <button
                    onClick={() => setCurrentView('live_classes')}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-sm shrink-0"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{session.status === 'live' ? 'Join Live Now' : 'Enter Class'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Assessments */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-base text-slate-800">Pending Assessments & Quizzes</h3>
              </div>
              <button
                onClick={() => setCurrentView('quizzes')}
                className="text-xs text-amber-600 hover:underline font-semibold"
              >
                All Quizzes
              </button>
            </div>

            <div className="space-y-3">
              {quizzes.slice(0, 2).map((q) => {
                const attempt = quizAttempts.find(a => a.quizId === q.id);

                return (
                  <div key={q.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {q.subject}
                      </span>
                      <h4 className="font-bold text-xs text-slate-800 mt-1">{q.title}</h4>
                      <p className="text-[11px] text-slate-500">
                        {q.questions.length} questions · {q.totalMarks} marks · Due: {q.dueDate}
                      </p>
                    </div>

                    <button
                      onClick={() => setCurrentView('quizzes')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl"
                    >
                      {attempt ? 'Review' : 'Start'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Learning Materials */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-base text-slate-800">Curriculum Materials & Formula Sheets</h3>
              </div>
              <button
                onClick={() => setCurrentView('materials')}
                className="text-xs text-amber-600 hover:underline font-semibold"
              >
                Browse All
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {materials.slice(0, 2).map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 text-xs space-y-2">
                  <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-[10px]">
                    {m.type}
                  </span>
                  <h4 className="font-bold text-slate-800 line-clamp-1">{m.title}</h4>
                  <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                    <span>{m.subject}</span>
                    <span className="font-mono">{m.fileSize}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): AI Tutor, Notifications, Badges */}
        <div className="lg:col-span-4 space-y-6">
          {/* Ask VidyaMitra Callout Card */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-5 rounded-2xl text-white shadow-md space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🤖</span>
              <div>
                <h4 className="font-bold text-sm">VidyaMitra AI Companion</h4>
                <p className="text-[11px] text-indigo-200">Got stuck in science or math?</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ask in Kannada, Hindi, or English. VidyaMitra provides step-by-step Socratic explanations!
            </p>
            <button
              onClick={() => setCurrentView('student_ai')}
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2 rounded-xl transition-colors"
            >
              Ask VidyaMitra Now →
            </button>
          </div>

          {/* Quick Virtual Lab Teaser */}
          <div className="bg-gradient-to-br from-emerald-900 to-slate-900 p-5 rounded-2xl text-white shadow-md space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🧪</span>
              <div>
                <h4 className="font-bold text-sm">Interactive Virtual Labs</h4>
                <p className="text-[11px] text-emerald-200">6 curriculum experiments ready</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Test Ohm's Law, swing pendulums, count photosynthesis bubbles, and filter water!
            </p>
            <button
              onClick={() => setCurrentView('virtual_labs')}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-2 rounded-xl transition-colors"
            >
              Launch Virtual Lab →
            </button>
          </div>

          {/* In-app Notifications */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-800 border-b pb-2">Class Announcements & Notices</h4>
            <div className="space-y-2.5">
              {notifications.slice(0, 3).map((notif) => (
                <div key={notif.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <div className="font-bold text-slate-800">{notif.title}</div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{notif.body}</p>
                  <span className="text-[10px] text-slate-400 block pt-0.5">{notif.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
