// VidyaGram - Teacher Management Hub
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Users, 
  Video, 
  BookOpen, 
  CalendarCheck, 
  FileCheck, 
  GraduationCap, 
  HelpCircle, 
  BellRing, 
  Sparkles, 
  Plus, 
  ArrowRight,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

export const TeacherDashboard = () => {
  const { 
    currentUser, 
    classes, 
    liveSessions, 
    doubts, 
    quizzes, 
    notifications, 
    setNotifications,
    attendanceStats,
    attendanceThreshold,
    setCurrentView,
    t 
  } = useApp();

  const [announcementText, setAnnouncementText] = useState('');
  const [announcementToast, setAnnouncementToast] = useState(false);

  const unresolvedDoubts = doubts.filter(d => d.status === 'open');

  const handleSendAnnouncement = (e) => {
    e.preventDefault();
    if (!announcementText.trim()) return;

    const notif = {
      id: `notif-${Date.now()}`,
      title: `Notice from ${currentUser.name}`,
      body: announcementText,
      type: 'announcement',
      read: false,
      timestamp: 'Just now'
    };
    setNotifications(prev => [notif, ...prev]);
    setAnnouncementText('');
    setAnnouncementToast(true);
    setTimeout(() => setAnnouncementToast(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Teacher Welcome Header */}
      <div className="bg-gradient-to-r from-indigo-800 via-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
              {currentUser.school}
            </span>
            <span className="bg-indigo-600/50 px-2.5 py-0.5 rounded-full text-xs font-mono">
              {currentUser.designation}
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Namaskara, {currentUser.name}! 📚
          </h1>
          <p className="text-xs md:text-sm text-indigo-200 max-w-xl">
            Mentor for Class 9-B and Class 10-A. Manage curriculum resources, live Zoom classes, attendance registers, and student doubts from one unified console.
          </p>
        </div>

        {/* Quick Launch GuruSahayak AI */}
        <button
          onClick={() => setCurrentView('teacher_ai')}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg transition-transform hover:scale-105 shrink-0"
        >
          <Sparkles className="w-4 h-4 text-slate-950 fill-current" />
          <span>Launch GuruSahayak AI Assistant</span>
        </button>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div 
          onClick={() => setCurrentView('attendance')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-400 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Class 9-B Attendance</span>
            <CalendarCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-600">{attendanceStats.rate}%</div>
          <span className="text-[11px] text-slate-400">Above {attendanceThreshold}% threshold</span>
        </div>

        <div 
          onClick={() => setCurrentView('doubts')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-400 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Student Doubts</span>
            <HelpCircle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-amber-600">{unresolvedDoubts.length}</div>
          <span className="text-[11px] text-amber-600 font-medium">Awaiting teacher explanation</span>
        </div>

        <div 
          onClick={() => setCurrentView('live_classes')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-400 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Scheduled Live</span>
            <Video className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-800">2</div>
          <span className="text-[11px] text-slate-400">Zoom classes this week</span>
        </div>

        <div 
          onClick={() => setCurrentView('marks')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-400 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Active Classes</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-800">{classes.length}</div>
          <span className="text-[11px] text-slate-400">150 total enrolled students</span>
        </div>
      </div>

      {/* Main Grid: Management Shortcuts & Announcement Broadcaster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Quick Workflow Actions */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-800 border-b pb-3">Teaching Workflow Shortcuts</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'Mark Daily Attendance', desc: 'Record period-wise presence', view: 'attendance', icon: CalendarCheck, color: 'text-emerald-600 bg-emerald-50' },
                { title: 'Schedule Zoom Class', desc: 'Create meeting with study notes', view: 'live_classes', icon: Video, color: 'text-blue-600 bg-blue-50' },
                { title: 'Upload Study Material', desc: 'Publish notes & textbooks', view: 'materials', icon: BookOpen, color: 'text-amber-600 bg-amber-50' },
                { title: 'Grade Student Assessments', desc: 'Enter unit test & midterm marks', view: 'marks', icon: GraduationCap, color: 'text-purple-600 bg-purple-50' },
                { title: 'Answer Student Doubts', desc: 'Solve questions from Class 9-B', view: 'doubts', icon: HelpCircle, color: 'text-rose-600 bg-rose-50' },
                { title: 'Virtual Lab Activities', desc: 'Curriculum science experiments', view: 'virtual_labs', icon: TrendingUp, color: 'text-teal-600 bg-teal-50' }
              ].map((act, i) => {
                const Icon = act.icon;
                return (
                  <button
                    key={i}
                    onClick={() => setCurrentView(act.view)}
                    className="p-4 rounded-xl border border-slate-200 hover:border-indigo-400 text-left transition-all hover:bg-slate-50 flex items-start gap-3"
                  >
                    <span className={`p-2.5 rounded-xl ${act.color}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800">{act.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{act.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Managed Classes Table with Class Codes */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-slate-800">Your Assigned Classes & Codes</h3>
              <span className="text-xs text-slate-500">{classes.length} Sections</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                  <tr>
                    <th className="py-2.5 px-4">Class</th>
                    <th className="py-2.5 px-4">Class Code</th>
                    <th className="py-2.5 px-4">Students</th>
                    <th className="py-2.5 px-4">Medium</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {classes.map((cls) => (
                    <tr key={cls.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-slate-800">{cls.name} - {cls.section}</td>
                      <td className="py-3 px-4 font-mono font-bold text-amber-700 bg-amber-50/50 rounded">{cls.code}</td>
                      <td className="py-3 px-4 text-slate-600">{cls.totalStudents} enrolled</td>
                      <td className="py-3 px-4 text-slate-500">{cls.medium}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Broadcast Announcement to Students & Parents */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 border-b pb-3">
              <BellRing className="w-5 h-5 text-amber-600" />
              <div>
                <h3 className="font-bold text-base text-slate-800">Broadcast Class Notice</h3>
                <p className="text-xs text-slate-500">Pushed to all Class 9-B students & linked parents</p>
              </div>
            </div>

            {announcementToast && (
              <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-3 rounded-xl text-xs">
                Notice broadcast successfully! Displayed in student & parent dashboards.
              </div>
            )}

            <form onSubmit={handleSendAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Notice Message</label>
                <textarea
                  rows="4"
                  required
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="e.g. Science practical exam will be conducted on Thursday. Bring your observation records."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-1.5"
              >
                <span>Broadcast to Students & Parents</span>
              </button>
            </form>
          </div>

          {/* Pending Doubts Preview */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="font-bold text-sm text-slate-800">Recent Student Doubts</h4>
              <button onClick={() => setCurrentView('doubts')} className="text-xs text-indigo-600 hover:underline">
                View All
              </button>
            </div>

            <div className="space-y-2.5">
              {doubts.slice(0, 2).map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-bold text-indigo-700">{d.subject} · {d.topic}</span>
                    <span className="text-slate-400">{d.studentName}</span>
                  </div>
                  <p className="text-slate-700 line-clamp-2">{d.question}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
