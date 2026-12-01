// VidyaGram - Unified Multi-Account Application Context & Reactive State Engine
// Created by Team AROHA

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { StorageKeys, getItem, setItem } from '../services/storage';
import { getTranslation } from '../services/i18n';
import {
  INITIAL_ACCOUNTS,
  INITIAL_ACCOUNT_DATA,
  INITIAL_CLASSES,
  INITIAL_LIVE_SESSIONS,
  INITIAL_RECORDINGS,
  INITIAL_MATERIALS,
  INITIAL_QUIZZES,
  INITIAL_DOUBTS,
  INITIAL_SCHOLARSHIPS,
  INITIAL_LIBRARY_BOOKS,
} from '../data/demoAccounts';

const AppContext = createContext();

const DEFAULT_STUDENT_DATA = (name = 'Student', className = 'Class 8') => ({
  continueLesson: {
    id: `lesson-${Date.now()}`,
    subject: 'Mathematics',
    title: 'Fractions: Comparing & Ordering',
    chapter: `${className} · Chapter 2`,
    size: '2.8 MB',
    duration: '10 min',
    progress: 25,
    summary: 'Visual step-by-step lesson on comparing fractions with everyday examples.',
    keyPoints: [
      'Compare numerators directly when denominators match.',
      'Use common denominators to compare unlike fractions.',
    ],
  },
  subjects: [
    { id: 'math', name: 'Mathematics', chapter: 'Numbers & Fractions', progress: 40, color: 'blue', icon: '📐', lessonsDone: 4, totalLessons: 10 },
    { id: 'sci', name: 'Science / EVS', chapter: 'Plants, Force & Matter', progress: 35, color: 'sage', icon: '🔬', lessonsDone: 3, totalLessons: 9 },
    { id: 'eng', name: 'English', chapter: 'Reading & Grammar', progress: 50, color: 'lavender', icon: '📖', lessonsDone: 5, totalLessons: 10 },
    { id: 'hin', name: 'Hindi', chapter: 'कहानी और व्याकरण', progress: 45, color: 'amber', icon: '✏️', lessonsDone: 4, totalLessons: 9 },
  ],
  attendanceRecords: [
    { date: '2026-11-26', status: 'present', remarks: 'Joined VidyaGram' },
    { date: '2026-11-25', status: 'present', remarks: 'On time' },
    { date: '2026-11-24', status: 'present', remarks: 'On time' },
  ],
  quizAttempts: [],
  studentMarks: [
    { subject: 'Mathematics', ut1: 20, midterm: 64, maxMarks: 80, grade: 'A', teacher: 'Meera Iyer' },
    { subject: 'Science / EVS', ut1: 21, midterm: 66, maxMarks: 80, grade: 'A', teacher: 'Meera Iyer' },
    { subject: 'English', ut1: 19, midterm: 60, maxMarks: 80, grade: 'B+', teacher: 'Smt. Anitha Kumar' },
  ],
  downloads: [
    {
      id: `down-${Date.now()}`,
      title: `${name} • Starter Offline Revision Pack`,
      subject: 'Mathematics',
      type: 'Lesson Pack',
      size: '2.8 MB',
      sizeMB: 2.8,
      savedAt: new Date().toISOString().split('T')[0],
      offlineAvailable: true,
      completed: false,
    },
  ],
  notifications: [
    {
      id: `notif-${Date.now()}`,
      title: `Welcome to VidyaGram, ${name}!`,
      body: 'Your offline-ready lessons and quizzes are ready on this shared phone.',
      type: 'announcement',
      read: false,
      timestamp: 'Just now',
    },
  ],
  badges: [
    { id: `b-${Date.now()}`, name: 'First Step', icon: '🌟', description: 'Created your personal learning profile', earnedDate: new Date().toISOString().split('T')[0] },
  ],
  completedLabs: [],
});

const parseSizeMB = (sizeStr, numericVal) => {
  if (typeof numericVal === 'number' && !Number.isNaN(numericVal)) return numericVal;
  if (!sizeStr) return 1.5;
  const num = parseFloat(String(sizeStr));
  if (Number.isNaN(num)) return 1.5;
  if (String(sizeStr).toUpperCase().includes('KB')) return Number((num / 1024).toFixed(2));
  return num;
};

export const AppProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    window.location.pathname !== '/login' && getItem(StorageKeys.AUTH_SESSION, false) === true
  );
  const [isSwitchingAccount, setIsSwitchingAccount] = useState(false);
  const [language, setLanguage] = useState(() => getItem(StorageKeys.CURRENT_LANG, 'en'));
  const [theme, setTheme] = useState(() => getItem(StorageKeys.THEME, null) || (
    typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  ));
  const [lowDataMode, setLowDataMode] = useState(() => getItem(StorageKeys.LOW_DATA_MODE, false));
  const [simulateOffline, setSimulateOffline] = useState(() => getItem(StorageKeys.SIMULATE_OFFLINE, false));
  const [attendanceThreshold, setAttendanceThreshold] = useState(() => getItem(StorageKeys.ATTENDANCE_THRESHOLD, 75));
  const [leaderboardEnabled, setLeaderboardEnabled] = useState(() => getItem(StorageKeys.LEADERBOARD_ENABLED, true));

  // Multi-Account Store (persisted to localStorage)
  const [accounts, setAccounts] = useState(() => getItem(StorageKeys.ACCOUNTS, INITIAL_ACCOUNTS));
  const [activeAccountId, setActiveAccountId] = useState(() => getItem(StorageKeys.ACTIVE_ACCOUNT_ID, 'acc-aarav'));
  const [accountDataMap, setAccountDataMap] = useState(() => getItem(StorageKeys.ACCOUNT_DATA, INITIAL_ACCOUNT_DATA));

  // Shared School Stores
  const [classes, setClasses] = useState(() => getItem(StorageKeys.CLASSES, INITIAL_CLASSES));
  const [liveSessions, setLiveSessions] = useState(() => getItem(StorageKeys.LIVE_SESSIONS, INITIAL_LIVE_SESSIONS));
  const [recordings, setRecordings] = useState(() => getItem(StorageKeys.RECORDINGS, INITIAL_RECORDINGS));
  const [materials, setMaterials] = useState(() => getItem(StorageKeys.MATERIALS, INITIAL_MATERIALS));
  const [quizzes, setQuizzes] = useState(() => getItem(StorageKeys.QUIZZES, INITIAL_QUIZZES));
  const [doubts, setDoubts] = useState(() => getItem(StorageKeys.DOUBTS, INITIAL_DOUBTS));
  const [scholarships, setScholarships] = useState(() => getItem(StorageKeys.SCHOLARSHIPS, INITIAL_SCHOLARSHIPS));
  const [feedbacks, setFeedbacks] = useState(() => getItem(StorageKeys.FEEDBACK, [
    {
      id: 'fb-01',
      author: 'Ramesh Sharma (Parent)',
      role: 'parent',
      category: 'Suggestion',
      message: 'Offline audio lessons help both Aarav and Ananya revise on our single shared phone without burning data.',
      status: 'In Review',
      submittedAt: '2026-11-24',
    },
  ]));
  const [libraryBooks] = useState(() => getItem(StorageKeys.LIBRARY_BOOKS, INITIAL_LIBRARY_BOOKS));

  // Navigation State: 5 primary hubs + sub-tabs + backward-compatible currentView
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [viewHistory, setViewHistory] = useState([]);
  const [learnTab, setLearnTab] = useState('subjects'); // 'subjects' | 'recordings' | 'materials' | 'quizzes' | 'labs' | 'library'
  const [doubtsTab, setDoubtsTab] = useState('ai'); // 'ai' | 'doubts'
  const [selectedLabId, setSelectedLabId] = useState(null);
  const [activeLessonModal, setActiveLessonModal] = useState(null);

  useEffect(() => { setItem(StorageKeys.AUTH_SESSION, isAuthenticated); }, [isAuthenticated]);
  useEffect(() => {
    const targetPath = isAuthenticated ? '/' : '/login';
    if (window.location.pathname !== targetPath) window.history.replaceState({}, '', targetPath);
  }, [isAuthenticated]);

  // Sync persistent state
  useEffect(() => { setItem(StorageKeys.CURRENT_LANG, language); }, [language]);
  useEffect(() => { setItem(StorageKeys.THEME, theme); }, [theme]);
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  useEffect(() => { setItem(StorageKeys.LOW_DATA_MODE, lowDataMode); }, [lowDataMode]);
  useEffect(() => { setItem(StorageKeys.SIMULATE_OFFLINE, simulateOffline); }, [simulateOffline]);
  useEffect(() => { setItem(StorageKeys.ATTENDANCE_THRESHOLD, attendanceThreshold); }, [attendanceThreshold]);
  useEffect(() => { setItem(StorageKeys.ACCOUNTS, accounts); }, [accounts]);
  useEffect(() => { setItem(StorageKeys.ACTIVE_ACCOUNT_ID, activeAccountId); }, [activeAccountId]);
  useEffect(() => { setItem(StorageKeys.ACCOUNT_DATA, accountDataMap); }, [accountDataMap]);
  useEffect(() => { setItem(StorageKeys.CLASSES, classes); }, [classes]);
  useEffect(() => { setItem(StorageKeys.LIVE_SESSIONS, liveSessions); }, [liveSessions]);
  useEffect(() => { setItem(StorageKeys.RECORDINGS, recordings); }, [recordings]);
  useEffect(() => { setItem(StorageKeys.MATERIALS, materials); }, [materials]);
  useEffect(() => { setItem(StorageKeys.QUIZZES, quizzes); }, [quizzes]);
  useEffect(() => { setItem(StorageKeys.DOUBTS, doubts); }, [doubts]);
  useEffect(() => { setItem(StorageKeys.SCHOLARSHIPS, scholarships); }, [scholarships]);
  useEffect(() => { setItem(StorageKeys.FEEDBACK, feedbacks); }, [feedbacks]);
  useEffect(() => { setItem(StorageKeys.LEADERBOARD_ENABLED, leaderboardEnabled); }, [leaderboardEnabled]);

  // Active Account & Role Resolution
  const currentUser = useMemo(() => {
    return accounts.find((a) => a.id === activeAccountId) || accounts[0] || INITIAL_ACCOUNTS[0];
  }, [accounts, activeAccountId]);

  const activeRole = currentUser.role || 'student';

  // For parent/teacher views, resolve the student profile whose data is inspected
  const inspectedStudentId = useMemo(() => {
    if (activeRole === 'student') return currentUser.id;
    if (activeRole === 'parent' && currentUser.linkedChildIds?.length) {
      return currentUser.linkedChildIds[0];
    }
    return 'acc-aarav';
  }, [activeRole, currentUser]);

  const activeStudentData = useMemo(() => {
    return accountDataMap[inspectedStudentId] || accountDataMap['acc-aarav'] || DEFAULT_STUDENT_DATA(currentUser.name, currentUser.className);
  }, [accountDataMap, inspectedStudentId, currentUser.name, currentUser.className]);

  const updateActiveStudentData = (updater) => {
    setAccountDataMap((prev) => {
      const existing = prev[inspectedStudentId] || DEFAULT_STUDENT_DATA(currentUser.name, currentUser.className);
      const next = typeof updater === 'function' ? updater(existing) : { ...existing, ...updater };
      return { ...prev, [inspectedStudentId]: next };
    });
  };

  // Account-derived collections
  const attendanceRecords = activeStudentData.attendanceRecords || [];
  const quizAttempts = activeStudentData.quizAttempts || [];
  const studentMarks = activeStudentData.studentMarks || [];
  const downloads = activeStudentData.downloads || [];
  const notifications = activeStudentData.notifications || [];
  const badges = activeStudentData.badges || [];
  const completedLabs = activeStudentData.completedLabs || [];
  const subjects = activeStudentData.subjects || [];
  const chapterStatusMap = activeStudentData.chapterStatusMap || {};
  const continueLesson = activeStudentData.continueLesson || DEFAULT_STUDENT_DATA().continueLesson;

  // Calculate attendance rate with 1 decimal precision when non-integer (e.g., 11/12 = 91.7%)
  const attendanceStats = useMemo(() => {
    if (!attendanceRecords.length) return { rate: 100, present: 0, absent: 0, total: 0, isLow: false };
    const presentCount = attendanceRecords.filter((r) => r.status === 'present').length;
    const rawPct = (presentCount / attendanceRecords.length) * 100;
    const rate = Number.isInteger(rawPct) ? rawPct : Number(rawPct.toFixed(1));
    return {
      rate,
      present: presentCount,
      absent: attendanceRecords.length - presentCount,
      total: attendanceRecords.length,
      isLow: rate < attendanceThreshold,
    };
  }, [attendanceRecords, attendanceThreshold]);

  // Scoped quizzes & materials per student class (Teachers/Parents see all)
  const scopedQuizzes = useMemo(() => {
    if (activeRole !== 'student' || !currentUser.classId) return quizzes;
    const matched = quizzes.filter((q) => !q.classId || q.classId === currentUser.classId);
    return matched.length ? matched : quizzes;
  }, [quizzes, activeRole, currentUser.classId]);

  // Translation helper
  const t = (key, fallback = '') => getTranslation(language, key, fallback);
  const toggleTheme = () => setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark');

  // Unified Navigation Helper (supports both 5-item hubs and legacy view IDs)
  const navigateTo = (viewId) => {
    if (viewId === 'dashboard') {
      setViewHistory([]);
      setCurrentView('dashboard');
      return;
    }
    if (currentView === 'dashboard') setViewHistory((history) => [...history, currentView]);
    if (viewId === 'learn') {
      setCurrentView('learn');
      return;
    }
    if (viewId === 'recordings' || viewId === 'materials' || viewId === 'quizzes' || viewId === 'virtual_labs' || viewId === 'library') {
      const tabMap = {
        recordings: 'recordings',
        materials: 'materials',
        quizzes: 'quizzes',
        virtual_labs: 'labs',
        library: 'library',
      };
      setLearnTab(tabMap[viewId]);
      setCurrentView(viewId);
      return;
    }
    if (viewId === 'doubts_ai' || viewId === 'student_ai' || viewId === 'teacher_ai' || viewId === 'doubts') {
      setDoubtsTab(viewId === 'doubts' ? 'doubts' : 'ai');
      setCurrentView(viewId);
      return;
    }
    setCurrentView(viewId);
  };

  const openSubject = (subjectId) => {
    setSelectedSubjectId(subjectId);
    setViewHistory((history) => [...history, currentView]);
    setCurrentView('subject_detail');
  };

  const goBack = () => {
    setViewHistory((history) => {
      if (!history.length) {
        setCurrentView('dashboard');
        return [];
      }
      const nextHistory = [...history];
      setCurrentView(nextHistory.pop());
      return nextHistory;
    });
  };
  const canGoBack = viewHistory.length > 0;

  const setChapterStatus = (subjectId, chapterId, status) => {
    if (!['completed', 'in_progress', 'upcoming'].includes(status)) return;
    updateActiveStudentData((prev) => ({
      ...prev,
      chapterStatusMap: {
        ...(prev.chapterStatusMap || {}),
        [subjectId]: { ...(prev.chapterStatusMap?.[subjectId] || {}), [chapterId]: status },
      },
    }));
  };

  // Switch active account cleanly
  const switchAccount = (accountId) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;
    setActiveAccountId(accountId);
    setViewHistory([]);
    setSelectedSubjectId(null);
    setCurrentView('dashboard');
    setIsAuthenticated(true);
    setIsSwitchingAccount(true);
    window.setTimeout(() => setIsSwitchingAccount(false), 360);
  };

  const verifyProfilePin = (accountId, pin) => {
    const account = accounts.find((acc) => acc.id === accountId);
    if (!account || pin !== (account.pinCode || '1234')) {
      return { success: false, message: 'Incorrect 4-digit PIN. Try 1234.' };
    }
    switchAccount(accountId);
    return { success: true };
  };

  const loginWithSchoolId = ({ schoolCode, rollOrPhone } = {}) => {
    const school = String(schoolCode || '').trim();
    const identifier = String(rollOrPhone || '').trim();
    if (!school || !identifier) return { success: false, message: 'Enter your school ID and roll number or phone.' };
    const normalizedSchool = school.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const isDemoSchool = normalizedSchool === 'GHSRAMPUR01';
    const normalizedIdentifier = identifier.replace(/\s/g, '').toLowerCase();
    let account = accounts.find((acc) =>
      [acc.rollNo, acc.phone].some((value) => value && String(value).replace(/\s/g, '').toLowerCase() === normalizedIdentifier)
    );
    if (!account && isDemoSchool) account = accounts.find((acc) => acc.id === 'acc-aarav');
    if (!account && isDemoSchool) {
      account = addAccount({
        name: `Student ${identifier}`,
        className: 'Class 8',
        school: 'GHS Rampur 01',
        role: 'student',
      });
      account = { ...account, rollNo: identifier };
      setAccounts((prev) => prev.map((acc) => acc.id === account.id ? account : acc));
    }
    if (!account) return { success: false, message: 'School ID not found.' };
    setActiveAccountId(account.id);
    setCurrentView('dashboard');
    setIsAuthenticated(true);
    setIsSwitchingAccount(true);
    window.setTimeout(() => setIsSwitchingAccount(false), 360);
    return { success: true, account };
  };

  const loginInstantDemo = () => {
    const account = accounts.find((acc) => acc.id === 'acc-aarav') || INITIAL_ACCOUNTS[0];
    setActiveAccountId(account.id);
    setCurrentView('dashboard');
    setIsAuthenticated(true);
    setIsSwitchingAccount(true);
    window.setTimeout(() => setIsSwitchingAccount(false), 360);
    return { success: true, account };
  };

  const signOut = () => {
    setIsAuthenticated(false);
    window.history.replaceState({}, '', '/login');
  };

  const markLabCompleted = (labId) => {
    updateActiveStudentData((prev) => {
      const labs = prev.completedLabs || [];
      let nextBadges = prev.badges || [];
      if (!nextBadges.some((badge) => badge.name === 'Lab Explorer')) {
        nextBadges = [
          { id: `badge-${Date.now()}`, name: 'Lab Explorer', icon: '🧪', description: 'Completed a Virtual Lab', earnedDate: new Date().toISOString().split('T')[0] },
          ...nextBadges,
        ];
      }
      return {
        ...prev,
        completedLabs: labs.includes(labId) ? labs : [...labs, labId],
        badges: nextBadges,
      };
    });
  };

  // Legacy role switcher compatibility
  const setActiveRole = (role) => {
    const matched = accounts.find((a) => a.role === role);
    if (matched) {
      switchAccount(matched.id);
    }
  };

  // Add New Account (Shared Smartphone "<15 seconds" flow)
  const addAccount = ({ name, className, section = 'A', school = 'GHS Rampur 01', avatar = '👦🏽', role = 'student', lockType = 'none', pinCode = '', pictureLock = '' }) => {
    const newId = `acc-${Date.now()}`;
    const classId = className.includes('5') ? 'cls-5b' : className.includes('9') ? 'cls-9b' : 'cls-8a';
    const newAccount = {
      id: newId,
      name: name.trim(),
      role,
      school: school.trim() || 'GHS Rampur 01',
      className: role === 'student' ? className : role === 'teacher' ? 'Teacher Mode' : 'Parent View',
      section: role === 'student' ? section : 'All',
      classId,
      rollNo: `${className.replace(/\D/g, '') || '08'}${section}-${Math.floor(10 + Math.random() * 25)}`,
      classCode: classId === 'cls-5b' ? 'VG-5B-EVS' : 'VG-8A-SCI',
      medium: 'English & Hindi Medium',
      focusArea: role === 'student' ? `${className} Core Subjects` : 'School Ecosystem',
      preferredLang: language,
      email: `${name.trim().toLowerCase().replace(/\s+/g, '.')}@ghs-rampur01.edu.in`,
      avatar,
      colorTheme: 'amber',
      streakDays: 1,
      totalPoints: 100,
      overallProgress: 25,
      lockType,
      pinCode,
      pictureLock,
      linkedChildIds: role === 'parent' ? ['acc-aarav', 'acc-ananya'] : undefined,
      designation: role === 'teacher' ? 'Subject Teacher' : undefined,
    };

    setAccounts((prev) => [...prev, newAccount]);
    if (role === 'student') {
      setAccountDataMap((prev) => ({
        ...prev,
        [newId]: DEFAULT_STUDENT_DATA(newAccount.name, newAccount.className),
      }));
    }
    setActiveAccountId(newId);
    setCurrentView('dashboard');
    setIsAuthenticated(true);
    setIsSwitchingAccount(true);
    window.setTimeout(() => setIsSwitchingAccount(false), 360);
    return newAccount;
  };

  const updateAccountLock = (accountId, lockConfig) => {
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === accountId ? { ...acc, ...lockConfig } : acc))
    );
  };

  const updateCurrentUserEmail = (email) => {
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === currentUser.id ? { ...acc, email } : acc))
    );
  };

  // Account-Scoped Mutators
  const setNotifications = (updater) => {
    updateActiveStudentData((prev) => ({
      ...prev,
      notifications: typeof updater === 'function' ? updater(prev.notifications || []) : updater,
    }));
  };

  const setStudentMarks = (updater) => {
    updateActiveStudentData((prev) => ({
      ...prev,
      studentMarks: typeof updater === 'function' ? updater(prev.studentMarks || []) : updater,
    }));
  };

  const setAttendanceRecords = (updater) => {
    updateActiveStudentData((prev) => ({
      ...prev,
      attendanceRecords: typeof updater === 'function' ? updater(prev.attendanceRecords || []) : updater,
    }));
  };

  const setDownloads = (updater) => {
    updateActiveStudentData((prev) => ({
      ...prev,
      downloads: typeof updater === 'function' ? updater(prev.downloads || []) : updater,
    }));
  };

  const addLiveSession = (session) => {
    const newSession = { id: `live-${Date.now()}`, ...session, status: 'upcoming' };
    setLiveSessions((prev) => [newSession, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `New Live Class: ${session.title}`,
        body: `Scheduled on ${session.date} at ${session.time}.`,
        type: 'class',
        read: false,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
  };

  const markAttendanceRecord = (date, status, remarks = '') => {
    const updated = [{ date, status, remarks }, ...attendanceRecords.filter((r) => r.date !== date)];
    setAttendanceRecords(updated);
    const present = updated.filter((r) => r.status === 'present').length;
    const rate = Math.round((present / updated.length) * 100);
    if (rate < attendanceThreshold) {
      setNotifications((prev) => [
        {
          id: `alert-${Date.now()}`,
          title: `Low Attendance Notice (${rate}%)`,
          body: `Attendance for ${currentUser.name} is ${rate}%, below the ${attendanceThreshold}% threshold.`,
          type: 'attendance_alert',
          read: false,
          timestamp: 'Just now',
        },
        ...prev,
      ]);
    }
  };

  const addDoubt = (doubt) => {
    const newDoubt = {
      id: `dbt-${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      classId: currentUser.classId || 'cls-8a',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'open',
      teacherReply: null,
      ...doubt,
    };
    setDoubts((prev) => [newDoubt, ...prev]);
  };

  const replyToDoubt = (doubtId, replyText) => {
    setDoubts((prev) =>
      prev.map((d) =>
        d.id === doubtId
          ? {
              ...d,
              status: 'resolved',
              teacherReply: {
                teacherName: activeRole === 'teacher' ? currentUser.name : 'Meera Iyer',
                text: replyText,
                repliedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
              },
            }
          : d
      )
    );
  };

  const submitQuizAttempt = (quizId, score, totalMarks) => {
    const pct = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
    const newAttempt = {
      quizId,
      score,
      totalMarks,
      percentage: pct,
      completedAt: new Date().toISOString().split('T')[0],
    };
    updateActiveStudentData((prev) => {
      const nextAttempts = [newAttempt, ...(prev.quizAttempts || []).filter((a) => a.quizId !== quizId)];
      let nextBadges = prev.badges || [];
      if (pct >= 80 && !nextBadges.some((b) => b.name === 'Quiz Whiz')) {
        nextBadges = [
          {
            id: `badge-${Date.now()}`,
            name: 'Quiz Whiz',
            icon: '🏆',
            description: `Scored ${pct}% on a quiz`,
            earnedDate: new Date().toISOString().split('T')[0],
          },
          ...nextBadges,
        ];
      }
      return {
        ...prev,
        quizAttempts: nextAttempts,
        badges: nextBadges,
      };
    });
  };

  const addDownload = (item) => {
    const sizeStr = item.size || item.fileSize || '1.8 MB';
    const sizeMB = parseSizeMB(sizeStr, item.sizeMB);
    updateActiveStudentData((prev) => {
      const existing = prev.downloads || [];
      if (existing.some((d) => d.title === item.title)) return prev;
      return {
        ...prev,
        downloads: [
          {
            id: `down-${Date.now()}`,
            title: item.title,
            subject: item.subject || 'General',
            type: item.type || 'Material',
            size: `${sizeMB.toFixed(1)} MB`,
            sizeMB,
            savedAt: new Date().toISOString().split('T')[0],
            offlineAvailable: true,
            completed: Boolean(item.completed),
          },
          ...existing,
        ],
      };
    });
  };

  const toggleDownloadCompleted = (id) => {
    setDownloads((prev) =>
      prev.map((d) => (d.id === id ? { ...d, completed: !d.completed } : d))
    );
  };

  const removeDownload = (id) => {
    setDownloads((prev) => prev.filter((d) => d.id !== id));
  };

  const clearCompletedDownloads = () => {
    setDownloads((prev) => prev.filter((d) => !d.completed));
  };

  const submitFeedback = (fb) => {
    setFeedbacks((prev) => [
      {
        id: `fb-${Date.now()}`,
        submittedAt: new Date().toISOString().split('T')[0],
        status: 'New',
        ...fb,
      },
      ...prev,
    ]);
  };

  const joinClass = (classCode) => {
    const matched = classes.find((c) => c.code.toUpperCase() === classCode.trim().toUpperCase());
    if (matched) {
      return {
        success: true,
        message: `Enrolled in ${matched.name} ${matched.section} (${matched.subjects.join(', ')})`,
      };
    }
    return { success: false, message: 'Invalid Class Code. Try VG-8A-SCI or VG-5B-EVS.' };
  };

  const markContinueLessonComplete = () => {
    updateActiveStudentData((prev) => ({
      ...prev,
      continueLesson: { ...prev.continueLesson, progress: 100 },
    }));
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        isSwitchingAccount,
        verifyProfilePin,
        loginWithSchoolId,
        loginInstantDemo,
        signOut,
        language,
        setLanguage,
        theme,
        setTheme,
        toggleTheme,
        accounts,
        activeAccountId,
        switchAccount,
        addAccount,
        updateAccountLock,
        updateCurrentUserEmail,
        accountDataMap,
        activeRole,
        setActiveRole,
        currentUser,
        users: {
          student: accounts.find((a) => a.id === activeAccountId && a.role === 'student') || accounts.find((a) => a.role === 'student') || INITIAL_ACCOUNTS[0],
          teacher: accounts.find((a) => a.role === 'teacher') || INITIAL_ACCOUNTS[2],
          parent: accounts.find((a) => a.role === 'parent') || INITIAL_ACCOUNTS[3],
        },
        lowDataMode,
        setLowDataMode,
        simulateOffline,
        setSimulateOffline,
        attendanceThreshold,
        setAttendanceThreshold,
        leaderboardEnabled,
        setLeaderboardEnabled,
        classes,
        setClasses,
        liveSessions,
        setLiveSessions,
        recordings,
        setRecordings,
        materials,
        setMaterials,
        quizzes: scopedQuizzes,
        allQuizzes: quizzes,
        setQuizzes,
        quizAttempts,
        attendanceRecords,
        setAttendanceRecords,
        attendanceStats,
        studentMarks,
        setStudentMarks,
        subjects,
        continueLesson,
        markContinueLessonComplete,
        doubts,
        setDoubts,
        scholarships,
        setScholarships,
        downloads,
        setDownloads,
        notifications,
        setNotifications,
        feedbacks,
        setFeedbacks,
        libraryBooks,
        badges,
        completedLabs,
        markLabCompleted,
        currentView,
        setCurrentView: navigateTo,
        selectedSubjectId,
        setSelectedSubjectId,
        openSubject,
        goBack,
        canGoBack,
        chapterStatusMap,
        setChapterStatus,
        learnTab,
        setLearnTab,
        doubtsTab,
        setDoubtsTab,
        selectedLabId,
        setSelectedLabId,
        activeLessonModal,
        setActiveLessonModal,
        t,
        addLiveSession,
        markAttendanceRecord,
        addDoubt,
        replyToDoubt,
        submitQuizAttempt,
        addDownload,
        toggleDownloadCompleted,
        removeDownload,
        clearCompletedDownloads,
        submitFeedback,
        joinClass,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
