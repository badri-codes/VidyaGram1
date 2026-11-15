// VidyaGram - School Administration Console
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Building2, 
  Users, 
  BookOpen, 
  CalendarCheck, 
  Award, 
  Settings, 
  ShieldCheck, 
  MessageSquareHeart, 
  Sliders, 
  Save, 
  CheckCircle, 
  FileText,
  School
} from 'lucide-react';

export const AdminDashboard = () => {
  const { 
    currentUser, 
    classes, 
    feedbacks, 
    scholarships, 
    materials, 
    attendanceThreshold, 
    setAttendanceThreshold,
    setCurrentView,
    t 
  } = useApp();

  const [thresholdInput, setThresholdInput] = useState(attendanceThreshold);
  const [savedSettingsToast, setSavedSettingsToast] = useState(false);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setAttendanceThreshold(Number(thresholdInput));
    setSavedSettingsToast(true);
    setTimeout(() => setSavedSettingsToast(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
              District South · Bengaluru Block
            </span>
            <span className="bg-indigo-500/40 px-2.5 py-0.5 rounded-full text-xs font-mono">
              Admin Console
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {currentUser.name} · {currentUser.designation}
          </h1>
          <p className="text-xs md:text-sm text-slate-300 max-w-xl">
            School governance, role permissions, statutory attendance triggers, scholarship listings, and community feedback desk.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700 text-xs">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Role-Based Access Control (RBAC) Enforced</span>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Total Enrolled Students</span>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">150</div>
          <span className="text-[11px] text-emerald-600 font-semibold">Across Classes 7–10</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Faculty Members</span>
          <div className="text-3xl font-extrabold text-indigo-700 mt-1">14</div>
          <span className="text-[11px] text-slate-400">Government Certified</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Active Class Sections</span>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{classes.length}</div>
          <span className="text-[11px] text-slate-400">Kannada & English Medium</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Verified Scholarships</span>
          <div className="text-3xl font-extrabold text-amber-600 mt-1">{scholarships.length}</div>
          <span className="text-[11px] text-slate-400">Central & State schemes</span>
        </div>
      </div>

      {/* Main Admin Section: System Settings & Feedback Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Platform Policies & Attendance Threshold */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center gap-2 border-b pb-3">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-base text-slate-800">School Policy & Threshold Configuration</h3>
          </div>

          {savedSettingsToast && (
            <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-3 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>Threshold settings updated school-wide!</span>
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Mandatory Low-Attendance Alert Threshold (%)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="50"
                  max="90"
                  value={thresholdInput}
                  onChange={(e) => setThresholdInput(e.target.value)}
                  className="w-24 p-2.5 rounded-xl border border-slate-300 font-bold text-center text-sm"
                />
                <span className="text-slate-500">
                  Parents receive automated SMS notice when attendance drops below this number.
                </span>
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Default Low-Data Mode for Rural Hubs</label>
              <select className="w-full p-2.5 rounded-xl border border-slate-300">
                <option value="auto">Auto-detect based on connection speed</option>
                <option value="enabled">Force low-data mode by default (2G/3G optimized)</option>
                <option value="disabled">Standard resolution default</option>
              </select>
            </div>

            <button
              type="submit"
              className="bg-indigo-700 hover:bg-indigo-800 text-white font-semibold px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Save className="w-4 h-4" /> Save Policy Settings
            </button>
          </form>

          {/* Role Access Matrix */}
          <div className="pt-4 border-t space-y-2">
            <h4 className="font-bold text-xs text-slate-800">Role-Based Access Control (RBAC) Matrix:</h4>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
              <div className="p-2 bg-slate-50 rounded-lg border">
                <strong>Student:</strong> Dashboard, Live Zoom, Labs, Doubts, Downloads. Private grades only.
              </div>
              <div className="p-2 bg-slate-50 rounded-lg border">
                <strong>Teacher:</strong> Class roster, gradebook, attendance register, AI lesson planning.
              </div>
              <div className="p-2 bg-slate-50 rounded-lg border">
                <strong>Parent:</strong> Linked child view only, attendance alerts, teacher meeting requests.
              </div>
              <div className="p-2 bg-slate-50 rounded-lg border">
                <strong>Admin:</strong> School directory, policy threshold, scholarship listings, feedback triage.
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Feedback Triage & Actions */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="w-5 h-5 text-rose-600" />
              <h3 className="font-bold text-base text-slate-800">Community Grievance & Feedback Desk</h3>
            </div>
            <button
              onClick={() => setCurrentView('feedback')}
              className="text-xs text-indigo-600 hover:underline font-semibold"
            >
              Triage All ({feedbacks.length})
            </button>
          </div>

          <div className="space-y-3">
            {feedbacks.slice(0, 3).map((fb) => (
              <div key={fb.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-800">{fb.author}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                    fb.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {fb.status}
                  </span>
                </div>
                <p className="text-slate-600 italic">"{fb.message}"</p>
                <div className="text-[10px] text-slate-400 pt-0.5">Category: {fb.category} · Received: {fb.submittedAt}</div>
              </div>
            ))}
          </div>

          {/* Quick Shortcuts */}
          <div className="pt-2 flex gap-2">
            <button
              onClick={() => setCurrentView('scholarships')}
              className="flex-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-semibold text-xs py-2 rounded-xl text-center"
            >
              Manage Scholarships →
            </button>
            <button
              onClick={() => setCurrentView('materials')}
              className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 font-semibold text-xs py-2 rounded-xl text-center"
            >
              Review Learning Materials →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
