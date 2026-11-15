// VidyaGram - Role-Based Sign-up, Login & Onboarding Modal
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  UserCheck, 
  KeyRound, 
  Globe, 
  School, 
  BookOpen, 
  CheckCircle, 
  ArrowRight,
  ShieldCheck,
  User,
  HeartHandshake,
  GraduationCap
} from 'lucide-react';

export const LoginOnboardingModal = ({ isOpen, onClose }) => {
  const { activeRole, setActiveRole, users, language, setLanguage, joinClass, t } = useApp();
  const [authMode, setAuthMode] = useState('demo'); // 'demo' | 'login' | 'signup'

  // Onboarding Form
  const [selectedRole, setSelectedRole] = useState(activeRole);
  const [fullName, setFullName] = useState('');
  const [schoolName, setSchoolName] = useState('Government High School, Kengeri');
  const [classCode, setClassCodeInput] = useState('');
  const [prefLang, setPrefLang] = useState(language);
  const [toastMsg, setToastMsg] = useState(null);

  if (!isOpen) return null;

  const handleQuickDemoSelect = (roleKey) => {
    setActiveRole(roleKey);
    onClose();
  };

  const handleOnboardSubmit = (e) => {
    e.preventDefault();
    if (selectedRole === 'student' && classCode) {
      const res = joinClass(classCode);
      if (!res.success) {
        setToastMsg(res.message);
        return;
      }
    }
    setLanguage(prefLang);
    setActiveRole(selectedRole);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl border border-slate-200 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center text-xl font-black">
              VG
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">VidyaGram Access Portal</h2>
              <p className="text-xs text-slate-500">Government School Digital Learning Platform · Team AROHA</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-sm font-bold">
            ✕
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 gap-4 text-xs font-semibold">
          <button
            onClick={() => setAuthMode('demo')}
            className={`pb-2.5 border-b-2 transition-colors ${
              authMode === 'demo' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-400'
            }`}
          >
            ⚡ Instant Role Switch (Demo Profiles)
          </button>
          <button
            onClick={() => setAuthMode('signup')}
            className={`pb-2.5 border-b-2 transition-colors ${
              authMode === 'signup' ? 'border-amber-600 text-amber-600' : 'border-transparent text-slate-400'
            }`}
          >
            📝 New User Onboarding Flow
          </button>
        </div>

        {/* Demo Fast Switcher */}
        {authMode === 'demo' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Select any role to experience VidyaGram from their dedicated dashboard:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { role: 'student', name: 'Rahul Gowda', desc: 'Class 9-B Student', icon: '🎒', badge: 'Student View' },
                { role: 'teacher', name: 'Smt. Savitha Sharma', desc: 'Senior Science Teacher', icon: '👩‍🏫', badge: 'Teacher View' },
                { role: 'parent', name: 'Sri Manjunath Gowda', desc: "Rahul's Father / Guardian", icon: '👨‍👦', badge: 'Parent View' },
                { role: 'admin', name: 'Dr. Rajeshwari K.', desc: 'School Headmistress & BEO', icon: '🏛️', badge: 'Admin View' }
              ].map((prof) => (
                <button
                  key={prof.role}
                  onClick={() => handleQuickDemoSelect(prof.role)}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    activeRole === prof.role
                      ? 'border-amber-500 bg-amber-50/70 shadow-sm ring-2 ring-amber-500/20'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-3xl">{prof.icon}</span>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-amber-700 block">{prof.badge}</span>
                    <h4 className="font-bold text-xs text-slate-800">{prof.name}</h4>
                    <p className="text-[11px] text-slate-500">{prof.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Full Onboarding Form */}
        {authMode === 'signup' && (
          <form onSubmit={handleOnboardSubmit} className="space-y-4 text-xs">
            {toastMsg && (
              <div className="p-2.5 rounded-xl bg-red-100 text-red-800 text-xs font-medium">
                {toastMsg}
              </div>
            )}

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Select Role</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['student', 'teacher', 'parent', 'admin'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRole(r)}
                    className={`py-2 px-3 rounded-xl border capitalize font-semibold ${
                      selectedRole === r ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Anand Gowda"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Preferred Language</label>
                <select
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value)}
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
                <label className="font-semibold text-slate-700 block mb-1">School Name</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            {selectedRole === 'student' && (
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Teacher Class Code (Optional)</label>
                <input
                  type="text"
                  value={classCode}
                  onChange={(e) => setClassCodeInput(e.target.value)}
                  placeholder="e.g. VG-9B-SCI"
                  className="w-full p-2.5 rounded-xl border border-slate-300 uppercase font-mono"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Class codes enroll you in study materials without exposing private student records.
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 rounded-xl shadow-sm"
            >
              Complete Onboarding & Enter VidyaGram
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
