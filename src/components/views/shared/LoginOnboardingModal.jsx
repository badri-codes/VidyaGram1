// VidyaGram - "Who is learning today?" Responsive iOS Bottom Sheet / Glass Modal
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { AVATAR_CHOICES, PICTURE_LOCK_CHOICES } from '../../../data/demoAccounts';
import { useSheetModal } from '../../../hooks/useSheetModal';
import { Button } from '../../ui/Button';
import { Lock, Unlock, Plus, CheckCircle2, X, ShieldCheck, ArrowLeft, LogOut } from 'lucide-react';

const CLASS_CHOICES = ['Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];

export const LoginOnboardingModal = ({ isOpen, onClose }) => {
  const { accounts, activeAccountId, switchAccount, addAccount, updateAccountLock, signOut, t } = useApp();

  useSheetModal(isOpen, onClose);

  const [mode, setMode] = useState('switch'); // 'switch' | 'add'
  const [unlockTarget, setUnlockTarget] = useState(null);
  const [pinAttempt, setPinAttempt] = useState('');
  const [lockError, setLockError] = useState('');
  const [lockEditorId, setLockEditorId] = useState(null);
  const [newPinInput, setNewPinInput] = useState('1234');

  // Add Student Form (<15s creation)
  const [name, setName] = useState('');
  const [className, setClassName] = useState('Class 7');
  const [section, setSection] = useState('A');
  const [school, setSchool] = useState('GHS Rampur 01');
  const [avatar, setAvatar] = useState('👦🏽');
  const [role, setRole] = useState('student');
  const [addLockType, setAddLockType] = useState('none');
  const [addPin, setAddPin] = useState('1234');
  const [addPic, setAddPic] = useState('🐯');

  if (!isOpen) return null;

  const handleSelectAccount = (acc) => {
    if (acc.id === activeAccountId) {
      onClose();
      return;
    }
    if (acc.lockType && acc.lockType !== 'none') {
      setUnlockTarget(acc);
      setPinAttempt('');
      setLockError('');
      return;
    }
    switchAccount(acc.id);
    onClose();
  };

  const handlePinVerify = (e) => {
    e.preventDefault();
    if (!unlockTarget) return;
    if (pinAttempt === (unlockTarget.pinCode || '1234')) {
      switchAccount(unlockTarget.id);
      setUnlockTarget(null);
      onClose();
    } else {
      setLockError('Incorrect PIN. Please try 1234.');
    }
  };

  const handlePictureVerify = (pic) => {
    if (!unlockTarget) return;
    if (pic === unlockTarget.pictureLock) {
      switchAccount(unlockTarget.id);
      setUnlockTarget(null);
      onClose();
    } else {
      setLockError('That picture did not match. Tap your saved picture!');
    }
  };

  const handleCreateAccount = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAccount({
      name,
      className,
      section,
      school,
      avatar,
      role,
      lockType: addLockType,
      pinCode: addLockType === 'pin' ? (addPin || '1234') : '1234',
      pictureLock: addLockType === 'picture' ? addPic : '',
    });
    setName('');
    setMode('switch');
    onClose();
  };

  const roleBadge = (acc) => {
    if (acc.role === 'admin') return 'School Admin';
    if (acc.role === 'teacher') return 'Teacher Mode';
    if (acc.role === 'parent') return 'Parent View';
    return `${acc.className} · Sec ${acc.section}`;
  };

  const roleBadgeClasses = (role) => {
    if (role === 'admin') return 'bg-indigo-100 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-200';
    if (role === 'teacher') return 'bg-purple-100 text-purple-900 dark:bg-purple-500/20 dark:text-purple-200';
    if (role === 'parent') return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200';
    return 'bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-200';
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setUnlockTarget(null);
          onClose();
        }
      }}
    >
      <div className="clay-card ios-glass-strong w-full max-w-2xl rounded-t-[28px] sm:rounded-[28px] rounded-b-none sm:rounded-b-[28px] p-5 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto vg-sheet-enter">
        {/* Mobile iOS Sheet Grabber */}
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-slate-300 mx-auto -mt-1" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              {unlockTarget
                ? `Unlock ${unlockTarget.name}`
                : mode === 'add'
                  ? 'Add Sibling or Family Profile'
                  : t('who_is_learning')}
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Shared Smartphone Mode · Profiles & progress saved offline on this phone
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setUnlockTarget(null);
              onClose();
            }}
            className="clay-pill p-2.5 bg-slate-100 text-[#0F172A] hover:bg-slate-200"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Unlock Challenge Screen */}
        {unlockTarget ? (
          <div className="space-y-5 py-2">
            <button
              type="button"
              onClick={() => setUnlockTarget(null)}
              className="text-xs font-semibold text-[#1D4ED8] flex items-center gap-1 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to profiles
            </button>

            <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#F4F6F9] border border-slate-200">
              <span className="text-4xl">{unlockTarget.avatar}</span>
              <div>
                <div className="font-display font-bold text-[#0F172A]">{unlockTarget.name}</div>
                <div className="text-xs text-[#475569]">{roleBadge(unlockTarget)}</div>
              </div>
            </div>

            {lockError && (
              <div className="p-3 rounded-2xl bg-rose-100 text-rose-900 text-xs font-bold">
                {lockError}
              </div>
            )}

            {unlockTarget.lockType === 'pin' ? (
              <form onSubmit={handlePinVerify} className="space-y-4">
                <label className="block text-xs font-bold text-[#0F172A]">
                  Enter 4-Digit Profile PIN (Demo: {unlockTarget.pinCode || '1234'})
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  autoFocus
                  value={pinAttempt}
                  onChange={(e) => setPinAttempt(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  className="w-full text-center tracking-[0.6em] text-2xl font-mono-data font-bold p-3 rounded-2xl border-2 border-blue-200 bg-white focus:outline-none focus:border-[#1D4ED8]"
                />
                <Button type="submit" fullWidth size="lg">
                  Unlock & Continue
                </Button>
              </form>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#0F172A]">
                  Tap your secret picture lock to enter:
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {PICTURE_LOCK_CHOICES.map((pic) => (
                    <button
                      key={pic}
                      type="button"
                      onClick={() => handlePictureVerify(pic)}
                      className="clay-card-interactive p-4 text-3xl flex items-center justify-center bg-[#F4F6F9] hover:bg-blue-50"
                    >
                      {pic}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : mode === 'switch' ? (
          <>
            {/* Profiles List */}
            <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-y border-slate-200/80 dark:border-white/10">
              {accounts.map((acc) => {
                const isActive = acc.id === activeAccountId;
                const isEditingLock = lockEditorId === acc.id;

                return (
                  <div
                    key={acc.id}
                    className={`py-3 px-2 flex flex-col gap-2.5 ${
                      isActive ? 'bg-blue-50/50 dark:bg-blue-500/10 rounded-xl' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectAccount(acc)}
                      className="text-left flex items-center gap-3 w-full transition-opacity hover:opacity-90"
                    >
                      <span className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 text-xl flex items-center justify-center shrink-0">
                        {acc.avatar}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="font-display font-bold text-sm text-[#0F172A] dark:text-slate-50 truncate">
                              {acc.name}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${roleBadgeClasses(acc.role)}`}
                            >
                              {roleBadge(acc)}
                            </span>
                          </div>
                          {isActive ? (
                            <span className="text-[11px] font-semibold text-[#1D4ED8] dark:text-blue-400 flex items-center gap-0.5 shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Active
                            </span>
                          ) : acc.lockType && acc.lockType !== 'none' ? (
                            <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                          ) : null}
                        </div>
                        <p className="text-xs text-[#475569] dark:text-slate-400 truncate mt-0.5">
                          {acc.focusArea || acc.school}
                        </p>
                      </div>
                    </button>

                    {/* Optional Simple Lock Toggle */}
                    <div className="pt-2 border-t border-black/10 flex items-center justify-between text-[11px]">
                      <span className="font-semibold flex items-center gap-1 opacity-85">
                        {acc.lockType === 'pin' ? (
                          <>
                            <Lock className="w-3 h-3" /> 4-Digit PIN On
                          </>
                        ) : acc.lockType === 'picture' ? (
                          <>
                            <Lock className="w-3 h-3" /> Picture Lock ({acc.pictureLock})
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3 h-3" /> 1-Tap Open
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLockEditorId(isEditingLock ? null : acc.id)}
                        className="font-bold underline"
                      >
                        {isEditingLock ? 'Done' : 'Lock Settings'}
                      </button>
                    </div>

                    {isEditingLock && (
                      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl p-2.5 text-[11px] text-[#0F172A] dark:text-slate-100 space-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateAccountLock(acc.id, { lockType: 'none', pictureLock: '' })}
                            className={`px-2 py-1 rounded-lg font-bold ${
                              acc.lockType === 'none' ? 'bg-[#1D4ED8] text-white' : 'bg-slate-100'
                            }`}
                          >
                            No Lock
                          </button>
                          <button
                            type="button"
                            onClick={() => updateAccountLock(acc.id, { lockType: 'pin', pinCode: newPinInput || '1234' })}
                            className={`px-2 py-1 rounded-lg font-bold ${
                              acc.lockType === 'pin' ? 'bg-[#1D4ED8] text-white' : 'bg-slate-100'
                            }`}
                          >
                            PIN ({newPinInput || '1234'})
                          </button>
                          <button
                            type="button"
                            onClick={() => updateAccountLock(acc.id, { lockType: 'picture', pictureLock: '🐯' })}
                            className={`px-2 py-1 rounded-lg font-bold ${
                              acc.lockType === 'picture' ? 'bg-[#1D4ED8] text-white' : 'bg-slate-100'
                            }`}
                          >
                            Picture (🐯)
                          </button>
                        </div>
                        {acc.lockType === 'pin' && (
                          <input
                            type="text"
                            maxLength={4}
                            value={newPinInput}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                              setNewPinInput(val);
                              if (val.length === 4) updateAccountLock(acc.id, { lockType: 'pin', pinCode: val });
                            }}
                            placeholder="4-digit PIN"
                            className="w-full px-2 py-1 rounded-lg border border-slate-300 font-mono-data text-center"
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer Actions: + Add Account & Sign Out */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
              <div className="flex items-center gap-2 text-xs text-[#475569]">
                <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
                <span>Each child keeps separate lessons, labs, quizzes & downloads.</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={LogOut}
                  onClick={() => {
                    onClose();
                    signOut();
                  }}
                >
                  Sign Out
                </Button>
                <Button
                  size="sm"
                  leftIcon={Plus}
                  onClick={() => setMode('add')}
                  className="flex-1 sm:flex-initial"
                >
                  {t('add_account')}
                </Button>
              </div>
            </div>
          </>
        ) : (
          /* Fast <15s Add Sibling Profile Form */
          <form onSubmit={handleCreateAccount} className="space-y-4 text-xs">
            <button
              type="button"
              onClick={() => setMode('switch')}
              className="text-xs font-semibold text-[#1D4ED8] flex items-center gap-1 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to profiles
            </button>

            <div>
              <label className="font-bold text-[#0F172A] block mb-1.5">Choose Avatar</label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_CHOICES.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setAvatar(av)}
                    className={`w-11 h-11 rounded-2xl text-2xl flex items-center justify-center border-2 transition-transform active:scale-95 ${
                      avatar === av ? 'border-[#1D4ED8] bg-blue-50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#0F172A] block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kavya Verma"
                  className="w-full p-3 rounded-2xl border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="font-bold text-[#0F172A] block mb-1">Profile Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-3 rounded-2xl border border-slate-300 text-sm bg-white"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher Mode</option>
                  <option value="parent">Parent View</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {role === 'student' && (
                <>
                  <div>
                    <label className="font-bold text-[#0F172A] block mb-1">Class</label>
                    <select
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      className="w-full p-3 rounded-2xl border border-slate-300 bg-white"
                    >
                      {CLASS_CHOICES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-[#0F172A] block mb-1">Section</label>
                    <select
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className="w-full p-3 rounded-2xl border border-slate-300 bg-white"
                    >
                      {['A', 'B', 'C'].map((s) => (
                        <option key={s} value={s}>Section {s}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className={role === 'student' ? 'col-span-2 sm:col-span-1' : 'col-span-2 sm:col-span-3'}>
                <label className="font-bold text-[#0F172A] block mb-1">School</label>
                <input
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className="w-full p-3 rounded-2xl border border-slate-300 bg-white"
                />
              </div>
            </div>

            {/* Optional Simple Lock */}
            <div className="bg-[#F4F6F9] p-3.5 rounded-2xl border border-slate-200 space-y-2">
              <div className="font-bold text-[#0F172A]">Optional Privacy Lock (for Shared Phones)</div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'none', label: 'No Lock (1-Tap)' },
                  { id: 'pin', label: '4-Digit PIN' },
                  { id: 'picture', label: 'Picture Lock' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAddLockType(opt.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold border ${
                      addLockType === opt.id
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-white text-[#475569] border-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {addLockType === 'pin' && (
                <input
                  type="text"
                  maxLength={4}
                  value={addPin}
                  onChange={(e) => setAddPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Enter 4-digit PIN"
                  className="w-40 p-2 rounded-xl border border-slate-300 font-mono-data text-center bg-white"
                />
              )}
              {addLockType === 'picture' && (
                <div className="flex gap-2">
                  {PICTURE_LOCK_CHOICES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAddPic(p)}
                      className={`p-2 rounded-xl text-xl border ${
                        addPic === p ? 'border-[#1D4ED8] bg-blue-50' : 'border-slate-200 bg-white'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Button type="submit" fullWidth size="lg">
              Save Profile & Start Learning
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
