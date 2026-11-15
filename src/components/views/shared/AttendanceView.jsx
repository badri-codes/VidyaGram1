// VidyaGram - Attendance Register & Parent Notification Engine
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  CalendarCheck, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Send, 
  UserCheck, 
  BellRing, 
  FileSpreadsheet, 
  Calendar,
  ShieldAlert
} from 'lucide-react';

export const AttendanceView = () => {
  const { 
    activeRole, 
    currentUser, 
    attendanceRecords, 
    markAttendanceRecord, 
    attendanceStats, 
    attendanceThreshold, 
    setAttendanceThreshold,
    notifications,
    setNotifications,
    t 
  } = useApp();

  const [selectedDate, setSelectedDate] = useState('2026-11-15');
  const [selectedStatus, setSelectedStatus] = useState('present');
  const [remarks, setRemarks] = useState('');
  const [smsSentToast, setSmsSentToast] = useState(false);

  // Mock Class 9-B Roster for Teacher Attendance Register
  const [classRoster, setClassRoster] = useState([
    { rollNo: '09B-01', name: 'Aarav Patel', status: 'present' },
    { rollNo: '09B-02', name: 'Ananya Rao', status: 'present' },
    { rollNo: '09B-03', name: 'Basavaraj K.', status: 'present' },
    { rollNo: '09B-04', name: 'Bhavya H.', status: 'absent' },
    { rollNo: '09B-18', name: 'Rahul Gowda (Logged Student)', status: 'present' },
    { rollNo: '09B-19', name: 'Ravi Kumar', status: 'present' },
    { rollNo: '09B-20', name: 'Sneha M.', status: 'present' },
    { rollNo: '09B-21', name: 'Tanveer Ahmed', status: 'absent' }
  ]);

  const toggleStudentStatus = (rollNo) => {
    setClassRoster(prev => prev.map(s => {
      if (s.rollNo === rollNo) {
        return { ...s, status: s.status === 'present' ? 'absent' : 'present' };
      }
      return s;
    }));
  };

  const markAllPresent = () => {
    setClassRoster(prev => prev.map(s => ({ ...s, status: 'present' })));
  };

  const handleSaveRoster = () => {
    // Record current student's status
    const studentStatus = classRoster.find(s => s.rollNo === '09B-18')?.status || 'present';
    markAttendanceRecord(selectedDate, studentStatus, `Recorded by teacher for ${selectedDate}`);
    alert(`Attendance for Class 9-B saved successfully for ${selectedDate}!`);
  };

  const handleSendManualParentAlert = () => {
    const alertNotif = {
      id: `alert-${Date.now()}`,
      title: `⚠️ Attendance Notice Sent to Parent`,
      body: `SMS dispatched to Sri Manjunath Gowda (+91 98450 XXXXX): "VidyaGram Alert: Rahul Gowda's attendance is ${attendanceStats.rate}%. Please ensure regular school attendance."`,
      type: 'attendance_alert',
      read: false,
      timestamp: 'Just now'
    };
    setNotifications(prev => [alertNotif, ...prev]);
    setSmsSentToast(true);
    setTimeout(() => setSmsSentToast(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
            <CalendarCheck className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Attendance Register & Monitoring</h1>
            <p className="text-sm text-slate-500">Real-time attendance logs, statutory thresholds, and parent alert automations</p>
          </div>
        </div>

        {/* Low attendance badge */}
        {attendanceStats.isLow && (
          <div className="flex items-center gap-2 bg-red-100 text-red-800 text-xs px-3.5 py-2 rounded-xl font-bold border border-red-200 animate-pulse">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            <span>Attendance below threshold ({attendanceStats.rate}% &lt; {attendanceThreshold}%)</span>
          </div>
        )}
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Attendance Rate</span>
          <div className={`text-3xl font-extrabold mt-1 ${attendanceStats.isLow ? 'text-red-600' : 'text-emerald-600'}`}>
            {attendanceStats.rate}%
          </div>
          <span className="text-[11px] text-slate-400">Min. required: {attendanceThreshold}%</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Days Present</span>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{attendanceStats.present}</div>
          <span className="text-[11px] text-emerald-600 font-medium">Regular attendance</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Days Absent</span>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{attendanceStats.absent}</div>
          <span className="text-[11px] text-slate-400">Recorded leave/absent</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Total Working Days</span>
          <div className="text-3xl font-extrabold text-indigo-700 mt-1">{attendanceStats.total}</div>
          <span className="text-[11px] text-slate-400">Academic Term 1</span>
        </div>
      </div>

      {/* TEACHER ATTENDANCE REGISTER */}
      {activeRole === 'teacher' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
            <div>
              <span className="text-xs font-semibold text-emerald-600 uppercase">Class 9-B · Science Period</span>
              <h3 className="text-lg font-bold text-slate-800">Daily Attendance Marking</h3>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-xs p-2 rounded-xl border border-slate-300"
              />
              <button
                onClick={markAllPresent}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl"
              >
                Mark All Present
              </button>
              <button
                onClick={handleSaveRoster}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm"
              >
                Save Attendance
              </button>
            </div>
          </div>

          {/* Student Roster Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                <tr>
                  <th className="py-2.5 px-4">Roll No</th>
                  <th className="py-2.5 px-4">Student Name</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {classRoster.map((s) => (
                  <tr key={s.rollNo} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono font-medium text-slate-500">{s.rollNo}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{s.name}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        s.status === 'present' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {s.status === 'present' ? 'Present ✓' : 'Absent ✗'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <button
                        onClick={() => toggleStudentStatus(s.rollNo)}
                        className="text-xs text-indigo-600 hover:underline"
                      >
                        Toggle Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STUDENT & PARENT ATTENDANCE LOG */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              {activeRole === 'parent' ? "Linked Child's Attendance Calendar (Rahul Gowda)" : "My Personal Attendance Record"}
            </h3>
            <p className="text-xs text-slate-500">Complete day-wise log verified by class mentor Smt. Savitha Sharma</p>
          </div>

          {/* Trigger Parent Alert Button (for testing / demo) */}
          <button
            onClick={handleSendManualParentAlert}
            className="text-xs bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1.5"
          >
            <BellRing className="w-3.5 h-3.5 text-amber-600" />
            <span>Simulate Parent SMS Notice</span>
          </button>
        </div>

        {smsSentToast && (
          <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-3 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>SMS & In-App Notification successfully dispatched to parent!</span>
          </div>
        )}

        {/* Attendance Days List */}
        <div className="divide-y divide-slate-100 text-xs">
          {attendanceRecords.map((r, i) => (
            <div key={i} className="py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full ${r.status === 'present' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                <span className="font-semibold text-slate-800">{r.date}</span>
                <span className="text-slate-400">({r.remarks || 'Standard attendance'})</span>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                r.status === 'present' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}>
                {r.status === 'present' ? 'Present' : 'Absent'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
