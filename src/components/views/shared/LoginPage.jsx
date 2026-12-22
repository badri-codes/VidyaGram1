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
  Play,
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
  admin: 'bg-slate-200 text-slate-900 dark:bg-white/15 dark:text-slate-100',
  teacher: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-teal-200',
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
    t,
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

  const copy = {
    title: t('who_is_learning'),
    subtitle: t('login_shared_phone_hint'),
    quickTab: t('login_quick_tab'),
    schoolTab: t('login_school_tab'),
    enterPin: t('login_enter_pin'),
    demoHint: t('login_demo_pin_hint'),
    addStudent: t('login_add_student'),
    addStudentSub: t('login_add_student_sub'),
    instantDemo: t('login_instant_demo'),
    schoolCodeLabel: t('login_school_code'),
    rollLabel: t('login_roll_or_phone'),
    signInBtn: t('login_sign_in'),
  };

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
          triggerShake(res?.message || t('login_wrong_pin'));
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
    if (acc.role === 'admin') return t('role_admin');
    if (acc.role === 'teacher') return t('role_teacher_short');
    if (acc.role === 'parent') return t('role_parent_short');
    return `${acc.className}${acc.section ? `-${acc.section}` : ''}`;
  };

  return (
    <div
      className={`min-h-screen bg-[var(--vg-canvas)] text-[var(--vg-ink-primary)] flex flex-col justify-between px-4 sm:px-6 py-4 sm:py-6 ${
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
          <div className="w-9 h-9 rounded-xl vg-bg-accent flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-extrabold text-base text-[var(--vg-ink-primary)] block leading-tight">
              {t('app_title')}
            </span>
            <span className="text-[11px] font-medium text-[var(--vg-ink-secondary)]">
              {schoolSettings?.schoolName || t('govt_school')}
            </span>
          </div>
        </button>

        <div className="ios-segmented flex items-center gap-0.5" role="group" aria-label={t('language_label')}>
          <Globe className="w-3.5 h-3.5 text-[var(--vg-accent-ink)] ml-2 mr-1 shrink-0" />
          {[
            { code: 'en', label: 'EN' },
            { code: 'hi', label: 'हिन्दी' },
            { code: 'kn', label: 'ಕನ್ನಡ' },
          ].map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code)}
              className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-[10px] text-xs font-semibold transition-colors ${
                language === lang.code
                  ? 'bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]'
                  : 'text-[var(--vg-ink-secondary)] hover:text-[var(--vg-ink-primary)]'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Flat Centered Auth Column */}
      <main className="my-auto py-8 max-w-xl w-full mx-auto space-y-6 vg-sheet-enter min-w-0">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--vg-ink-primary)] tracking-tight break-words">
            {selectedProfile ? `${t('welcome_back')}, ${selectedProfile.name.split(' ')[0]}` : copy.title}
          </h1>
          <p className="text-sm text-[var(--vg-ink-secondary)] break-words">{copy.subtitle}</p>
        </div>

        {/* Segmented Control */}
        {!selectedProfile && !showAddStudent && (
          <div className="ios-segmented grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setTab('quick')}
              className={`min-h-[44px] py-2.5 px-3 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors ${
                tab === 'quick'
                  ? 'bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]'
                  : 'text-[var(--vg-ink-secondary)] hover:text-[var(--vg-ink-primary)]'
              }`}
            >
              {copy.quickTab}
            </button>
            <button
              type="button"
              onClick={() => setTab('school')}
              className={`min-h-[44px] py-2.5 px-3 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors ${
                tab === 'school'
                  ? 'bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]'
                  : 'text-[var(--vg-ink-secondary)] hover:text-[var(--vg-ink-primary)]'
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
              className="text-sm font-semibold text-[var(--vg-accent-ink)] inline-flex items-center gap-1.5 hover:underline min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" /> {t('login_choose_other')}
            </button>

            <div className="flex items-center justify-between gap-3 py-4 border-y border-[var(--vg-border-hairline)]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-12 h-12 rounded-full bg-[var(--vg-surface-elevated)] text-2xl flex items-center justify-center shrink-0">
                  {selectedProfile.avatar}
                </span>
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-[var(--vg-ink-primary)] truncate">
                    {selectedProfile.name}
                  </div>
                  <div className="text-xs text-[var(--vg-ink-secondary)] truncate">
                    {roleBadge(selectedProfile)} · {selectedProfile.school}
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[var(--vg-accent-soft)] text-[var(--vg-accent-ink)] text-[11px] font-mono-data font-bold shrink-0">
                PIN {selectedProfile.pinCode || '1234'}
              </span>
            </div>

            <div className="text-center space-y-3">
              <div className="text-xs font-semibold text-[var(--vg-ink-secondary)] flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[var(--vg-accent-ink)] shrink-0" />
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
                            ? 'border-[var(--vg-accent)] bg-[var(--vg-accent)]'
                            : 'border-[var(--vg-border-hairline)] bg-transparent'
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
                <p className="text-xs text-[var(--vg-ink-secondary)] font-mono-data">{copy.demoHint}</p>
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
                  className={`h-16 w-16 mx-auto rounded-full flex items-center justify-center font-display text-xl font-bold transition-colors active:scale-95 tabular-nums ${
                    k === 'C' || k === 'del'
                      ? 'bg-[var(--vg-surface-elevated)] hover:opacity-85 text-[var(--vg-ink-secondary)] text-sm font-ui border border-[var(--vg-border-hairline)]'
                      : 'bg-[var(--vg-surface)] hover:bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-primary)] border border-[var(--vg-border-hairline)]'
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
              className="text-sm font-semibold text-[var(--vg-accent-ink)] inline-flex items-center gap-1.5 hover:underline min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" /> {t('login_back_profiles')}
            </button>

            <div className="flex flex-wrap gap-2">
              {AVATAR_CHOICES.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setNewAvatar(av)}
                  className={`w-11 h-11 rounded-full text-2xl flex items-center justify-center border-2 transition-colors ${
                    newAvatar === av
                      ? 'border-[var(--vg-accent)] bg-[var(--vg-accent-soft)]'
                      : 'border-[var(--vg-border-hairline)] bg-[var(--vg-surface)]'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[var(--vg-ink-primary)] block mb-1">{t('login_student_name')}</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Kavya Sharma"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)] focus:outline-none focus:border-[var(--vg-accent)]"
                />
              </div>
              <div>
                <label className="font-semibold text-[var(--vg-ink-primary)] block mb-1">{t('login_class_label')}</label>
                <select
                  value={newClass}
                  onChange={(e) => setNewClass(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
                >
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold text-[var(--vg-ink-primary)] block mb-1">{t('login_pin_4digit')}</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-36 min-h-[44px] px-3 rounded-xl border border-[var(--vg-border-hairline)] font-mono-data text-center font-bold bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
              />
            </div>

            <Button type="submit" fullWidth size="lg" rightIcon={CheckCircle2}>
              {t('login_create_start')}
            </Button>
          </form>
        ) : tab === 'quick' ? (
          /* TAB 1: Minimalist Flat Horizontal Profile List */
          <div className="space-y-4">
            <div className="bg-[var(--vg-surface)] border border-[var(--vg-border-hairline)] rounded-2xl divide-y divide-[var(--vg-border-hairline)] overflow-hidden">
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setSelectedProfile(acc);
                    setPinDigits('');
                    setPinError('');
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--vg-surface-elevated)] transition-colors min-h-[68px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-11 h-11 rounded-full bg-[var(--vg-surface-elevated)] text-xl flex items-center justify-center shrink-0">
                      {acc.avatar}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-sm sm:text-base text-[var(--vg-ink-primary)] truncate">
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
                      <p className="text-xs text-[var(--vg-ink-secondary)] truncate mt-0.5">
                        {acc.focusArea || acc.school}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--vg-ink-secondary)] shrink-0" />
                </button>
              ))}

              <button
                type="button"
                onClick={() => setShowAddStudent(true)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--vg-surface-elevated)] transition-colors min-h-[60px]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-11 h-11 rounded-full bg-[var(--vg-accent-soft)] text-[var(--vg-accent-ink)] flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[var(--vg-accent-ink)] break-words">
                      {copy.addStudent}
                    </div>
                    <p className="text-xs text-[var(--vg-ink-secondary)] break-words">{copy.addStudentSub}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--vg-ink-secondary)] shrink-0" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <span className="text-xs text-[var(--vg-ink-secondary)] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>
                  {t('login_demo_pin_prefix')} <strong className="font-mono-data text-[var(--vg-ink-primary)]">1234</strong> {t('login_demo_pin_suffix')}
                </span>
              </span>
              <Button variant="secondary" size="sm" leftIcon={Play} onClick={loginInstantDemo}>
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
              <label className="font-semibold text-[var(--vg-ink-primary)] block mb-1.5">{copy.schoolCodeLabel}</label>
              <div className="relative">
                <School className="w-4 h-4 text-[var(--vg-ink-secondary)] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value)}
                  placeholder="GHS-RAMPUR-01"
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)] font-mono-data text-sm focus:outline-none focus:border-[var(--vg-accent)]"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-[var(--vg-ink-primary)] block mb-1.5">{copy.rollLabel}</label>
              <input
                type="text"
                required
                value={rollOrPhone}
                onChange={(e) => setRollOrPhone(e.target.value)}
                placeholder="e.g. 08A-12 or +91 98450 43210"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)] text-sm focus:outline-none focus:border-[var(--vg-accent)]"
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
                leftIcon={Play}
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
