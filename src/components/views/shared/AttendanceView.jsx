// VidyaGram - Attendance Register & Monitoring (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import { CalendarCheck, CheckCircle2, BellRing, ShieldAlert } from 'lucide-react';

export const AttendanceView = () => {
  const {
    activeRole,
    currentUser,
    attendanceRecords,
    markAttendanceRecord,
    attendanceStats,
    attendanceThreshold,
    setNotifications,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState('2026-11-28');
  const [smsSentToast, setSmsSentToast] = useState(false);

  const [classRoster, setClassRoster] = useState([
    { rollNo: '08A-01', name: 'Aarti Verma', status: 'present' },
    { rollNo: '08A-02', name: 'Deepak Patel', status: 'present' },
    { rollNo: '08A-12', name: 'Aarav Sharma', status: 'present' },
    { rollNo: '05B-07', name: 'Ananya Sharma', status: 'present' },
    { rollNo: '08A-15', name: 'Ravi Kumar', status: 'absent' },
  ]);

  const toggleStudentStatus = (rollNo) => {
    setClassRoster((prev) =>
      prev.map((s) => (s.rollNo === rollNo ? { ...s, status: s.status === 'present' ? 'absent' : 'present' } : s))
    );
  };

  const handleSaveRoster = () => {
    const matched = classRoster.find((s) => s.name === currentUser.name) || classRoster[2];
    markAttendanceRecord(selectedDate, matched?.status || 'present', `Recorded for ${selectedDate}`);
  };

  const handleSendManualParentAlert = () => {
    setNotifications((prev) => [
      {
        id: `alert-${Date.now()}`,
        title: 'Attendance SMS Sent to Parent',
        body: `SMS sent to guardian: "${currentUser.name}'s attendance is ${attendanceStats.rate}%."`,
        type: 'attendance_alert',
        read: false,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
    setSmsSentToast(true);
    setTimeout(() => setSmsSentToast(false), 3000);
  };

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="p-3 rounded-2xl bg-emerald-100 text-[#0F766E] shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Attendance</h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {currentUser.name} · Min required: <span className="font-mono-data font-bold">{attendanceThreshold}%</span>
            </p>
          </div>
        </div>

        {attendanceStats.isLow && (
          <div className="clay-coral px-3.5 py-2 text-xs font-bold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span className="font-mono-data">Below {attendanceThreshold}% ({attendanceStats.rate}%)</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="clay-sage p-4">
          <span className="text-xs font-semibold opacity-85">Rate</span>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">{attendanceStats.rate}%</div>
        </div>
        <div className="clay-sky p-4">
          <span className="text-xs font-semibold opacity-85">Present</span>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">{attendanceStats.present}</div>
        </div>
        <div className="clay-amber p-4">
          <span className="text-xs font-semibold opacity-85">Absent</span>
          <div className="font-mono-data text-2xl sm:text-3xl font-extrabold mt-1">{attendanceStats.absent}</div>
        </div>
      </div>

      {activeRole === 'teacher' && (
        <div className="clay-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Daily Attendance Register</h3>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="font-mono-data text-xs p-2 rounded-xl border border-slate-300 bg-white"
              />
              <Button
                size="sm"
                onClick={handleSaveRoster}
                className="!bg-none !bg-[#0F766E] hover:!bg-[#0D5F59] text-white"
              >
                Save Register
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {classRoster.map((s) => (
              <div key={s.rollNo} className="flex items-center justify-between p-3 rounded-2xl bg-[#F4F6F9] text-xs">
                <div>
                  <span className="font-mono-data text-[#475569] mr-2">{s.rollNo}</span>
                  <span className="font-bold text-[#0F172A]">{s.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleStudentStatus(s.rollNo)}
                  className={`px-3 py-1 rounded-full font-bold ${
                    s.status === 'present' ? 'bg-emerald-100 text-[#064E3B]' : 'bg-rose-100 text-rose-900'
                  }`}
                >
                  {s.status === 'present' ? 'Present ✓' : 'Absent ✗'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="clay-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 pb-3">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Day-wise Attendance Log</h3>
          <Button
            variant="pill"
            size="sm"
            leftIcon={BellRing}
            onClick={handleSendManualParentAlert}
            className="!bg-amber-100 !text-[#7C2D12]"
          >
            Send Parent SMS Summary
          </Button>
        </div>

        {smsSentToast && (
          <div className="clay-sage p-3 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>SMS summary logged in notifications!</span>
          </div>
        )}

        <div className="space-y-2 text-xs">
          {attendanceRecords.map((r, i) => (
            <div key={i} className="p-3.5 rounded-2xl bg-[#F4F6F9] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono-data font-bold text-[#0F172A]">{r.date}</span>
                <span className="text-[#475569] ml-2">{r.remarks || 'School day'}</span>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-bold shrink-0 ${
                  r.status === 'present' ? 'bg-emerald-100 text-[#064E3B]' : 'bg-rose-100 text-rose-900'
                }`}
              >
                {r.status === 'present' ? 'Present' : 'Absent'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
