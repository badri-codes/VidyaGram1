// VidyaGram - School Administration Console (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import {
  ShieldCheck,
  MessageSquareHeart,
  Sliders,
  Save,
  CheckCircle,
} from 'lucide-react';

export const AdminDashboard = () => {
  const {
    currentUser,
    classes,
    feedbacks,
    scholarships,
    attendanceThreshold,
    setAttendanceThreshold,
    setCurrentView,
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
      {/* Admin Header — Strictly #FFFFFF text */}
      <div className="clay-hero-blue p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white">
              District South · Bengaluru Block
            </span>
            <span className="bg-white/15 px-2.5 py-0.5 rounded-full text-xs font-mono-data text-white">
              Admin Console
            </span>
          </div>

          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            {currentUser.name} · {currentUser.designation}
          </h1>
          <p className="text-xs md:text-sm text-blue-50 max-w-xl">
            School governance, role permissions, statutory attendance triggers, scholarship listings, and community feedback desk.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white/15 px-4 py-2.5 rounded-2xl border border-white/25 text-xs text-white shrink-0">
          <ShieldCheck className="w-5 h-5 text-emerald-200" />
          <span>RBAC Enforced</span>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="clay-card p-5">
          <span className="text-xs text-[#475569] font-medium">Total Enrolled Students</span>
          <div className="font-mono-data text-3xl font-extrabold text-[#0F172A] mt-1">150</div>
          <span className="text-[11px] text-[#0F766E] font-semibold">Across Classes 5–10</span>
        </div>

        <div className="clay-card p-5">
          <span className="text-xs text-[#475569] font-medium">Faculty Members</span>
          <div className="font-mono-data text-3xl font-extrabold text-[#1D4ED8] mt-1">14</div>
          <span className="text-[11px] text-[#475569]">Government Certified</span>
        </div>

        <div className="clay-card p-5">
          <span className="text-xs text-[#475569] font-medium">Active Class Sections</span>
          <div className="font-mono-data text-3xl font-extrabold text-[#0F172A] mt-1">{classes.length}</div>
          <span className="text-[11px] text-[#475569]">Kannada & English Medium</span>
        </div>

        <div className="clay-card p-5">
          <span className="text-xs text-[#475569] font-medium">Verified Scholarships</span>
          <div className="font-mono-data text-3xl font-extrabold text-[#C2410C] mt-1">{scholarships.length}</div>
          <span className="text-[11px] text-[#475569]">Central & State schemes</span>
        </div>
      </div>

      {/* System Settings & Feedback Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 clay-card p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-200/70 pb-3">
            <Sliders className="w-5 h-5 text-[#1D4ED8]" />
            <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">School Policy & Thresholds</h3>
          </div>

          {savedSettingsToast && (
            <div className="clay-sage p-3 text-xs flex items-center gap-2 font-semibold">
              <CheckCircle className="w-4 h-4" />
              <span>Threshold settings updated school-wide!</span>
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-[#0F172A] block mb-1">
                Mandatory Low-Attendance Alert Threshold (%)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="50"
                  max="90"
                  value={thresholdInput}
                  onChange={(e) => setThresholdInput(e.target.value)}
                  className="font-mono-data w-24 p-2.5 rounded-xl border border-slate-300 font-bold text-center text-sm bg-white"
                />
                <span className="text-[#475569]">
                  Parents receive automated SMS notice when attendance drops below this number.
                </span>
              </div>
            </div>

            <Button type="submit" size="md" leftIcon={Save}>
              Save Policy Settings
            </Button>
          </form>
        </div>

        <div className="lg:col-span-6 clay-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="w-5 h-5 text-rose-600" />
              <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Community Feedback Desk</h3>
            </div>
            <button
              type="button"
              onClick={() => setCurrentView('feedback')}
              className="text-xs text-[#1D4ED8] hover:underline font-semibold"
            >
              Triage All ({feedbacks.length})
            </button>
          </div>

          <div className="space-y-3">
            {feedbacks.slice(0, 3).map((fb) => (
              <div key={fb.id} className="p-3.5 rounded-2xl border border-slate-200/80 bg-[#F4F6F9] text-xs space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span className="text-[#0F172A]">{fb.author}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                    fb.status === 'Resolved' ? 'bg-emerald-100 text-[#064E3B]' : 'bg-amber-100 text-[#7C2D12]'
                  }`}>
                    {fb.status}
                  </span>
                </div>
                <p className="font-reading text-[#475569] italic">"{fb.message}"</p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex gap-2">
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setCurrentView('scholarships')}>
              Manage Scholarships →
            </Button>
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setCurrentView('materials')}>
              Review Materials →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
