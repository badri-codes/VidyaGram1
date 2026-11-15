// VidyaGram - Parent & Guardian Portal
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  HeartHandshake, 
  CalendarCheck, 
  GraduationCap, 
  Video, 
  BellRing, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle, 
  Phone, 
  ArrowRight,
  Clock
} from 'lucide-react';

export const ParentDashboard = () => {
  const { 
    currentUser, 
    users, 
    attendanceStats, 
    attendanceThreshold, 
    attendanceRecords, 
    studentMarks, 
    liveSessions, 
    notifications, 
    setCurrentView,
    t 
  } = useApp();

  const [meetingRequested, setMeetingRequested] = useState(false);
  const student = users.student;

  const handleRequestMeeting = () => {
    setMeetingRequested(true);
    setTimeout(() => setMeetingRequested(false), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Parent Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
              Verified Guardian Account
            </span>
            <span className="bg-emerald-600/50 px-2.5 py-0.5 rounded-full text-xs font-mono">
              SATS Linked
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Namaskara, {currentUser.name}! 👨‍👦
          </h1>
          <p className="text-xs md:text-sm text-emerald-100 max-w-xl">
            Linked to student: <strong>{student.name}</strong> ({student.className}-{student.section}, Roll: {student.rollNo}) at {student.school}.
          </p>
        </div>

        <button
          onClick={handleRequestMeeting}
          className="bg-white text-emerald-950 font-bold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg transition-transform hover:scale-105 shrink-0"
        >
          <Phone className="w-4 h-4 text-emerald-700" />
          <span>Request Meeting with Smt. Savitha Sharma</span>
        </button>
      </div>

      {meetingRequested && (
        <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-4 rounded-2xl text-xs flex items-center gap-2.5">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            Meeting request scheduled for Smt. Savitha Sharma (Senior Science Teacher). You will receive an SMS confirmation with the school visitor pass timing.
          </span>
        </div>
      )}

      {/* Low Attendance Warning if below threshold */}
      {attendanceStats.isLow && (
        <div className="bg-red-50 border border-red-300 p-5 rounded-2xl flex items-start gap-3.5 text-xs text-red-900">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm text-red-950">Statutory Attendance Notice: Action Required</h4>
            <p className="mt-1 leading-relaxed">
              Rahul's attendance has dropped to <strong>{attendanceStats.rate}%</strong>, which is below the mandatory <strong>{attendanceThreshold}%</strong> requirement set by the Karnataka Education Department. An SMS notice has been sent to your registered phone number.
            </p>
          </div>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Child Attendance</span>
            <CalendarCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className={`text-3xl font-extrabold ${attendanceStats.isLow ? 'text-red-600' : 'text-emerald-600'}`}>
            {attendanceStats.rate}%
          </div>
          <span className="text-[11px] text-slate-400">
            {attendanceStats.present} of {attendanceStats.total} school days attended
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Midterm Academic Standing</span>
            <GraduationCap className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-extrabold text-purple-700">84.5%</div>
          <span className="text-[11px] text-slate-400">Grade A+ (Class 9 Distinction)</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
            <span>Upcoming Online Classes</span>
            <Video className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-800">2</div>
          <span className="text-[11px] text-slate-400">Zoom sessions scheduled this week</span>
        </div>
      </div>

      {/* 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Child Subject-wise Grades */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-800">Academic Progress · Rahul Gowda</h3>
              <p className="text-xs text-slate-500">Term 1 Official Marks Sheet</p>
            </div>
            <button
              onClick={() => setCurrentView('marks')}
              className="text-xs text-emerald-700 hover:underline font-semibold"
            >
              View Full Report Card
            </button>
          </div>

          <div className="space-y-3">
            {studentMarks.map((sub, i) => (
              <div key={i} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 text-xs">
                <div>
                  <div className="font-bold text-slate-800">{sub.subject}</div>
                  <span className="text-[11px] text-slate-400">Teacher: {sub.teacher}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-700">Midterm: {sub.midterm}/{sub.maxMarks}</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                    sub.grade === 'A+' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                  }`}>
                    {sub.grade}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Teacher Notices & Attendance Alerts */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 border-b pb-2">
              <BellRing className="w-4 h-4 text-amber-600" />
              <h3 className="font-bold text-sm text-slate-800">Teacher Notices for Parents</h3>
            </div>

            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <div className="font-bold text-slate-800">{n.title}</div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">{n.body}</p>
                  <span className="text-[10px] text-slate-400 block pt-0.5">{n.timestamp}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Privacy Guarantee */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Guardian Access Control:</strong> You have authorized view permissions restricted strictly to Rahul Gowda. No other student's grades or confidential records are accessible.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
