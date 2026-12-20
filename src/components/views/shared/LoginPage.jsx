// VidyaGram - Minimalist iOS Sign-In Page (Clean Profile List, High-Contrast Badges, 4-Digit PIN)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { AVATAR_CHOICES } from '../../../data/demoAccounts';
import { Button } from '../../ui/Button';
import { Footer } from '../../layout/Footer';
import {
  GraduationCap,
  Lock,
  Delete,
  ArrowLeft,
  Sparkles,
  School,
  UserPlus,
  Globe,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
} from 'lucide-react';

const CLASS_OPTIONS = ['Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];
const PIN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'del'];

const ROLE_TAG_CLASSES = {
  admin: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-200',
  teacher: 'bg-purple-100 text-purple-900 dark:bg-purple-500/20 dark:text-purple-200',
  parent: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200',
  student: 'bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-200',
};

export const LoginPage = () => {
  const {
    accounts,
    language,
    setLanguage,
    verifyProfilePin,
    loginWithSchoolId,
    loginInstantDemo,
    addAccount,
    lowDataMode,
    schoolSettings,
    showToast,
  } = useApp();

  const [tab, setTab] = useState('quick'); // 'quick' | 'school'
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [pinDigits, setPinDigits] = useState('');
  const [pinError, setPinError] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick Add Student flow
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState('Class 8');
  const [newAvatar, setNewAvatar] = useState('👦🏽');
  const [newPin, setNewPin] = useState('1234');

  // School ID Login form
  const [schoolCode, setSchoolCode] = useState('GHS-RAMPUR-01');
  const [rollOrPhone, setRollOrPhone] = useState('');
  const [schoolError, setSchoolError] = useState('');

  const langLabels = {
    en: {
      title: 'Who is learning today?',
      subtitle: 'Shared family phone ready · Offline progress saved locally',
      quickTab: 'Quick Profile',
      schoolTab: 'School ID Login',
      enterPin: 'Enter 4-Digit PIN',
      demoHint: 'Demo PIN: 1234 for all profiles',
      addStudent: 'Add Student Profile',
      instantDemo: 'Instant Demo',
      schoolCodeLabel: 'School Code',
      rollLabel: 'Student Roll No. or Guardian Phone',
      signInBtn: 'Sign In',
    },
    hi: {
      title: 'आज कौन पढ़ाई कर रहा है?',
      subtitle: 'साझा फ़ोन के लिए तैयार · ऑफलाइन प्रगति सुरक्षित',
      quickTab: 'त्वरित प्रोफ़ाइल',
      schoolTab: 'स्कूल आईडी लॉगिन',
      enterPin: '4-अंकीय पिन दर्ज करें',
      demoHint: 'डेमो पिन: 1234',
      addStudent: 'छात्र प्रोफ़ाइल जोड़ें',
      instantDemo: 'तुरंत डेमो',
      schoolCodeLabel: 'स्कूल कोड',
      rollLabel: 'रोल नंबर या फ़ोन नंबर',
      signInBtn: 'प्रवेश करें',
    },
    kn: {
      title: 'ಇಂದು ಯಾರು ಕಲಿಯುತ್ತಿದ್ದಾರೆ?',
      subtitle: 'ಹಂಚಿದ ಫೋನ್‌ಗೆ ಸಿದ್ಧ · ಆಫ್‌ಲೈನ್ ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ',
      quickTab: 'ತ್ವರಿತ ಪ್ರೊಫೈಲ್',
      schoolTab: 'ಶಾಲಾ ಐಡಿ ಲಾಗಿನ್',
      enterPin: '4-ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ',
      demoHint: 'ಡೆಮೊ ಪಿನ್: 1234',
      addStudent: 'ವಿದ್ಯಾರ್ಥಿ ಪ್ರೊಫೈಲ್ ಸೇರಿಸಿ',
      instantDemo: 'ತಕ್ಷಣ ಡೆಮೊ',
      schoolCodeLabel: 'ಶಾಲೆಯ ಕೋಡ್',
      rollLabel: 'ರೋಲ್ ನಂ. ಅಥವಾ ಫೋನ್ ಸಂಖ್ಯೆ',
      signInBtn: 'ಪ್ರವೇಶಿಸಿ',
    },
  };

  const copy = langLabels[language] || langLabels.en;

  const triggerShake = (msg) => {
    setPinError(msg);
    setIsShaking(true);
    setTimeout(() => {
      setIsShaking(false);
      setPinDigits('');
    }, 420);
  };

  const handlePinKey = (key) => {
    if (!selectedProfile || isSubmitting) return;
    setPinError('');

    if (key === 'C') {
      setPinDigits('');
      return;
    }
    if (key === 'del') {
      setPinDigits((prev) => prev.slice(0, -1));
      return;
    }
    if (pinDigits.length >= 4) return;

    const next = pinDigits + key;
    setPinDigits(next);

    if (next.length === 4) {
      setIsSubmitting(true);
      setTimeout(() => {
        const res = verifyProfilePin(selectedProfile.id, next);
        setIsSubmitting(false);
        if (!res?.success) {
          triggerShake(res?.message || 'Incorrect 4-digit PIN. Try 1234.');
        }
      }, 180);
    }
  };

  const handleSchoolLogin = (e) => {
    e.preventDefault();
    setSchoolError('');
    setIsSubmitting(true);
    setTimeout(() => {
      const res = loginWithSchoolId({ schoolCode, rollOrPhone });
      setIsSubmitting(false);
      if (!res?.success) {
        setSchoolError(res?.message || 'Please enter a valid School Code and Roll/Phone.');
      }
    }, 200);
  };

  const handleCreateStudent = (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      showToast?.('Please enter the student name.', 'error');
      return;
    }
    const cleanPin = newPin.replace(/\D/g, '').slice(0, 4);
    if (cleanPin && cleanPin.length !== 4) {
      showToast?.('PIN must be exactly 4 digits.', 'error');
      return;
    }
    addAccount({
      name: newName.trim(),
      className: newClass,
      section: 'A',
      school: schoolSettings?.schoolName || 'GHS Rampur 01',
      avatar: newAvatar,
      role: 'student',
      lockType: 'pin',
      pinCode: cleanPin || '1234',
    });
    setShowAddStudent(false);
    setNewName('');
  };

  const roleBadge = (acc) => {
    if (acc.role === 'admin') return 'School Admin';
    if (acc.role === 'teacher') return 'Teacher';
    if (acc.role === 'parent') return 'Parent';
    return `${acc.className}${acc.section ? `-${acc.section}` : ''}`;
  };

  return (
    <div
      className={`min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col justify-between px-4 sm:px-6 py-4 sm:py-6 ${
        lowDataMode ? 'low-data-mode' : ''
      }`}
    >
      {/* Top Bar: Clickable Logo + Language Switcher */}
      <header className="max-w-xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setSelectedProfile(null);
            setShowAddStudent(false);
            setTab('quick');
            setPinDigits('');
            setPinError('');
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer hover:opacity-85 active:scale-[0.98] transition-all min-h-[44px]"
          aria-label="VidyaGram sign in home"
        >
          <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-extrabold text-base text-[#0F172A] dark:text-slate-50 block leading-tight">
              VidyaGram
            </span>
            <span className="text-[11px] font-medium text-[#475569] dark:text-slate-400">
              {schoolSettings?.schoolName || 'GHS Rampur 01'}
            </span>
          </div>
        </button>

        <div className="ios-segmented flex items-center gap-0.5" role="group" aria-label="Select Language">
          <Globe className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-300 ml-2 mr-1 shrink-0" />
          {[
            { code: 'en', label: 'EN' },
            { code: 'hi', label: 'हिन्दी' },
            { code: 'kn', label: 'ಕನ್ನಡ' },
          ].map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code)}
              className={`px-2.5 py-1.5 rounded-[11px] text-xs font-semibold transition-colors ${
                language === lang.code
                  ? 'bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-white'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Flat Centered Auth Column (zero heavy card-in-card borders) */}
      <main className="my-auto py-8 max-w-xl w-full mx-auto space-y-6 vg-sheet-enter">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-slate-50 tracking-tight">
            {selectedProfile ? `Namaste, ${selectedProfile.name.split(' ')[0]}` : copy.title}
          </h1>
          <p className="text-sm text-[#475569] dark:text-slate-400">{copy.subtitle}</p>
        </div>

        {/* Segmented Control */}
        {!selectedProfile && !showAddStudent && (
          <div className="ios-segmented grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setTab('quick')}
              className={`py-2.5 px-3 rounded-[11px] text-xs sm:text-sm font-semibold transition-colors ${
                tab === 'quick'
                  ? 'bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-white'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              {copy.quickTab}
            </button>
            <button
              type="button"
              onClick={() => setTab('school')}
              className={`py-2.5 px-3 rounded-[11px] text-xs sm:text-sm font-semibold transition-colors ${
                tab === 'school'
                  ? 'bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-white'
                  : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              {copy.schoolTab}
            </button>
          </div>
        )}

        {/* FLOW 1: Clean 4-Digit PIN Keypad */}
        {selectedProfile ? (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => {
                setSelectedProfile(null);
                setPinDigits('');
                setPinError('');
              }}
              className="text-sm font-semibold text-[#1D4ED8] dark:text-blue-400 inline-flex items-center gap-1.5 hover:underline min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" /> Choose another profile
            </button>

            <div className="flex items-center justify-between gap-3 py-4 border-y border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-2xl flex items-center justify-center shrink-0">
                  {selectedProfile.avatar}
                </span>
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-[#0F172A] dark:text-slate-50 truncate">
                    {selectedProfile.name}
                  </div>
                  <div className="text-xs text-[#475569] dark:text-slate-400">
                    {roleBadge(selectedProfile)} · {selectedProfile.school}
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-200 text-[11px] font-mono-data font-bold shrink-0">
                PIN {selectedProfile.pinCode || '1234'}
              </span>
            </div>

            <div className="text-center space-y-3">
              <div className="text-xs font-semibold text-[#475569] dark:text-slate-300 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
                <span>{copy.enterPin}</span>
              </div>

              <div className={`flex items-center justify-center gap-4 py-1 ${isShaking ? 'vg-shake' : ''}`}>
                {[0, 1, 2, 3].map((idx) => {
                  const filled = idx < pinDigits.length;
                  return (
                    <span
                      key={idx}
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
                        pinError
                          ? 'border-rose-600 bg-rose-600'
                          : filled
                            ? 'border-[#1D4ED8] bg-[#1D4ED8] dark:border-blue-400 dark:bg-blue-400'
                            : 'border-slate-300 dark:border-slate-600 bg-transparent'
                      }`}
                    />
                  );
                })}
              </div>

              {pinError ? (
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-center gap-1" role="alert">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{pinError}</span>
                </p>
              ) : (
                <p className="text-xs text-[#475569] dark:text-slate-400 font-mono-data">{copy.demoHint}</p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
              {PIN_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handlePinKey(k)}
                  aria-label={k === 'del' ? 'Backspace' : k === 'C' ? 'Clear PIN' : `Digit ${k}`}
                  className={`h-16 w-16 mx-auto rounded-full flex items-center justify-center font-display text-xl font-bold transition-colors active:scale-95 ${
                    k === 'C' || k === 'del'
                      ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#475569] dark:text-slate-200 text-sm font-ui'
                      : 'bg-white dark:bg-[#111827] hover:bg-slate-100 dark:hover:bg-slate-800 text-[#0F172A] dark:text-white border border-slate-200 dark:border-white/10'
                  }`}
                >
                  {k === 'del' ? <Delete className="w-5 h-5" /> : k}
                </button>
              ))}
            </div>
          </div>
        ) : showAddStudent ? (
          /* Quick + Add Student Flow */
          <form onSubmit={handleCreateStudent} className="space-y-4 text-sm">
            <button
              type="button"
              onClick={() => setShowAddStudent(false)}
              className="text-sm font-semibold text-[#1D4ED8] dark:text-blue-400 inline-flex items-center gap-1.5 hover:underline min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" /> Back to profiles
            </button>

            <div className="flex flex-wrap gap-2">
              {AVATAR_CHOICES.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setNewAvatar(av)}
                  className={`w-11 h-11 rounded-full text-2xl flex items-center justify-center border-2 transition-colors ${
                    newAvatar === av
                      ? 'border-[#1D4ED8] bg-blue-50 dark:bg-blue-500/20'
                      : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827]'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[#0F172A] dark:text-slate-100 block mb-1">Student Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Kavya Sharma"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div>
                <label className="font-semibold text-[#0F172A] dark:text-slate-100 block mb-1">Class</label>
                <select
                  value={newClass}
                  onChange={(e) => setNewClass(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white"
                >
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold text-[#0F172A] dark:text-slate-100 block mb-1">4-Digit PIN</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-36 min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-white/15 font-mono-data text-center font-bold bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white"
              />
            </div>

            <Button type="submit" fullWidth size="lg" rightIcon={CheckCircle2}>
              Create Profile & Start
            </Button>
          </form>
        ) : tab === 'quick' ? (
          /* TAB 1: Minimalist Flat Horizontal Profile List */
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/10 rounded-2xl divide-y divide-slate-200/70 dark:divide-white/10 overflow-hidden">
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setSelectedProfile(acc);
                    setPinDigits('');
                    setPinError('');
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.04] active:bg-slate-100 dark:active:bg-white/[0.08] transition-colors min-h-[68px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 text-xl flex items-center justify-center shrink-0">
                      {acc.avatar}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-sm sm:text-base text-[#0F172A] dark:text-slate-50 truncate">
                          {acc.name}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${
                            ROLE_TAG_CLASSES[acc.role] || ROLE_TAG_CLASSES.student
                          }`}
                        >
                          {roleBadge(acc)}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] dark:text-slate-400 truncate mt-0.5">
                        {acc.focusArea || acc.school}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                </button>
              ))}

              <button
                type="button"
                onClick={() => setShowAddStudent(true)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors min-h-[60px]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-11 h-11 rounded-full bg-blue-50 dark:bg-blue-500/15 text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#1D4ED8] dark:text-blue-300">
                      {copy.addStudent}
                    </div>
                    <p className="text-xs text-[#475569] dark:text-slate-400">Create a sibling profile in 15 seconds</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <span className="text-xs text-[#475569] dark:text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0F766E] dark:text-emerald-400 shrink-0" />
                Demo PIN is <strong className="font-mono-data text-[#0F172A] dark:text-white">1234</strong> for all profiles
              </span>
              <Button variant="secondary" size="sm" leftIcon={Sparkles} onClick={loginInstantDemo}>
                {copy.instantDemo}
              </Button>
            </div>
          </div>
        ) : (
          /* TAB 2: School ID Login */
          <form onSubmit={handleSchoolLogin} className="space-y-4 text-sm">
            {schoolError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-semibold flex items-center gap-1.5" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{schoolError}</span>
              </div>
            )}

            <div>
              <label className="font-semibold text-[#0F172A] dark:text-slate-100 block mb-1.5">{copy.schoolCodeLabel}</label>
              <div className="relative">
                <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value)}
                  placeholder="GHS-RAMPUR-01"
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white font-mono-data text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-[#0F172A] dark:text-slate-100 block mb-1.5">{copy.rollLabel}</label>
              <input
                type="text"
                required
                value={rollOrPhone}
                onChange={(e) => setRollOrPhone(e.target.value)}
                placeholder="e.g. 08A-12 or +91 98450 43210"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <Button type="submit" fullWidth size="lg" loading={isSubmitting} rightIcon={ArrowRight}>
                {copy.signInBtn}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                leftIcon={Sparkles}
                onClick={loginInstantDemo}
                className="shrink-0"
              >
                {copy.instantDemo}
              </Button>
            </div>
          </form>
        )}
      </main>

      <div className="max-w-xl w-full mx-auto">
        <Footer compact />
      </div>
    </div>
  );
};
