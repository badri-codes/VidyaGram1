// VidyaGram - Dedicated School Admin Dashboard (iOS Tactile Clay, Mobile-First)
// Created by Team AROHA

import React, { useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import { CLASS_PERFORMANCE_SUMMARY } from '../../../data/demoAccounts';
import {
  ShieldCheck,
  Users,
  BookOpen,
  BellRing,
  Settings,
  GraduationCap,
  DownloadCloud,
  FlaskConical,
  CalendarCheck,
  UserPlus,
  Search,
  Save,
  Trash2,
  Edit3,
  Plus,
  X,
  Phone,
  Mail,
  AlertCircle,
  MessageSquareHeart,
  Award,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';

export const AdminDashboard = () => {
  const {
    currentUser,
    accounts,
    classes,
    feedbacks,
    scholarships,
    notices = [],
    syllabusUnits = [],
    accountDataMap,
    schoolSettings,
    adminTab = 'overview',
    setAdminTab,
    createSchoolUser,
    toggleUserActive,
    updateUserClasses,
    publishNotice,
    updateNotice,
    deleteNotice,
    addOrUpdateScholarship,
    deleteScholarship,
    updateSchoolSettings,
    setCurrentView,
    showToast,
    t,
  } = useApp();

  // Users tab state
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showAddUser, setShowAddUser] = useState(false);
  const [userForm, setUserForm] = useState({
    name: '',
    role: 'student',
    className: 'Class 8',
    section: 'A',
    phone: '+91 98450 ',
    email: '',
    pinCode: '1234',
    designation: 'Subject Teacher',
  });
  const [userFormError, setUserFormError] = useState('');

  // Notices & Scholarships tab state
  const [noticeForm, setNoticeForm] = useState({
    id: null,
    title: '',
    body: '',
    category: 'announcement',
    audience: 'all',
    pinned: false,
  });
  const [noticeError, setNoticeError] = useState('');

  const [schForm, setSchForm] = useState({
    name: '',
    organization: 'Govt. of India',
    amount: '₹12,000 per annum',
    targetClasses: 'Class 8 to 10',
    deadline: '2026-12-31',
    officialUrl: 'https://scholarships.gov.in',
  });
  const [schError, setSchError] = useState('');

  // School settings state
  const [settingsDraft, setSettingsDraft] = useState(() => ({
    schoolName: schoolSettings?.schoolName || 'GHS Rampur 01',
    district: schoolSettings?.district || 'District South · Bengaluru Block',
    helplinePhone: schoolSettings?.helplinePhone || '+918023456789',
    helplineDisplay: schoolSettings?.helplineDisplay || '+91 80 2345 6789',
    supportEmail: schoolSettings?.supportEmail || 'support@vidyagram.edu.in',
    attendanceThreshold: schoolSettings?.attendanceThreshold ?? 75,
    address: schoolSettings?.address || 'Main Road, Rampur, Karnataka 560099',
  }));
  const [settingsError, setSettingsError] = useState('');

  // Computed KPIs
  const studentAccounts = accounts.filter((a) => a.role === 'student');
  const activeTeachers = accounts.filter((a) => a.role === 'teacher' && a.active !== false);
  const offlineDownloadsCount = useMemo(
    () =>
      Object.values(accountDataMap || {}).reduce(
        (sum, entry) => sum + (entry?.downloads?.length || 0),
        0
      ),
    [accountDataMap]
  );
  const totalLabsDone = useMemo(
    () =>
      Object.values(accountDataMap || {}).reduce(
        (sum, entry) => sum + (entry?.completedLabs?.length || 0),
        0
      ) + (CLASS_PERFORMANCE_SUMMARY || []).reduce((sum, c) => sum + (c.labsDone || 0), 0),
    [accountDataMap]
  );
  const schoolAttendanceAvg = useMemo(() => {
    const list = CLASS_PERFORMANCE_SUMMARY || [];
    if (!list.length) return 90;
    return Math.round(list.reduce((sum, c) => sum + (c.attendancePct || 0), 0) / list.length);
  }, []);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return accounts.filter((acc) => {
      const matchesRole = roleFilter === 'all' || acc.role === roleFilter;
      const matchesQuery =
        !q ||
        acc.name.toLowerCase().includes(q) ||
        (acc.email || '').toLowerCase().includes(q) ||
        (acc.className || '').toLowerCase().includes(q) ||
        (acc.rollNo || '').toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [accounts, userSearch, roleFilter]);

  const handleCreateUser = (e) => {
    e.preventDefault();
    setUserFormError('');
    const res = createSchoolUser?.(userForm);
    if (!res?.success) {
      setUserFormError(res?.message || 'Please check all required fields.');
      return;
    }
    setShowAddUser(false);
    setUserForm({
      name: '',
      role: 'student',
      className: 'Class 8',
      section: 'A',
      phone: '+91 98450 ',
      email: '',
      pinCode: '1234',
      designation: 'Subject Teacher',
    });
  };

  const handleSaveNotice = (e) => {
    e.preventDefault();
    setNoticeError('');
    if (!noticeForm.title.trim() || !noticeForm.body.trim()) {
      setNoticeError('Notice title and message are required.');
      showToast?.('Please enter both a notice title and message.', 'error');
      return;
    }
    if (noticeForm.id) {
      updateNotice?.(noticeForm.id, {
        title: noticeForm.title.trim(),
        body: noticeForm.body.trim(),
        category: noticeForm.category,
        audience: noticeForm.audience,
        pinned: noticeForm.pinned,
      });
    } else {
      publishNotice?.({
        title: noticeForm.title.trim(),
        body: noticeForm.body.trim(),
        category: noticeForm.category,
        audience: noticeForm.audience,
        pinned: noticeForm.pinned,
      });
    }
    setNoticeForm({ id: null, title: '', body: '', category: 'announcement', audience: 'all', pinned: false });
  };

  const handleAddScholarship = (e) => {
    e.preventDefault();
    setSchError('');
    if (!schForm.name.trim()) {
      setSchError('Scholarship name is required.');
      return;
    }
    addOrUpdateScholarship?.({
      ...schForm,
      name: schForm.name.trim(),
      eligibility: 'Enrolled government school student meeting attendance & merit criteria.',
      verified: true,
      lastVerifiedDate: new Date().toISOString().split('T')[0],
      requiredDocs: ['Aadhaar Card', 'Previous Marks Card', 'School Bonafide'],
    });
    setSchForm({
      name: '',
      organization: 'Govt. of India',
      amount: '₹12,000 per annum',
      targetClasses: 'Class 8 to 10',
      deadline: '2026-12-31',
      officialUrl: 'https://scholarships.gov.in',
    });
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSettingsError('');
    const res = updateSchoolSettings?.({
      ...settingsDraft,
      attendanceThreshold: Number(settingsDraft.attendanceThreshold),
    });
    if (res?.success === false) {
      setSettingsError(res.message || 'Check school name, phone, email, and threshold (50–95%).');
    }
  };

  const tabs = [
    { id: 'overview', label: t('admin_tab_overview', 'Overview'), icon: BarChart3 },
    { id: 'users', label: t('admin_tab_users', 'Users'), icon: Users },
    { id: 'academics', label: t('admin_tab_academics', 'Academics'), icon: BookOpen },
    { id: 'notices', label: t('admin_tab_notices', 'Notices'), icon: BellRing },
    { id: 'settings', label: t('admin_tab_settings', 'Settings'), icon: Settings },
  ];

  const completedUnits = syllabusUnits.filter((u) => u.completed).length;

  return (
    <div className="space-y-5">
      {/* Admin Hero */}
      <div className="clay-hero-blue p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-[11px] font-semibold text-white">
              {schoolSettings?.schoolName || 'GHS Rampur 01'}
            </span>
            <span className="bg-white/15 px-2.5 py-1 rounded-full text-[11px] font-mono-data text-blue-50">
              Admin Console
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-3xl font-extrabold text-white break-words">
            {currentUser.name} · {currentUser.designation || 'Principal / School Admin'}
          </h1>
          <p className="text-xs sm:text-sm text-blue-50 max-w-xl leading-relaxed">
            School-wide KPIs, user & class management, official notices, scholarship alerts, and helpline settings.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-white/15 px-4 py-2.5 rounded-2xl border border-white/25 text-xs text-white shrink-0 self-start md:self-auto">
          <ShieldCheck className="w-5 h-5 text-emerald-200 shrink-0" />
          <span className="font-bold">Role Access Active</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="clay-card p-2">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5" role="tablist" aria-label="Admin console tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = adminTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setAdminTab(tab.id)}
                className={`min-h-[44px] px-2.5 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-[0.97] ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm'
                    : 'text-[#475569] dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {adminTab === 'overview' && (
        <div className="space-y-5">
          {/* 5 KPI Cards stacked cleanly on mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="clay-sky p-4">
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>Total Students</span>
                <GraduationCap className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-3xl font-extrabold mt-1">
                {148 + studentAccounts.length}
              </div>
              <span className="text-[11px] opacity-80">{studentAccounts.length} app profiles active</span>
            </div>

            <div className="clay-lavender p-4">
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>Active Teachers</span>
                <Users className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-3xl font-extrabold mt-1">
                {13 + activeTeachers.length}
              </div>
              <span className="text-[11px] opacity-80">GHS Rampur faculty</span>
            </div>

            <div className="clay-sage p-4">
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>School Attendance</span>
                <CalendarCheck className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-3xl font-extrabold mt-1">
                {schoolAttendanceAvg}%
              </div>
              <span className="text-[11px] opacity-80">Min threshold {schoolSettings?.attendanceThreshold ?? 75}%</span>
            </div>

            <div className="clay-amber p-4">
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>Offline Downloads</span>
                <DownloadCloud className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-3xl font-extrabold mt-1">
                {offlineDownloadsCount}
              </div>
              <span className="text-[11px] opacity-80">Saved lesson packs</span>
            </div>

            <div className="clay-coral p-4 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between text-[11px] font-semibold opacity-90">
                <span>Lab Completions</span>
                <FlaskConical className="w-4 h-4 shrink-0" />
              </div>
              <div className="font-mono-data text-3xl font-extrabold mt-1">
                {totalLabsDone}
              </div>
              <span className="text-[11px] opacity-80">Classes 5–10</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Class-Wise Performance Bars (Classes 5–10) */}
            <div className="lg:col-span-7 clay-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50">
                    Class-Wise Performance (Classes 5–10)
                  </h2>
                  <p className="text-xs text-[#475569] dark:text-slate-300">
                    Average assessment score & attendance summary
                  </p>
                </div>
              </div>

              <div className="space-y-3.5">
                {(CLASS_PERFORMANCE_SUMMARY || []).map((row) => {
                  const score = row.avgScorePct ?? row.avgScore ?? 0;
                  return (
                    <div key={row.className} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-display font-bold text-[#0F172A] dark:text-slate-50">
                          {row.className}{' '}
                          <span className="font-ui font-normal text-[#475569] dark:text-slate-300">
                            ({row.students} students)
                          </span>
                        </span>
                        <span className="font-mono-data font-bold text-[#1D4ED8] dark:text-blue-300">
                          Avg {score}% · Att {row.attendancePct}%
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#0F766E] transition-all duration-300"
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Feedback & Quick Links */}
            <div className="lg:col-span-5 clay-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-white/10 pb-3">
                <h2 className="font-display text-base font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
                  <MessageSquareHeart className="w-4 h-4 text-rose-600" /> Community Feedback
                </h2>
                <button
                  type="button"
                  onClick={() => setCurrentView('feedback')}
                  className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline min-h-[32px]"
                >
                  Open Desk ({feedbacks.length})
                </button>
              </div>
              <div className="space-y-2.5">
                {feedbacks.slice(0, 3).map((fb) => (
                  <div
                    key={fb.id}
                    className="p-3.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 text-xs space-y-1"
                  >
                    <div className="flex justify-between gap-2 font-semibold">
                      <span className="text-[#0F172A] dark:text-slate-50">{fb.author}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-[#7C2D12] dark:bg-amber-950 dark:text-amber-200">
                        {fb.status}
                      </span>
                    </div>
                    <p className="font-reading text-[#475569] dark:text-slate-300 italic">"{fb.message}"</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" onClick={() => setAdminTab('users')} className="min-h-[42px]">
                  + Add User
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setAdminTab('notices')} className="min-h-[42px]">
                  Post Notice
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS & CLASS MANAGEMENT TAB */}
      {adminTab === 'users' && (
        <div className="clay-card p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-slate-50">
                User & Class Management ({filteredUsers.length})
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-300">
                Add students or teachers, assign classes, or toggle account access.
              </p>
            </div>
            <Button
              type="button"
              leftIcon={UserPlus}
              onClick={() => {
                setUserFormError('');
                setShowAddUser(true);
              }}
              className="min-h-[44px]"
            >
              + Add Student / Teacher
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8 relative">
              <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by name, roll no, class, or email..."
                className="w-full min-h-[44px] pl-10 pr-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-[#F4F6F9] dark:bg-slate-900 text-xs sm:text-sm"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
              className="sm:col-span-4 min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-bold"
            >
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="admin">Admins</option>
              <option value="parent">Parents</option>
            </select>
          </div>

          <div className="space-y-2.5">
            {filteredUsers.map((acc) => {
              const isActive = acc.active !== false;
              const isSelf = acc.id === currentUser.id;
              return (
                <div
                  key={acc.id}
                  className="p-3.5 sm:p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-2xl bg-white dark:bg-slate-900 text-xl flex items-center justify-center shrink-0">
                      {acc.avatar}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-sm text-[#0F172A] dark:text-slate-50 truncate">
                          {acc.name}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200">
                          {acc.role}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-emerald-100 text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-200'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                          }`}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#475569] dark:text-slate-300 truncate">
                        {acc.className} {acc.rollNo ? `· ${acc.rollNo}` : ''} {acc.email ? `· ${acc.email}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {acc.role === 'student' && (
                      <select
                        value={acc.classId || 'cls-8a'}
                        aria-label={`Assign class for ${acc.name}`}
                        onChange={(e) => {
                          const cls = classes.find((c) => c.id === e.target.value);
                          if (cls) {
                            updateUserClasses?.(acc.id, {
                              classId: cls.id,
                              className: cls.name,
                              section: cls.section,
                            });
                          }
                        }}
                        className="min-h-[40px] px-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-semibold"
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}-{c.section}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => toggleUserActive?.(acc.id)}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                        isSelf
                          ? 'opacity-50 cursor-not-allowed bg-slate-200 dark:bg-slate-700 text-[#475569] dark:text-slate-300 border-transparent'
                          : isActive
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200 border-rose-200 dark:border-rose-800 hover:bg-rose-100'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-[#064E3B] dark:text-emerald-200 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {isSelf ? 'You' : isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ACADEMICS TAB */}
      {adminTab === 'academics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {classes.map((cls) => (
              <div key={cls.id} className="clay-card p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-extrabold text-base text-[#0F172A] dark:text-slate-50">
                    {cls.name}-{cls.section}
                  </span>
                  <span className="font-mono-data text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200">
                    {cls.code}
                  </span>
                </div>
                <div className="text-xs text-[#475569] dark:text-slate-300">{cls.room}</div>
                <div className="text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                  Teacher: {cls.classTeacher} · {cls.totalStudents} students
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {cls.subjects.map((sub) => (
                    <span
                      key={sub}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F4F6F9] dark:bg-slate-800 text-[#475569] dark:text-slate-300"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="clay-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50">
                Syllabus Progress ({completedUnits}/{syllabusUnits.length} units complete)
              </h2>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setCurrentView('materials')} className="min-h-[40px]">
                  Review Materials
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setCurrentView('virtual_labs')} className="min-h-[40px]">
                  Virtual Labs
                </Button>
              </div>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#059669] to-[#1D4ED8]"
                style={{
                  width: `${syllabusUnits.length ? Math.round((completedUnits / syllabusUnits.length) * 100) : 0}%`,
                }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {syllabusUnits.map((unit) => (
                <div
                  key={unit.id}
                  className="p-3 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#0F172A] dark:text-slate-50 truncate">{unit.title}</div>
                    <div className="text-[11px] text-[#475569] dark:text-slate-300">
                      {unit.className} · {unit.subject}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      unit.completed
                        ? 'bg-emerald-100 text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-200'
                        : 'bg-amber-100 text-[#7C2D12] dark:bg-amber-950 dark:text-amber-200'
                    }`}
                  >
                    {unit.completed ? 'Done' : 'In Progress'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* NOTICES & SCHOLARSHIPS TAB */}
      {adminTab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Notice Publisher */}
          <div className="lg:col-span-6 space-y-5">
            <div className="clay-card p-5 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
                <BellRing className="w-5 h-5 text-[#1D4ED8]" />
                {noticeForm.id ? 'Edit School Notice' : 'Publish School Notice'}
              </h2>
              <form onSubmit={handleSaveNotice} className="space-y-3 text-xs sm:text-sm">
                <input
                  type="text"
                  value={noticeForm.title}
                  onChange={(e) => {
                    setNoticeForm((prev) => ({ ...prev, title: e.target.value }));
                    if (noticeError) setNoticeError('');
                  }}
                  placeholder="Notice title (e.g. Science Fair on Saturday)"
                  className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="announcement">Announcement</option>
                    <option value="scholarship">Scholarship Alert</option>
                    <option value="exam">Exam Schedule</option>
                    <option value="event">School Event</option>
                  </select>
                  <select
                    value={noticeForm.audience}
                    onChange={(e) => setNoticeForm((prev) => ({ ...prev, audience: e.target.value }))}
                    className="min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="all">Students & Teachers</option>
                    <option value="students">Students Only</option>
                    <option value="teachers">Teachers Only</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={noticeForm.body}
                  onChange={(e) => {
                    setNoticeForm((prev) => ({ ...prev, body: e.target.value }));
                    if (noticeError) setNoticeError('');
                  }}
                  placeholder="Write the announcement clearly for students and families..."
                  className="w-full p-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                />
                <label className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noticeForm.pinned}
                    onChange={(e) => setNoticeForm((prev) => ({ ...prev, pinned: e.target.checked }))}
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  Pin to top of Student & Teacher feeds
                </label>
                {noticeError && (
                  <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {noticeError}
                  </p>
                )}
                <div className="flex gap-2">
                  {noticeForm.id && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        setNoticeForm({ id: null, title: '', body: '', category: 'announcement', audience: 'all', pinned: false })
                      }
                      className="min-h-[44px]"
                    >
                      Cancel Edit
                    </Button>
                  )}
                  <Button type="submit" fullWidth leftIcon={Plus} className="min-h-[44px]">
                    {noticeForm.id ? 'Update Notice' : 'Publish Notice'}
                  </Button>
                </div>
              </form>
            </div>

            <div className="clay-card p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#0F172A] dark:text-slate-50">
                Active Notices ({notices.length})
              </h3>
              <div className="space-y-2.5">
                {notices.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#0F172A] dark:text-slate-50">{n.title}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200">
                        {n.category}
                      </span>
                    </div>
                    <p className="text-[#475569] dark:text-slate-300 leading-relaxed">{n.body}</p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono-data text-[10px] text-[#475569] dark:text-slate-400">
                        {n.date} · {n.audience}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setNoticeForm({
                              id: n.id,
                              title: n.title,
                              body: n.body,
                              category: n.category || 'announcement',
                              audience: n.audience || 'all',
                              pinned: Boolean(n.pinned),
                            })
                          }
                          aria-label={`Edit notice ${n.title}`}
                          className="min-w-[36px] min-h-[36px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center text-[#1D4ED8] dark:text-blue-300"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNotice?.(n.id)}
                          aria-label={`Delete notice ${n.title}`}
                          className="min-w-[36px] min-h-[36px] rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-700 dark:text-rose-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Scholarships Publisher */}
          <div className="lg:col-span-6 space-y-5">
            <div className="clay-card p-5 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
                <Award className="w-5 h-5 text-[#C2410C]" /> Add Scholarship Alert
              </h2>
              <form onSubmit={handleAddScholarship} className="space-y-3 text-xs sm:text-sm">
                <input
                  type="text"
                  value={schForm.name}
                  onChange={(e) => {
                    setSchForm((prev) => ({ ...prev, name: e.target.value }));
                    if (schError) setSchError('');
                  }}
                  placeholder="Scholarship scheme name"
                  className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={schForm.organization}
                    onChange={(e) => setSchForm((prev) => ({ ...prev, organization: e.target.value }))}
                    placeholder="Department"
                    className="min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="text"
                    value={schForm.amount}
                    onChange={(e) => setSchForm((prev) => ({ ...prev, amount: e.target.value }))}
                    placeholder="₹12,000 / year"
                    className="min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={schForm.targetClasses}
                    onChange={(e) => setSchForm((prev) => ({ ...prev, targetClasses: e.target.value }))}
                    placeholder="Class 8 to 10"
                    className="min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="date"
                    value={schForm.deadline}
                    onChange={(e) => setSchForm((prev) => ({ ...prev, deadline: e.target.value }))}
                    className="min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-mono-data"
                  />
                </div>
                {schError && (
                  <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">{schError}</p>
                )}
                <Button type="submit" fullWidth leftIcon={Plus} className="min-h-[44px]">
                  Publish Scholarship Alert
                </Button>
              </form>
            </div>

            <div className="clay-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#0F172A] dark:text-slate-50">
                  Live Scholarships ({scholarships.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setCurrentView('scholarships')}
                  className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline"
                >
                  View Portal →
                </button>
              </div>
              <div className="space-y-2.5">
                {scholarships.map((s) => (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 text-xs flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#0F172A] dark:text-slate-50">{s.name}</div>
                      <div className="text-[11px] text-[#475569] dark:text-slate-300">
                        {s.amount} · {s.targetClasses} · Due {s.deadline}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteScholarship?.(s.id)}
                      aria-label={`Remove scholarship ${s.name}`}
                      className="min-w-[36px] min-h-[36px] rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-700 dark:text-rose-200 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCHOOL PROFILE & HELPLINE SETTINGS TAB */}
      {adminTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 clay-card p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-slate-50 flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#1D4ED8]" /> School Profile & Helpline Settings
            </h2>
            <p className="text-xs text-[#475569] dark:text-slate-300">
              Updates apply immediately across the footer, mobile menu, 404 page, and school headers.
            </p>
            <form onSubmit={handleSaveSettings} className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">School Name *</label>
                <input
                  type="text"
                  value={settingsDraft.schoolName}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, schoolName: e.target.value }))}
                  className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">District / Block</label>
                <input
                  type="text"
                  value={settingsDraft.district}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, district: e.target.value }))}
                  className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">
                    Helpline Phone (tel: target) *
                  </label>
                  <input
                    type="tel"
                    value={settingsDraft.helplinePhone}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, helplinePhone: e.target.value }))}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 font-mono-data"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">
                    Display Phone Label
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.helplineDisplay}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, helplineDisplay: e.target.value }))}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 font-mono-data"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">
                    Support Email (mailto: target) *
                  </label>
                  <input
                    type="email"
                    value={settingsDraft.supportEmail}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, supportEmail: e.target.value }))}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">
                    Low-Attendance Alert Threshold (%)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="95"
                    value={settingsDraft.attendanceThreshold}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, attendanceThreshold: e.target.value }))}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 font-mono-data font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">School Address</label>
                <input
                  type="text"
                  value={settingsDraft.address}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, address: e.target.value }))}
                  className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                />
              </div>
              {settingsError && (
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {settingsError}
                </p>
              )}
              <Button type="submit" size="md" leftIcon={Save} className="min-h-[46px]">
                Save School Settings
              </Button>
            </form>
          </div>

          <div className="lg:col-span-5 clay-card p-5 space-y-4">
            <h3 className="font-display font-bold text-base text-[#0F172A] dark:text-slate-50">
              Live Help Card Preview
            </h3>
            <div className="p-4 rounded-2xl bg-[#F4F6F9] dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 space-y-2.5 text-xs">
              <div className="font-display font-bold text-base text-[#0F172A] dark:text-slate-50">
                {settingsDraft.schoolName}
              </div>
              <div className="text-[#475569] dark:text-slate-300">{settingsDraft.district}</div>
              <div className="text-[#475569] dark:text-slate-300">{settingsDraft.address}</div>
              <div className="pt-2 space-y-2 font-semibold">
                <a
                  href={`tel:${settingsDraft.helplinePhone}`}
                  className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-300 hover:underline min-h-[36px]"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{settingsDraft.helplineDisplay || settingsDraft.helplinePhone}</span>
                </a>
                <a
                  href={`mailto:${settingsDraft.supportEmail}`}
                  className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-300 hover:underline break-all min-h-[36px]"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>{settingsDraft.supportEmail}</span>
                </a>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-[#064E3B] dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> Clickable on phones and desktop
              </div>
            </div>
          </div>
        </div>
      )}

      {/* + Add Student / Teacher Modal */}
      {showAddUser && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add student or teacher"
          onClick={() => setShowAddUser(false)}
        >
          <div
            className="clay-card ios-glass-strong w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 max-h-[90vh] overflow-y-auto space-y-4 vg-sheet-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-white/10 pb-3">
              <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-slate-50">
                Add Student / Teacher
              </h2>
              <button
                type="button"
                onClick={() => setShowAddUser(false)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Role</label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">4-Digit PIN</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={userForm.pinCode}
                    onChange={(e) =>
                      setUserForm((p) => ({ ...p, pinCode: e.target.value.replace(/\D/g, '').slice(0, 4) }))
                    }
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 font-mono-data text-center font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Full Name *</label>
                <input
                  type="text"
                  value={userForm.name}
                  onChange={(e) => {
                    setUserForm((p) => ({ ...p, name: e.target.value }));
                    if (userFormError) setUserFormError('');
                  }}
                  placeholder={userForm.role === 'teacher' ? 'e.g. Suresh Kulkarni' : 'e.g. Kavya Nair'}
                  className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                />
              </div>

              {userForm.role === 'student' ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Class</label>
                    <select
                      value={userForm.className}
                      onChange={(e) => setUserForm((p) => ({ ...p, className: e.target.value }))}
                      className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                    >
                      {['Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Section</label>
                    <select
                      value={userForm.section}
                      onChange={(e) => setUserForm((p) => ({ ...p, section: e.target.value }))}
                      className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                    >
                      {['A', 'B', 'C'].map((sec) => (
                        <option key={sec} value={sec}>Section {sec}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Designation / Subject</label>
                  <input
                    type="text"
                    value={userForm.designation}
                    onChange={(e) => setUserForm((p) => ({ ...p, designation: e.target.value }))}
                    placeholder="e.g. Science & Mathematics Teacher"
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Phone</label>
                  <input
                    type="tel"
                    value={userForm.phone}
                    onChange={(e) => setUserForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 98450 43210"
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 font-mono-data"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#0F172A] dark:text-slate-100">Email</label>
                  <input
                    type="email"
                    value={userForm.email}
                    onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="name@ghs-rampur01.edu.in"
                    className="w-full min-h-[44px] px-3 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>

              {userFormError && (
                <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 text-xs font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{userFormError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setShowAddUser(false)} className="min-h-[44px]">
                  Cancel
                </Button>
                <Button type="submit" leftIcon={UserPlus} className="min-h-[44px]">
                  Create Account
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
