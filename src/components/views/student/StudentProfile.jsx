// VidyaGram - Profile & Settings View (Dynamic Multi-Account Aware)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import { ShieldCheck, CheckCircle2, Save, Lock, Sun, Moon } from 'lucide-react';

export const StudentProfile = () => {
  const {
    currentUser,
    language,
    setLanguage,
    updateCurrentUserEmail,
    lowDataMode,
    setLowDataMode,
    simulateOffline,
    setSimulateOffline,
    theme,
    toggleTheme,
    t,
  } = useApp();

  const [draftLang, setDraftLang] = useState(null);
  const [draftEmails, setDraftEmails] = useState({});
  const [savedToast, setSavedToast] = useState(false);

  const preferredLang = draftLang ?? language;
  const emailInput = draftEmails[currentUser.id] ?? (currentUser.email || '');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setLanguage(preferredLang);
    if (emailInput) updateCurrentUserEmail(emailInput);
    setDraftLang(null);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-blue-100 text-3xl flex items-center justify-center shrink-0">
            {currentUser.avatar}
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">{currentUser.name}</h1>
            <p className="text-xs sm:text-sm text-[#475569]">{currentUser.school}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1D4ED8] mt-1">
              <span>{currentUser.className} {currentUser.section ? `· Sec ${currentUser.section}` : ''}</span>
              {currentUser.rollNo && <span className="font-mono-data">· Roll {currentUser.rollNo}</span>}
            </div>
          </div>
        </div>

        <span className="clay-sage px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4" /> Offline Profile Saved
        </span>
      </div>

      {savedToast && (
        <div className="clay-sage p-3.5 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Preferences saved!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 clay-card p-5 space-y-4">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Language & Connectivity Settings</h3>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="font-semibold text-[#0F172A] block mb-1">App Language</label>
              <select
                value={preferredLang}
                onChange={(e) => setDraftLang(e.target.value)}
                className="w-full p-3 rounded-2xl border border-slate-300 bg-white text-[#0F172A]"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-[#0F172A] block mb-1">Contact Email</label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) =>
                  setDraftEmails((prev) => ({ ...prev, [currentUser.id]: e.target.value }))
                }
                className="w-full p-3 rounded-2xl border border-slate-300 bg-white text-[#0F172A]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className={`clay-pill px-4 py-2 text-xs font-semibold border flex items-center gap-1.5 ${
                  theme === 'dark'
                    ? 'bg-[#1D4ED8] text-white border-blue-400/40'
                    : 'bg-[#F4F6F9] text-[#0F172A] border-slate-200'
                }`}
              >
                {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-600" />}
                <span>{theme === 'dark' ? t('theme_dark', 'Dark Mode') : t('theme_light', 'Light Mode')}</span>
              </button>
              <button
                type="button"
                onClick={() => setLowDataMode(!lowDataMode)}
                className={`clay-pill px-4 py-2 text-xs font-semibold border ${
                  lowDataMode ? 'bg-amber-100 text-[#7C2D12] border-amber-200' : 'bg-[#F4F6F9] text-[#475569] border-slate-200'
                }`}
              >
                Low-Data Mode: {lowDataMode ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setSimulateOffline(!simulateOffline)}
                className={`clay-pill px-4 py-2 text-xs font-semibold border ${
                  simulateOffline ? 'bg-rose-100 text-rose-900 border-rose-200' : 'bg-[#F4F6F9] text-[#475569] border-slate-200'
                }`}
              >
                Simulate Offline: {simulateOffline ? 'ON' : 'OFF'}
              </button>
            </div>

            <Button type="submit" size="md" leftIcon={Save}>
              Save Settings
            </Button>
          </form>
        </div>

        <div className="lg:col-span-6 clay-card p-5 space-y-3 text-xs sm:text-sm text-[#475569]">
          <div className="flex items-center gap-2 font-display font-bold text-base text-[#0F172A]">
            <Lock className="w-4 h-4 text-[#1D4ED8]" />
            <span>Shared Smartphone Privacy & Safety</span>
          </div>
          <p className="font-reading leading-relaxed">
            Each family member's account stores its own lessons, quiz progress, completed virtual labs, attendance logs, and offline files locally in this browser. Private marks are never shared publicly.
          </p>
          <div className="p-3.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 text-xs space-y-1.5 text-[#0F172A] dark:text-slate-100">
            <div>
              <strong>Linked Guardian:</strong> Ramesh Sharma{' '}
              <a href="tel:+919845043210" className="text-[#1D4ED8] dark:text-blue-300 font-semibold hover:underline">
                (+91 98450 43210)
              </a>
            </div>
            <div><strong>School:</strong> {currentUser.school}</div>
            {currentUser.email && (
              <div>
                <strong>Email:</strong>{' '}
                <a href={`mailto:${currentUser.email}`} className="text-[#1D4ED8] dark:text-blue-300 font-semibold hover:underline break-all">
                  {currentUser.email}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
