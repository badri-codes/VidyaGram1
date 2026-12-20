const DOUBTS_VIEWS = new Set(['doubts_ai', 'student_ai', 'teacher_ai', 'doubts']);
const MORE_VIEWS = new Set([
  'more', 'learn', 'recordings', 'materials', 'quizzes', 'library',
  'attendance', 'marks', 'scholarships', 'leaderboard', 'feedback', 'profile',
]);

export const VIEW_PATHS = {
  dashboard: '/dashboard',
  teacher: '/teacher',
  teacher_students: '/teacher/students',
  parent: '/parent',
  admin: '/admin',
  login: '/login',
  virtual_labs: '/virtual-labs',
  downloads: '/downloads',
  doubts: '/doubts',
  learn: '/learn',
  live_classes: '/live-classes',
  attendance: '/attendance',
  marks: '/marks',
  scholarships: '/scholarships',
  leaderboard: '/leaderboard',
  feedback: '/feedback',
  profile: '/profile',
  not_found: '/404',
};

const VIEW_TITLES = {
  dashboard: 'Home',
  teacher: 'Teacher Dashboard',
  teacher_students: 'Students Directory',
  parent: 'Parent Portal',
  admin: 'Admin Console',
  login: 'Sign In',
  virtual_labs: 'Virtual Labs',
  not_found: 'Page Not Found',
};

export const ROUTE_META = Object.fromEntries(
  Object.entries(VIEW_PATHS).map(([view, path]) => [view, {
    path,
    title: VIEW_TITLES[view] || view.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
    description: `VidyaGram ${VIEW_TITLES[view] || view.replaceAll('_', ' ')}.`,
  }])
);

export const getRoleHomePath = (role) => {
  if (role === 'teacher') return '/teacher';
  if (role === 'admin') return '/admin';
  if (role === 'parent') return '/parent';
  return '/dashboard';
};

export const parseTeacherStudentPath = (pathname) => {
  const match = pathname.match(/^\/teacher\/students\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
};

export const resolvePathToView = (pathname) => {
  if (pathname === '/teacher/students' || parseTeacherStudentPath(pathname)) return 'teacher_students';
  return Object.keys(VIEW_PATHS).find((key) => VIEW_PATHS[key] === pathname)
    || (pathname === '/' ? 'dashboard' : 'not_found');
};

export const getNavItemsForRole = (role) => {
  if (role === 'parent') return ['overview', 'attendance', 'marks', 'notices'];
  if (role === 'teacher') return ['overview', 'students', 'attendance', 'doubts', 'more'];
  if (role === 'admin') return ['overview', 'users', 'academics', 'notices', 'settings'];
  return ['dashboard', 'virtual_labs', 'doubts_ai', 'downloads', 'more'];
};

export const getActiveHub = (currentView, activeRole, teacherTab, adminTab) => {
  if (activeRole === 'teacher' && teacherTab) return teacherTab;
  if (activeRole === 'admin' && adminTab) return adminTab;
  if (DOUBTS_VIEWS.has(currentView)) return 'doubts_ai';
  if (MORE_VIEWS.has(currentView)) return 'more';
  if (currentView === 'virtual_labs') return 'virtual_labs';
  if (currentView === 'downloads') return 'downloads';
  return 'dashboard';
};
