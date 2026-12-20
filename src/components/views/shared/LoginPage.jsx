// VidyaGram - Dedicated /login Page (iOS Segmented Control, Circular PIN Keypad & School ID Login)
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
} from 'lucide-react';

const CLASS_OPTIONS = ['Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];
const PIN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'del'];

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

  // Quick Add Student flow inside /login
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
      demoHint: 'Evaluator Demo PIN: 1234',
      addStudent: '+ Add Student',
      instantDemo: 'Try Instant Demo',
      schoolCodeLabel: 'School Code',
      rollLabel: 'Student Roll No. or Guardian Phone',
      signInBtn: 'Sign In to Classroom',
    },
    hi: {
      title: 'आज कौन पढ़ाई कर रहा है?',
      subtitle: 'साझा फ़ोन के लिए तैयार · ऑफलाइन प्रगति सुरक्षित',
      quickTab: 'त्वरित प्रोफ़ाइल',
      schoolTab: 'स्कूल आईडी लॉगिन',
      enterPin: '4-अंकीय पिन दर्ज करें',
      demoHint: 'डेमो पिन: 1234',
      addStudent: '+ छात्र जोड़ें',
      instantDemo: 'तुरंत डेमो आज़माएँ',
      schoolCodeLabel: 'स्कूल कोड',
      rollLabel: 'रोल नंबर या फ़ोन नंबर',
      signInBtn: 'कक्षा में प्रवेश करें',
    },
    kn: {
      title: 'ಇಂದು ಯಾರು ಕಲಿಯುತ್ತಿದ್ದಾರೆ?',
      subtitle: 'ಹಂಚಿದ ಫೋನ್‌ಗೆ ಸಿದ್ಧ · ಆಫ್‌ಲೈನ್ ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ',
      quickTab: 'ತ್ವರಿತ ಪ್ರೊಫೈಲ್',
      schoolTab: 'ಶಾಲಾ ಐಡಿ ಲಾಗಿನ್',
      enterPin: '4-ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ',
      demoHint: 'ಡೆಮೊ ಪಿನ್: 1234',
      addStudent: '+ ವಿದ್ಯಾರ್ಥಿ ಸೇರಿಸಿ',
      instantDemo: 'ತಕ್ಷಣ ಡೆಮೊ ಪ್ರಯತ್ನಿಸಿ',
      schoolCodeLabel: 'ಶಾಲೆಯ ಕೋಡ್',
      rollLabel: 'ರೋಲ್ ನಂ. ಅಥವಾ ಫೋನ್ ಸಂಖ್ಯೆ',
      signInBtn: 'ತರಗತಿಗೆ ಪ್ರವೇಶಿಸಿ',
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
      }, 220);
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
    }, 260);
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

  const cardTone = (acc) => {
    if (acc.colorTheme === 'coral') return 'clay-coral';
    if (acc.colorTheme === 'lavender') return 'clay-lavender';
    if (acc.colorTheme === 'sage') return 'clay-sage';
    if (acc.colorTheme === 'amber') return 'clay-amber';
    return 'clay-sky';
  };

  return (
    <div className={`min-h-screen vg-ambient-mesh flex flex-col justify-between p-4 sm:p-6 ${lowDataMode ? 'low-data-mode' : ''}`}>
      {/* Top Bar: Clickable Logo + Language Switcher */}
      <header className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setSelectedProfile(null);
            setShowAddStudent(false);
            setTab('quick');
            setPinDigits('');
            setPinError('');
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer hover:opacity-90 active:scale-[0.97] transition-all min-h-[44px]"
          aria-label="VidyaGram sign in home"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-center shadow-md shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-extrabold text-lg text-[#0F172A] dark:text-slate-50 block leading-none">
              VidyaGram
            </span>
            <span className="text-[11px] font-medium text-[#475569] dark:text-slate-300">
              {schoolSettings?.schoolName || 'GHS Rampur 01'} · Team AROHA
            </span>
          </div>
        </button>

        <div className="ios-segmented flex items-center gap-1" role="group" aria-label="Select Language">
          <Globe className="w-3.5 h-3.5 text-[#1D4ED8] ml-2 mr-1 shrink-0" />
          {[
            { code: 'en', label: 'English' },
            { code: 'hi', label: 'हिन्दी' },
            { code: 'kn', label: 'ಕನ್ನಡ' },
          ].map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code)}
              className={`px-3 py-1.5 rounded-[14px] text-xs font-semibold transition-all ${
                language === lang.code
                  ? 'bg-white text-[#0F172A] shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Centered Frosted-Glass Clay Auth Card */}
      <main className="my-auto py-6 flex items-center justify-center">
        <div className="clay-card ios-glass-strong max-w-xl w-full p-5 sm:p-8 space-y-6 vg-sheet-enter">
          <div className="text-center space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              {selectedProfile ? `Namaste, ${selectedProfile.name.split(' ')[0]}` : copy.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] font-medium">{copy.subtitle}</p>
          </div>

          {/* iOS Segmented Control */}
          {!selectedProfile && !showAddStudent && (
            <div className="ios-segmented grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setTab('quick')}
                className={`py-2.5 px-3 rounded-[14px] text-xs sm:text-sm font-semibold transition-all ${
                  tab === 'quick'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {copy.quickTab}
              </button>
              <button
                type="button"
                onClick={() => setTab('school')}
                className={`py-2.5 px-3 rounded-[14px] text-xs sm:text-sm font-semibold transition-all ${
                  tab === 'school'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {copy.schoolTab}
              </button>
            </div>
          )}

          {/* FLOW 1: iOS Circular 4-Digit PIN Keypad */}
          {selectedProfile ? (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => {
                  setSelectedProfile(null);
                  setPinDigits('');
                  setPinError('');
                }}
                className="text-xs font-semibold text-[#1D4ED8] flex items-center gap-1 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Choose another profile
              </button>

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F4F6F9] border border-slate-200/80">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-2xl bg-white text-2xl flex items-center justify-center shadow-xs">
                    {selectedProfile.avatar}
                  </span>
                  <div>
                    <div className="font-display font-bold text-base text-[#0F172A]">
                      {selectedProfile.name}
                    </div>
                    <div className="text-xs text-[#475569]">
                      {roleBadge(selectedProfile)} · {selectedProfile.school}
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-blue-100 text-[#1E3A8A] text-[11px] font-mono-data font-bold">
                  PIN: {selectedProfile.pinCode || '1234'}
                </span>
              </div>

              <div className="text-center space-y-2.5">
                <div className="text-xs font-semibold text-[#475569] flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>{copy.enterPin}</span>
                </div>

                {/* Animated 4-Dot Fill */}
                <div className={`flex items-center justify-center gap-4 py-1 ${isShaking ? 'vg-shake' : ''}`}>
                  {[0, 1, 2, 3].map((idx) => {
                    const filled = idx < pinDigits.length;
                    return (
                      <span
                        key={idx}
                        className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                          pinError
                            ? 'border-rose-600 bg-rose-600 scale-110'
                            : filled
                              ? 'border-[#1D4ED8] bg-[#1D4ED8] scale-115'
                              : 'border-slate-300 bg-white'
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
                  <p className="text-[11px] text-[#475569] font-mono-data">{copy.demoHint}</p>
                )}
              </div>

              {/* Circular iOS Keypad */}
              <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
                {PIN_KEYS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handlePinKey(k)}
                    aria-label={k === 'del' ? 'Backspace' : k === 'C' ? 'Clear PIN' : `Digit ${k}`}
                    className={`h-16 w-16 mx-auto rounded-full flex items-center justify-center font-display text-xl font-bold transition-all active:scale-90 ${
                      k === 'C' || k === 'del'
                        ? 'bg-slate-100 hover:bg-slate-200 text-[#475569] text-sm font-ui'
                        : 'bg-white hover:bg-blue-50 text-[#0F172A] border border-slate-200/90 shadow-[0_6px_14px_-4px_rgba(15,23,42,0.12),inset_2px_2px_4px_rgba(255,255,255,0.95)]'
                    }`}
                  >
                    {k === 'del' ? <Delete className="w-5 h-5" /> : k}
                  </button>
                ))}
              </div>
            </div>
          ) : showAddStudent ? (
            /* Quick + Add Student Flow (<15s) */
            <form onSubmit={handleCreateStudent} className="space-y-4 text-xs sm:text-sm">
              <button
                type="button"
                onClick={() => setShowAddStudent(false)}
                className="text-xs font-semibold text-[#1D4ED8] flex items-center gap-1 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to profiles
              </button>

              <div className="flex flex-wrap gap-2">
                {AVATAR_CHOICES.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setNewAvatar(av)}
                    className={`w-11 h-11 rounded-2xl text-2xl flex items-center justify-center border-2 transition-transform active:scale-95 ${
                      newAvatar === av ? 'border-[#1D4ED8] bg-blue-50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#0F172A] block mb-1">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Kavya Sharma"
                    className="w-full p-3 rounded-2xl border border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#0F172A] block mb-1">Class</label>
                  <select
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value)}
                    className="w-full p-3 rounded-2xl border border-slate-300 bg-white"
                  >
                    {CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#0F172A] block mb-1">4-Digit PIN</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-36 p-2.5 rounded-2xl border border-slate-300 font-mono-data text-center font-bold bg-white"
                />
              </div>

              <Button type="submit" fullWidth size="lg" rightIcon={CheckCircle2}>
                Create Profile & Start Learning
              </Button>
            </form>
          ) : tab === 'quick' ? (
            /* TAB 1: Quick Profile Avatar Cards */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      setSelectedProfile(acc);
                      setPinDigits('');
                      setPinError('');
                    }}
                    className={`${cardTone(acc)} clay-card-interactive p-4 text-left flex items-center gap-3`}
                  >
                    <span className="w-12 h-12 rounded-2xl bg-white/85 text-2xl flex items-center justify-center shrink-0 shadow-xs">
                      {acc.avatar}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 text-[#0F172A]">
                        {roleBadge(acc)}
                      </span>
                      <h3 className="font-display font-bold text-base text-[#0F172A] truncate mt-0.5">
                        {acc.name}
                      </h3>
                      <p className="text-[11px] opacity-80 truncate">{acc.focusArea}</p>
                    </div>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setShowAddStudent(true)}
                  className="clay-card-interactive p-4 text-left border-dashed border-2 border-[#1D4ED8]/35 bg-blue-50/40 flex items-center gap-3"
                >
                  <span className="w-12 h-12 rounded-2xl bg-blue-100 text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="font-display font-bold text-base text-[#1E3A8A]">
                      {copy.addStudent}
                    </div>
                    <p className="text-[11px] text-[#475569]">Create sibling profile in 15s</p>
                  </div>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-200/70 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-[11px] text-[#475569] flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
                  Demo PIN is <strong className="font-mono-data text-[#0F172A]">1234</strong> for all profiles
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={Sparkles}
                  onClick={loginInstantDemo}
                >
                  {copy.instantDemo}
                </Button>
              </div>
            </div>
          ) : (
            /* TAB 2: School ID Login */
            <form onSubmit={handleSchoolLogin} className="space-y-4 text-xs sm:text-sm">
              {schoolError && (
                <div className="p-3 rounded-2xl bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-200 text-xs font-semibold flex items-center gap-1.5" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{schoolError}</span>
                </div>
              )}

              <div>
                <label className="font-semibold text-[#0F172A] block mb-1">{copy.schoolCodeLabel}</label>
                <div className="relative">
                  <School className="w-4 h-4 text-[#475569] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={schoolCode}
                    onChange={(e) => setSchoolCode(e.target.value)}
                    placeholder="GHS-RAMPUR-01"
                    className="w-full pl-10 pr-3 py-3 rounded-2xl border border-slate-300 bg-white font-mono-data text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#0F172A] block mb-1">{copy.rollLabel}</label>
                <input
                  type="text"
                  required
                  value={rollOrPhone}
                  onChange={(e) => setRollOrPhone(e.target.value)}
                  placeholder="e.g. 08A-12 or +91 98450 43210"
                  className="w-full px-3.5 py-3 rounded-2xl border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  loading={isSubmitting}
                  rightIcon={ArrowRight}
                >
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
        </div>
      </main>

      <div className="max-w-5xl w-full mx-auto">
        <Footer compact />
      </div>
    </div>
  );
};
