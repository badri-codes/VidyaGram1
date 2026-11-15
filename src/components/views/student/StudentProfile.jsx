// VidyaGram - Student Profile & Academic Transcript
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  User, 
  School, 
  BookOpen, 
  Calendar, 
  Award, 
  ShieldCheck, 
  Mail, 
  Phone, 
  CheckCircle, 
  Save, 
  Lock,
  Globe
} from 'lucide-react';

export const StudentProfile = () => {
  const { currentUser, language, setLanguage, attendanceStats, badges, studentMarks, t } = useApp();
  const [preferredLang, setPreferredLang] = useState(currentUser.preferredLang || 'en');
  const [emailInput, setEmailInput] = useState(currentUser.email);
  const [savedToast, setSavedToast] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setLanguage(preferredLang);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 text-white font-extrabold text-2xl flex items-center justify-center shadow-md">
            {currentUser.avatar || 'RG'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-800">{currentUser.name}</h1>
              <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
                Student Account
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{currentUser.school}</p>
            <div className="flex items-center gap-3 text-xs text-slate-600 mt-2">
              <span>{currentUser.className} - {currentUser.section}</span>
              <span>•</span>
              <span className="font-mono">Roll: {currentUser.rollNo}</span>
              <span>•</span>
              <span className="font-mono text-amber-700 font-bold">Code: {currentUser.classCode}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-4 py-2 rounded-xl border border-emerald-200 text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Verified State SATS Student Profile</span>
        </div>
      </div>

      {savedToast && (
        <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-3 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>Profile preferences updated successfully!</span>
        </div>
      )}

      {/* Profile Details & Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Editable Preferences */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800 border-b pb-3">Account & Regional Preferences</h3>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Preferred Platform Language</label>
              <select
                value={preferredLang}
                onChange={(e) => setPreferredLang(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Student Communication Email</label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Medium of Instruction</label>
              <input
                type="text"
                disabled
                value={currentUser.medium}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-600"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-4 h-4" /> Save Profile Preferences
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Academic Transcript & Badges */}
        <div className="lg:col-span-6 space-y-6">
          {/* Linked Parent Guardian info */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h4 className="font-bold text-sm text-slate-800 border-b pb-2">Linked Parent / Guardian</h4>
            <div className="text-xs space-y-1.5 text-slate-600">
              <div><strong>Guardian Name:</strong> Sri Manjunath Gowda (Father)</div>
              <div><strong>Phone (SMS Alerts):</strong> +91 98450 XXXXX (Active)</div>
              <div><strong>Verification Status:</strong> Government School Verification PIN Approved ✓</div>
            </div>
          </div>

          {/* Privacy & Consent Notice */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <Lock className="w-4 h-4 text-amber-600" />
              <span>Student Data Privacy & Guardian Consent</span>
            </div>
            <p className="leading-relaxed">
              In accordance with national child data safety regulations, personal student details, individual exam marks, and family contacts are encrypted and never disclosed to peer students or external commercial third parties.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
