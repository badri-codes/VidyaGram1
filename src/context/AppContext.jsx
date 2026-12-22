// VidyaGram - Unified Multi-Account Application Context & Reactive State Engine
// Created by Team AROHA

import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { StorageKeys, getItem, setItem } from '../services/storage';
import { getTranslation } from '../services/i18n';
import {
  fetchLocalState,
  syncLocalEndpoint,
  pushFullState,
  cancelPendingFullStatePush,
} from '../lib/localApi';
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
  INITIAL_SCHOOL_SETTINGS, INITIAL_HOMEWORK, INITIAL_NOTICES, INITIAL_SYLLABUS_UNITS,
  INITIAL_TEACHER_REMARKS,
} from '../data/demoAccounts';
import { parseTeacherStudentPath, resolvePathToView, ROUTE_META } from '../utils/navigation';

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
  const [colorTheme, setColorThemeState] = useState(() => {
    const saved = getItem(StorageKeys.COLOR_THEME, null);
    if (saved && ['true-black', 'clean-light', 'warm-chalk', 'deep-forest'].includes(saved)) {
      return saved;
    }
    return 'true-black';
  });
  const [theme, setTheme] = useState(() => {
    const savedColor = getItem(StorageKeys.COLOR_THEME, null);
    if (savedColor === 'clean-light' || savedColor === 'warm-chalk') return 'light';
    if (savedColor === 'true-black' || savedColor === 'deep-forest') return 'dark';
    return 'dark';
  });
  const setColorTheme = (next) => {
    if (!['true-black', 'clean-light', 'warm-chalk', 'deep-forest'].includes(next)) return;
    setColorThemeState(next);
    setTheme(next === 'clean-light' || next === 'warm-chalk' ? 'light' : 'dark');
  };
  const [lowDataMode, setLowDataMode] = useState(() => getItem(StorageKeys.LOW_DATA_MODE, false));
  const [simulateOffline, setSimulateOffline] = useState(() => getItem(StorageKeys.SIMULATE_OFFLINE, false));
  const [attendanceThreshold, setAttendanceThreshold] = useState(() => getItem(StorageKeys.ATTENDANCE_THRESHOLD, 75));
  const [leaderboardEnabled, setLeaderboardEnabled] = useState(() => getItem(StorageKeys.LEADERBOARD_ENABLED, true));
  const [storageMode, setStorageMode] = useState('local-storage');
  const storageModeRef = useRef('local-storage');
  const lastLocalMutationRef = useRef(0);
  const lastHydratedUpdatedAtRef = useRef(null);
  const isHydratingRef = useRef(false);
  const needsFullPushRef = useRef(false);
  const markOffline = useCallback(() => {
    if (storageModeRef.current !== 'local-storage') {
      storageModeRef.current = 'local-storage';
      setStorageMode('local-storage');
    }
  }, []);
  const markLocalMutation = useCallback((queueFullPush = false) => {
    lastLocalMutationRef.current = Date.now();
    if (queueFullPush) {
      needsFullPushRef.current = true;
    }
  }, []);
  const [toasts, setToasts] = useState([]);
  const showToast = (message, type = 'success', duration = 3200) => { const id = `toast-${Date.now()}-${Math.random()}`; setToasts((items) => [...items, { id, message, type }]); window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), duration); };
  const dismissToast = (id) => setToasts((items) => items.filter((item) => item.id !== id));

  // Multi-Account Store (persisted to localStorage)
  const [accounts, setAccounts] = useState(() => { const saved = getItem(StorageKeys.ACCOUNTS, INITIAL_ACCOUNTS); return INITIAL_ACCOUNTS.map((demo) => ({ ...demo, active: true, ...(saved.find((account) => account.id === demo.id) || {}) })).concat(saved.filter((account) => !INITIAL_ACCOUNTS.some((demo) => demo.id === account.id)).map((account) => ({ active: true, ...account }))); });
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
  const [schoolSettings, setSchoolSettings] = useState(() => getItem(StorageKeys.SCHOOL_SETTINGS, INITIAL_SCHOOL_SETTINGS));
  const [homework, setHomework] = useState(() => getItem(StorageKeys.HOMEWORK, INITIAL_HOMEWORK));
  const [notices, setNotices] = useState(() => getItem(StorageKeys.NOTICES, INITIAL_NOTICES));
  const [syllabusUnits, setSyllabusUnits] = useState(() => getItem(StorageKeys.SYLLABUS_UNITS, INITIAL_SYLLABUS_UNITS));
  const [teacherRemarks, setTeacherRemarks] = useState(() => getItem(StorageKeys.TEACHER_REMARKS, INITIAL_TEACHER_REMARKS));

  // Navigation State: 5 primary hubs + sub-tabs + backward-compatible currentView
  const [currentView, setCurrentView] = useState(() => {
    const path = window.location.pathname;
    const view = path === '/' ? 'dashboard' : resolvePathToView(path);
    return ['teacher', 'teacher_students', 'parent', 'admin'].includes(view) ? 'dashboard' : view;
  });
  const [teacherTab, setTeacherTab] = useState(() =>
    resolvePathToView(window.location.pathname) === 'teacher_students' ? 'students' : 'overview'
  );
  const [parentTab, setParentTab] = useState('overview');
  const [selectedStudentDetailId, setSelectedStudentDetailId] = useState(() =>
    parseTeacherStudentPath(window.location.pathname)
  );
  const [adminTab, setAdminTab] = useState('overview');
  const [isNotFound, setIsNotFound] = useState(() => !['/', '/login'].includes(window.location.pathname) && resolvePathToView(window.location.pathname) === 'not_found');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); const [infoModal, setInfoModal] = useState(null);
  const roleHomeView = 'dashboard'; const goToRoleHome = () => { setIsNotFound(false); navigateTo('dashboard'); };
  const openInfoModal = (type) => setInfoModal(type); const closeInfoModal = () => setInfoModal(null); const clearNotFound = () => setIsNotFound(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [viewHistory, setViewHistory] = useState([]);
  const [learnTab, setLearnTab] = useState('subjects'); // 'subjects' | 'recordings' | 'materials' | 'quizzes' | 'labs' | 'library'
  const [doubtsTab, setDoubtsTab] = useState('ai'); // 'ai' | 'doubts'
  const [selectedLabId, setSelectedLabId] = useState(null);
  const [activeLessonModal, setActiveLessonModal] = useState(null);

  useEffect(() => { setItem(StorageKeys.AUTH_SESSION, isAuthenticated); }, [isAuthenticated]);
  useEffect(() => {
    const onPop = () => {
      const path = window.location.pathname;
      const view = resolvePathToView(path);
      const detailId = parseTeacherStudentPath(path);
      if (view === 'not_found') {
        setIsNotFound(true);
      } else {
        setIsNotFound(false);
        if (view === 'teacher_students') {
          setCurrentView('dashboard');
          setTeacherTab('students');
          setSelectedStudentDetailId(detailId);
        } else if (view === 'parent') {
          setCurrentView('dashboard');
          setParentTab('overview');
        } else {
          setCurrentView(view === 'teacher' || view === 'admin' ? 'dashboard' : view);
        }
        if (view === 'teacher') setTeacherTab('overview');
        if (view === 'login') setIsAuthenticated(false);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Sync persistent state
  useEffect(() => {
    setItem(StorageKeys.CURRENT_LANG, language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = ['en', 'hi', 'kn'].includes(language) ? language : 'en';
    }
  }, [language]);
  useEffect(() => { setItem(StorageKeys.THEME, theme); }, [theme]);
  useEffect(() => { setItem(StorageKeys.COLOR_THEME, colorTheme); }, [colorTheme]);
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const isDark = colorTheme === 'true-black' || colorTheme === 'deep-forest';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-theme', colorTheme);
  }, [colorTheme]);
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
  useEffect(() => { setItem(StorageKeys.SCHOOL_SETTINGS, schoolSettings); }, [schoolSettings]);
  useEffect(() => { setItem(StorageKeys.HOMEWORK, homework); }, [homework]);
  useEffect(() => { setItem(StorageKeys.NOTICES, notices); }, [notices]);
  useEffect(() => { setItem(StorageKeys.SYLLABUS_UNITS, syllabusUnits); }, [syllabusUnits]);
  useEffect(() => { setItem(StorageKeys.TEACHER_REMARKS, teacherRemarks); }, [teacherRemarks]);

  const hydrateFromServer = useCallback((snapshot) => {
    if (!snapshot || typeof snapshot !== 'object') return;
    const remoteUpdatedAt = snapshot.meta?.updatedAt || null;
    if (remoteUpdatedAt && remoteUpdatedAt === lastHydratedUpdatedAtRef.current) {
      return;
    }
    isHydratingRef.current = true;
    lastHydratedUpdatedAtRef.current = remoteUpdatedAt;
    if (Array.isArray(snapshot.accounts) && snapshot.accounts.length > 0) {
      setAccounts(snapshot.accounts.map((account) => ({ active: true, ...account })));
    }
    if (snapshot.accountDataMap && typeof snapshot.accountDataMap === 'object') {
      setAccountDataMap(snapshot.accountDataMap);
    }
    if (Array.isArray(snapshot.classes)) setClasses(snapshot.classes);
    if (Array.isArray(snapshot.liveSessions)) setLiveSessions(snapshot.liveSessions);
    if (Array.isArray(snapshot.recordings)) setRecordings(snapshot.recordings);
    if (Array.isArray(snapshot.materials)) setMaterials(snapshot.materials);
    if (Array.isArray(snapshot.quizzes)) setQuizzes(snapshot.quizzes);
    if (Array.isArray(snapshot.doubts)) setDoubts(snapshot.doubts);
    if (Array.isArray(snapshot.scholarships)) setScholarships(snapshot.scholarships);
    if (Array.isArray(snapshot.feedbacks)) setFeedbacks(snapshot.feedbacks);
    if (snapshot.schoolSettings && typeof snapshot.schoolSettings === 'object') {
      setSchoolSettings(snapshot.schoolSettings);
    }
    if (typeof snapshot.attendanceThreshold === 'number' && Number.isFinite(snapshot.attendanceThreshold)) {
      setAttendanceThreshold(snapshot.attendanceThreshold);
    }
    if (typeof snapshot.leaderboardEnabled === 'boolean') {
      setLeaderboardEnabled(snapshot.leaderboardEnabled);
    }
    if (Array.isArray(snapshot.homework)) setHomework(snapshot.homework);
    if (Array.isArray(snapshot.notices)) setNotices(snapshot.notices);
    if (Array.isArray(snapshot.syllabusUnits)) setSyllabusUnits(snapshot.syllabusUnits);
    if (Array.isArray(snapshot.teacherRemarks)) setTeacherRemarks(snapshot.teacherRemarks);
  }, []);

  // Initial local SQLite detection & hydration (silent fallback to localStorage offline / on Vercel)
  useEffect(() => {
    let active = true;
    fetchLocalState().then((snapshot) => {
      if (!active || !snapshot) return;
      storageModeRef.current = 'local-sqlite';
      setStorageMode('local-sqlite');
      hydrateFromServer(snapshot);
    });
    return () => {
      active = false;
      cancelPendingFullStatePush();
    };
  }, [hydrateFromServer]);

  // Gentle live multi-device sync when local SQLite backend is active
  useEffect(() => {
    if (storageMode !== 'local-sqlite') return undefined;
    let cancelled = false;
    const pollState = () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      if (Date.now() - lastLocalMutationRef.current < 1500) return;
      fetchLocalState().then((snapshot) => {
        if (cancelled) return;
        if (!snapshot) {
          markOffline();
          return;
        }
        if (Date.now() - lastLocalMutationRef.current < 1500) return;
        hydrateFromServer(snapshot);
      });
    };
    const interval = window.setInterval(pollState, 8000);
    const onFocus = () => pollState();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') pollState();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [storageMode, hydrateFromServer, markOffline]);

  // Debounced full-state fallback sync for multi-collection edits (never echoes initial hydration)
  useEffect(() => {
    if (isHydratingRef.current) {
      isHydratingRef.current = false;
      return;
    }
    if (storageModeRef.current !== 'local-sqlite' || !needsFullPushRef.current) {
      return;
    }
    needsFullPushRef.current = false;
    pushFullState(
      {
        accounts,
        accountDataMap,
        classes,
        liveSessions,
        recordings,
        materials,
        quizzes,
        doubts,
        scholarships,
        feedbacks,
        libraryBooks,
        schoolSettings,
        attendanceThreshold,
        leaderboardEnabled,
        homework,
        notices,
        syllabusUnits,
        teacherRemarks,
      },
      { onOffline: markOffline }
    );
  }, [
    accounts,
    accountDataMap,
    classes,
    liveSessions,
    recordings,
    materials,
    quizzes,
    doubts,
    scholarships,
    feedbacks,
    libraryBooks,
    schoolSettings,
    attendanceThreshold,
    leaderboardEnabled,
    homework,
    notices,
    syllabusUnits,
    teacherRemarks,
    markOffline,
  ]);

  // Active Account & Role Resolution
  const currentUser = useMemo(() => {
    return accounts.find((a) => a.id === activeAccountId) || accounts[0] || INITIAL_ACCOUNTS[0];
  }, [accounts, activeAccountId]);

  const activeRole = currentUser.role || 'student';

  // Route-aware History API URL sync + dynamic document title & meta description
  useEffect(() => {
    let route = '/login';
    if (isNotFound) {
      route = '/404';
    } else if (isAuthenticated) {
      if (activeRole === 'parent') {
        route = '/parent';
      } else if (activeRole === 'admin') {
        route = '/admin';
      } else if (activeRole === 'teacher' && currentView === 'dashboard' && teacherTab === 'students') {
        route = selectedStudentDetailId
          ? `/teacher/students/${encodeURIComponent(selectedStudentDetailId)}`
          : '/teacher/students';
      } else if (activeRole === 'teacher' && currentView === 'dashboard') {
        route = '/teacher';
      } else if (activeRole === 'student' && currentView === 'dashboard') {
        route = '/dashboard';
      } else {
        route = ROUTE_META[currentView]?.path || '/404';
      }
    }
    if (window.location.pathname !== route) {
      window.history.pushState({}, '', route);
    }
    const routeView = isNotFound
      ? 'not_found'
      : !isAuthenticated
        ? 'login'
        : currentView === 'dashboard' && activeRole === 'teacher'
          ? 'teacher'
          : currentView === 'dashboard' && activeRole === 'admin'
            ? 'admin'
            : currentView === 'dashboard' && activeRole === 'parent'
              ? 'parent'
              : currentView;
    const meta = ROUTE_META[routeView] || ROUTE_META.not_found;
    document.title = `${meta.title} | VidyaGram`;
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.appendChild(description);
    }
    description.content = meta.description;
  }, [isAuthenticated, currentView, activeAccountId, activeRole, isNotFound, teacherTab, parentTab, selectedStudentDetailId]);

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
  const toggleTheme = () => {
    setColorThemeState((current) => {
      const next = current === 'true-black' || current === 'deep-forest' ? 'clean-light' : 'true-black';
      setTheme(next === 'clean-light' ? 'light' : 'dark');
      return next;
    });
  };

  // Unified Navigation Helper (supports both 5-item hubs and legacy view IDs)
  const navigateTo = (viewId) => {
    if (activeRole === 'student' && viewId === 'live_classes') {
      viewId = 'dashboard';
    }
    const parentRestrictedViews = [
      'learn', 'virtual_labs', 'downloads', 'doubts_ai', 'student_ai',
      'quizzes', 'recordings', 'materials', 'library', 'live_classes',
    ];
    if (activeRole === 'parent' && parentRestrictedViews.includes(viewId)) {
      viewId = 'dashboard';
    }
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

  const addTeacherRemark = (studentId, text, category = 'general') => {
    const cleanedText = String(text || '').trim();
    if (!cleanedText) {
      return { success: false, message: 'Remark text is required.' };
    }
    const remark = {
      id: `remark-${Date.now()}`,
      studentId,
      teacherName: currentUser.name,
      text: cleanedText,
      date: new Date().toISOString().slice(0, 10),
      category,
    };
    setTeacherRemarks((previous) => [remark, ...previous]);
    const studentAccount = accounts.find((account) => account.id === studentId);
    if (studentAccount && accountDataMap[studentId]) {
      setAccountDataMap((previous) => ({
        ...previous,
        [studentId]: {
          ...previous[studentId],
          notifications: [
            {
              id: `notif-remark-${Date.now()}`,
              title: 'A teacher shared a remark',
              body: cleanedText,
              type: 'announcement',
              read: false,
              timestamp: 'Just now',
            },
            ...(previous[studentId].notifications || []),
          ],
        },
      }));
    }
    markLocalMutation(Boolean(studentAccount && accountDataMap[studentId]));
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint(
        'POST',
        '/api/local/remarks',
        { ...remark, teacherId: currentUser.id },
        { onOffline: markOffline }
      );
    }
    showToast('Remark saved and shared with parent.');
    return { success: true, remark };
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
    markLocalMutation(true);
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
    if (target.active === false) { showToast('This account is deactivated.', 'error'); return; }
    setActiveAccountId(accountId);
    setViewHistory([]);
    setSelectedSubjectId(null);
    setCurrentView('dashboard');
    setIsAuthenticated(true);
    setIsSwitchingAccount(true);
    window.setTimeout(() => setIsSwitchingAccount(false), 360);
    showToast(`Signed in as ${target.name}.`);
  };

  const verifyProfilePin = (accountId, pin) => {
    const account = accounts.find((acc) => acc.id === accountId);
    if (account?.active === false) return { success: false, message: 'This account is deactivated. Contact the school administrator.' };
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
    showToast(`Signed in as ${account.name}.`);
    return { success: true, account };
  };

  const loginInstantDemo = () => {
    const account = accounts.find((acc) => acc.id === 'acc-aarav') || INITIAL_ACCOUNTS[0];
    setActiveAccountId(account.id);
    setCurrentView('dashboard');
    setIsAuthenticated(true);
    setIsSwitchingAccount(true);
    window.setTimeout(() => setIsSwitchingAccount(false), 360);
    showToast(`Signed in as ${account.name}.`);
    return { success: true, account };
  };

  const signOut = () => {
    setIsAuthenticated(false);
    window.history.replaceState({}, '', '/login');
    showToast('You have signed out.');
  };

  const markLabCompleted = (labId) => {
    markLocalMutation(false);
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
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint(
        'POST',
        '/api/local/progress',
        {
          profileId: inspectedStudentId,
          itemType: 'lab',
          itemId: labId,
          completed: true,
          progressPct: 100,
          data: { id: labId },
        },
        { onOffline: markOffline }
      );
    }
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
      totalPoints: 100,
      overallProgress: 25,
      lockType,
      pinCode,
      pictureLock,
      active: true,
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
    markLocalMutation(role === 'student');
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint('POST', '/api/local/profiles', newAccount, { onOffline: markOffline });
    }
    setActiveAccountId(newId);
    setCurrentView('dashboard');
    setIsAuthenticated(true);
    setIsSwitchingAccount(true);
    window.setTimeout(() => setIsSwitchingAccount(false), 360);
    showToast(`Signed in as ${newAccount.name}.`);
    return newAccount;
  };

  const updateAccountLock = (accountId, lockConfig) => {
    markLocalMutation(true);
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === accountId ? { ...acc, ...lockConfig } : acc))
    );
  };

  const updateCurrentUserEmail = (email) => {
    markLocalMutation(true);
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === currentUser.id ? { ...acc, email } : acc))
    );
    showToast('Email address updated.');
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
    markLocalMutation(true);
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
    markLocalMutation(false);
    const updated = [{ date, status, remarks }, ...attendanceRecords.filter((r) => r.date !== date)];
    setAttendanceRecords(updated);
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint(
        'POST',
        '/api/local/attendance',
        { studentId: inspectedStudentId, date, status, markedBy: currentUser.name, remarks },
        { onOffline: markOffline }
      );
    }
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
    markLocalMutation(false);
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint('POST', '/api/local/doubts', newDoubt, { onOffline: markOffline });
    }
    showToast('Your doubt was sent.');
  };

  const replyToDoubt = (doubtId, replyText) => {
    const target = doubts.find((item) => item.id === doubtId);
    const repliedBy = activeRole === 'teacher' ? currentUser.name : 'Meera Iyer';
    const repliedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setDoubts((prev) =>
      prev.map((d) =>
        d.id === doubtId
          ? {
              ...d,
              status: 'resolved',
              teacherReply: {
                teacherName: repliedBy,
                text: replyText,
                repliedAt,
              },
            }
          : d
      )
    );
    if (target) notifyAccounts(accounts.filter((account) => account.id === target.studentId), 'Teacher replied to your doubt', replyText);
    markLocalMutation(Boolean(target));
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint(
        'PATCH',
        `/api/local/doubts/${encodeURIComponent(doubtId)}`,
        { reply: replyText, repliedBy, status: 'resolved', repliedAt },
        { onOffline: markOffline }
      );
    }
    showToast('Reply sent.');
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
    markLocalMutation(false);
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint(
        'POST',
        '/api/local/progress',
        {
          profileId: inspectedStudentId,
          itemType: 'quiz_attempt',
          itemId: quizId,
          completed: true,
          progressPct: pct,
          data: newAttempt,
        },
        { onOffline: markOffline }
      );
    }
  };

  const addDownload = (item) => {
    const sizeStr = item.size || item.fileSize || '1.8 MB';
    const sizeMB = parseSizeMB(sizeStr, item.sizeMB);
    markLocalMutation(true);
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
    markLocalMutation(true);
    setDownloads((prev) =>
      prev.map((d) => (d.id === id ? { ...d, completed: !d.completed } : d))
    );
  };

  const removeDownload = (id) => {
    markLocalMutation(true);
    setDownloads((prev) => prev.filter((d) => d.id !== id));
  };

  const clearCompletedDownloads = () => {
    markLocalMutation(true);
    setDownloads((prev) => prev.filter((d) => !d.completed));
    showToast('Completed downloads cleared.');
  };

  const submitFeedback = (fb) => {
    markLocalMutation(true);
    setFeedbacks((prev) => [
      {
        id: `fb-${Date.now()}`,
        submittedAt: new Date().toISOString().split('T')[0],
        status: 'New',
        ...fb,
      },
      ...prev,
    ]);
    showToast('Feedback submitted.');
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
    markLocalMutation(true);
    updateActiveStudentData((prev) => ({
      ...prev,
      continueLesson: { ...prev.continueLesson, progress: 100 },
    }));
    showToast('Lesson marked complete!');
  };

  const notifyAccounts = (matches, title, body) =>
    setAccountDataMap((prev) => {
      const next = { ...prev };
      matches.forEach((account) => {
        next[account.id] = {
          ...(next[account.id] || DEFAULT_STUDENT_DATA(account.name, account.className)),
          notifications: [
            {
              id: `notif-${Date.now()}-${account.id}`,
              title,
              body,
              type: 'announcement',
              read: false,
              timestamp: 'Just now',
            },
            ...(next[account.id]?.notifications || []),
          ],
        };
      });
      return next;
    });

  const saveClassAttendance = (classId, date, statusMap) => {
    const students = accounts.filter((a) => a.role === 'student' && a.classId === classId);
    markLocalMutation(true);
    setAccountDataMap((prev) => {
      const next = { ...prev };
      students.forEach((a) => {
        const status = statusMap[a.id];
        if (status) {
          next[a.id] = {
            ...(prev[a.id] || DEFAULT_STUDENT_DATA(a.name, a.className)),
            attendanceRecords: [
              { date, status, remarks: 'Teacher attendance' },
              ...(prev[a.id]?.attendanceRecords || []).filter((r) => r.date !== date),
            ],
            notifications: [
              {
                id: `notif-att-${Date.now()}-${a.id}`,
                title: 'Attendance updated',
                body: `Your attendance for ${date} was marked ${status}.`,
                type: 'announcement',
                read: false,
                timestamp: 'Just now',
              },
              ...(prev[a.id]?.notifications || []),
            ],
          };
        }
      });
      return next;
    });
    showToast(`Attendance saved for ${date}.`);
  };

  const assignHomework = (hw) => {
    if (!hw?.title?.trim() || !hw.classId) {
      showToast('Homework title and class are required.', 'error');
      return { success: false, message: 'Homework title and class are required.' };
    }
    const value = {
      ...hw,
      id: hw.id || `hw-${Date.now()}`,
      assignedBy: hw.assignedBy || currentUser.name,
      createdAt: hw.createdAt || new Date().toISOString().slice(0, 10),
      submissions: hw.submissions || {},
    };
    setHomework((prev) => [value, ...prev]);
    notifyAccounts(
      accounts.filter((a) => a.role === 'student' && a.classId === value.classId),
      'New homework assigned',
      value.title
    );
    markLocalMutation(true);
    showToast('Homework assigned to class.');
    return { success: true, homework: value };
  };

  const submitHomework = (hwId, studentId, score) => {
    markLocalMutation(true);
    setHomework((prev) =>
      prev.map((hw) =>
        hw.id === hwId
          ? {
              ...hw,
              submissions: {
                ...(hw.submissions || {}),
                [studentId]: {
                  status: 'submitted',
                  score,
                  submittedAt: new Date().toISOString().slice(0, 10),
                },
              },
            }
          : hw
      )
    );
    showToast('Homework submitted.');
  };

  const toggleSyllabusUnit = (unitId) => {
    const current = syllabusUnits.find((unit) => unit.id === unitId);
    const nextUnit = current
      ? { ...current, completed: !current.completed, updatedAt: new Date().toISOString().slice(0, 10) }
      : null;
    setSyllabusUnits((prev) =>
      prev.map((unit) =>
        unit.id === unitId
          ? (nextUnit || { ...unit, completed: !unit.completed, updatedAt: new Date().toISOString().slice(0, 10) })
          : unit
      )
    );
    markLocalMutation(false);
    if (nextUnit && storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint(
        'POST',
        '/api/local/progress',
        {
          profileId: 'school',
          itemType: 'syllabus',
          itemId: unitId,
          completed: nextUnit.completed,
          progressPct: nextUnit.completed ? 100 : 0,
          data: nextUnit,
        },
        { onOffline: markOffline }
      );
    }
    showToast('Syllabus progress updated.');
  };

  const publishNotice = (notice) => {
    const value = {
      ...notice,
      id: notice.id || `notice-${Date.now()}`,
      author: notice.author || currentUser.name,
      date: notice.date || new Date().toISOString().slice(0, 10),
    };
    setNotices((prev) => [value, ...prev]);
    notifyAccounts(
      accounts.filter((a) =>
        value.audience === 'all' ||
        (value.audience === 'students' ? a.role === 'student' : a.role === 'teacher')
      ),
      value.title,
      value.body
    );
    markLocalMutation(true);
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint('POST', '/api/local/notices', value, { onOffline: markOffline });
    }
    showToast('Notice published.');
  };

  const updateNotice = (id, patch) => {
    markLocalMutation(true);
    setNotices((prev) => prev.map((notice) => (notice.id === id ? { ...notice, ...patch } : notice)));
    showToast('Notice updated.');
  };

  const deleteNotice = (id) => {
    setNotices((prev) => prev.filter((notice) => notice.id !== id));
    markLocalMutation(false);
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint('DELETE', `/api/local/notices/${encodeURIComponent(id)}`, undefined, { onOffline: markOffline });
    }
    showToast('Notice deleted.');
  };

  const addOrUpdateScholarship = (sch) => {
    const value = { ...sch, id: sch.id || `sch-${Date.now()}` };
    setScholarships((prev) => [value, ...prev.filter((item) => item.id !== value.id)]);
    markLocalMutation(false);
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint('POST', '/api/local/scholarships', value, { onOffline: markOffline });
    }
    showToast('Scholarship saved.');
  };

  const deleteScholarship = (id) => {
    markLocalMutation(true);
    setScholarships((prev) => prev.filter((item) => item.id !== id));
    showToast('Scholarship deleted.');
  };

  const createSchoolUser = ({ name, role, className, section, phone, email, pinCode, designation } = {}) => {
    if (!name?.trim() || !role || !email || !phone || !pinCode) {
      return { success: false, message: 'Name, role, email, phone and 4-digit PIN are required.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, message: 'Enter a valid email address.' };
    }
    if (!/^\+?[\d ()-]{8,18}$/.test(phone)) {
      return { success: false, message: 'Enter a valid phone number.' };
    }
    if (!/^\d{4}$/.test(pinCode)) {
      return { success: false, message: 'PIN must be exactly 4 digits.' };
    }
    const classId = className?.includes('5') ? 'cls-5b' : className?.includes('9') ? 'cls-9b' : 'cls-8a';
    const account = {
      id: `acc-${Date.now()}`,
      name: name.trim(),
      role,
      className: role === 'student' ? className || 'Class 8' : role === 'admin' ? 'Admin Console' : 'Teacher Mode',
      section: role === 'student' ? section || 'A' : 'All',
      classId,
      rollNo: role === 'student' ? `${(className || '8').replace(/\D/g, '') || '08'}${section || 'A'}-${Math.floor(15 + Math.random() * 20)}` : undefined,
      school: schoolSettings.schoolName,
      phone: phone.trim(),
      email: email.trim(),
      pinCode,
      designation: role === 'teacher' ? designation || 'Subject Teacher' : role === 'admin' ? designation || 'School Admin' : undefined,
      focusArea: role === 'teacher' ? 'Teaching & Doubt Desk' : 'Core Subjects',
      lockType: 'none',
      active: true,
      avatar: role === 'teacher' ? '👩‍🏫' : role === 'admin' ? '👨🏽‍💼' : '🧑‍🎓',
      colorTheme: role === 'teacher' ? 'lavender' : 'cobalt',
    };
    setAccounts((prev) => [...prev, account]);
    if (role === 'student') {
      setAccountDataMap((prev) => ({ ...prev, [account.id]: DEFAULT_STUDENT_DATA(account.name, account.className) }));
    }
    markLocalMutation(role === 'student');
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint('POST', '/api/local/profiles', account, { onOffline: markOffline });
    }
    showToast(`${account.name} added to ${schoolSettings.schoolName}.`);
    return { success: true, message: 'School user created.', account };
  };

  const toggleUserActive = (accountId) => {
    if (accountId === currentUser.id) {
      showToast('You cannot deactivate your own account.', 'error');
      return false;
    }
    markLocalMutation(true);
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, active: a.active === false } : a)));
    showToast('Account status updated.');
    return true;
  };

  const updateUserClasses = (accountId, patch) => {
    markLocalMutation(true);
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, ...patch } : a)));
    showToast('User classes updated.');
  };

  const updateSchoolSettings = (patch) => {
    const merged = { ...schoolSettings, ...patch };
    const threshold = Number(merged.attendanceThreshold);
    if (!merged.schoolName?.trim()) {
      const message = 'School name is required.';
      showToast(message, 'error');
      return { success: false, message };
    }
    if (!/^\+?[\d ()-]{8,18}$/.test(merged.helplinePhone || '')) {
      const message = 'Enter a valid helpline phone number.';
      showToast(message, 'error');
      return { success: false, message };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(merged.supportEmail || '')) {
      const message = 'Enter a valid support email address.';
      showToast(message, 'error');
      return { success: false, message };
    }
    if (Number.isNaN(threshold) || threshold < 50 || threshold > 95) {
      const message = 'Attendance threshold must be between 50% and 95%.';
      showToast(message, 'error');
      return { success: false, message };
    }
    merged.attendanceThreshold = threshold;
    setSchoolSettings(merged);
    setAttendanceThreshold(threshold);
    markLocalMutation(false);
    if (storageModeRef.current === 'local-sqlite') {
      void syncLocalEndpoint(
        'PATCH',
        '/api/local/settings',
        { schoolSettings: merged, attendanceThreshold: threshold },
        { onOffline: markOffline }
      );
    }
    showToast('School settings saved.');
    return { success: true };
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        toasts, showToast, dismissToast,
        isSwitchingAccount,
        verifyProfilePin,
        loginWithSchoolId,
        loginInstantDemo,
        signOut,
        schoolSettings, homework, notices, syllabusUnits, teacherTab, setTeacherTab, adminTab, setAdminTab,
        storageMode,
        parentTab, setParentTab, selectedStudentDetailId, setSelectedStudentDetailId,
        teacherRemarks, addTeacherRemark,
        isNotFound, isMobileMenuOpen, setIsMobileMenuOpen, infoModal, openInfoModal, closeInfoModal, clearNotFound,
        roleHomeView, goToRoleHome, saveClassAttendance, assignHomework, submitHomework, toggleSyllabusUnit,
        publishNotice, updateNotice, deleteNotice, addOrUpdateScholarship, deleteScholarship, createSchoolUser, toggleUserActive, updateUserClasses, updateSchoolSettings,
        language,
        setLanguage,
        theme,
        setTheme,
        colorTheme,
        setColorTheme,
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
