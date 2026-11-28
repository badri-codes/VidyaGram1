// VidyaGram - Teacher Mode Dashboard (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import {
  Users,
  Video,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  HelpCircle,
  BellRing,
  Sparkles,
} from 'lucide-react';

export const TeacherDashboard = () => {
  const {
    currentUser,
    classes,
    liveSessions,
    doubts,
    setNotifications,
    attendanceStats,
    attendanceThreshold,
    setCurrentView,
  } = useApp();

  const [announcementText, setAnnouncementText] = useState('');
  const [announcementToast, setAnnouncementToast] = useState(false);

  const unresolvedDoubts = doubts.filter((d) => d.status === 'open');
  const activeLiveCount = liveSessions.filter((s) => s.status !== 'completed').length;

  const handleSendAnnouncement = (e) => {
    e.preventDefault();
    if (!announcementText.trim()) return;

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Notice from ${currentUser.name}`,
        body: announcementText,
        type: 'announcement',
        read: false,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
    setAnnouncementText('');
    setAnnouncementToast(true);
    setTimeout(() => setAnnouncementToast(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Teacher Hero Banner (Strictly #FFFFFF text) */}
      <div className="clay-hero-blue p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white">
              {currentUser.school}
            </span>
            <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-medium text-blue-50">
              {currentUser.designation || 'Teacher Mode'}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Namaste, {currentUser.name} 👩‍🏫
          </h1>
          <p className="text-xs sm:text-sm text-blue-50 max-w-xl">
            Manage Class 8-A and Class 5-B lessons, live sessions, daily attendance, and student doubts in one place.
          </p>
        </div>

        <Button
          variant="secondary"
          size="lg"
          leftIcon={Sparkles}
          onClick={() => setCurrentView('teacher_ai')}
          className="shrink-0 !text-[#1E3A8A]"
        >
          Open GuruSahayak AI
        </Button>
      </div>

      {/* Class Overview KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setCurrentView('attendance')}
          className="clay-sage clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-85">
            <span>Class Attendance</span>
            <CalendarCheck className="w-4 h-4" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">{attendanceStats.rate}%</div>
          <span className="font-mono-data text-[11px] font-medium opacity-80">Target: {attendanceThreshold}%+</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('doubts')}
          className="clay-amber clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-85">
            <span>Open Doubts</span>
            <HelpCircle className="w-4 h-4" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">{unresolvedDoubts.length}</div>
          <span className="text-[11px] font-medium opacity-80">Awaiting reply</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('live_classes')}
          className="clay-sky clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-85">
            <span>Live Schedule</span>
            <Video className="w-4 h-4" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">{activeLiveCount}</div>
          <span className="text-[11px] font-medium opacity-80">Upcoming classes</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('marks')}
          className="clay-lavender clay-card-interactive p-4 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold opacity-85">
            <span>Active Sections</span>
            <Users className="w-4 h-4" />
          </div>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">{classes.length}</div>
          <span className="font-mono-data text-[11px] font-medium opacity-80">112 total students</span>
        </button>
      </div>

      {/* Quick Actions & Notice Broadcaster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 clay-card p-5 space-y-4">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">Quick Teaching Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { title: 'Mark Attendance', desc: 'Daily class register', view: 'attendance', icon: CalendarCheck, tone: 'clay-sage' },
              { title: 'Schedule Live Class', desc: 'Add upcoming class', view: 'live_classes', icon: Video, tone: 'clay-sky' },
              { title: 'Upload Notes', desc: 'Share low-data PDFs', view: 'materials', icon: BookOpen, tone: 'clay-amber' },
              { title: 'Enter Grades', desc: 'Update student marks', view: 'marks', icon: GraduationCap, tone: 'clay-lavender' },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.title}
                  type="button"
                  onClick={() => setCurrentView(act.view)}
                  className={`${act.tone} clay-card-interactive p-4 text-left flex items-center gap-3`}
                >
                  <span className="p-2.5 rounded-2xl bg-white/85 shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="font-display font-bold text-sm">{act.title}</div>
                    <div className="text-xs opacity-80">{act.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 clay-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-[#1D4ED8]" />
            <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Broadcast Class Notice</h3>
          </div>

          {announcementToast && (
            <div className="clay-sage px-3.5 py-2.5 text-xs font-bold">
              Notice sent to students and parents!
            </div>
          )}

          <form onSubmit={handleSendAnnouncement} className="space-y-3 text-xs">
            <textarea
              rows={3}
              required
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              placeholder="e.g. Bring your Mathematics fractions notebook tomorrow."
              className="w-full p-3 rounded-2xl border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
            />
            <Button type="submit" fullWidth size="md">
              Send Notice
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
