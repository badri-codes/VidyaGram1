const DOUBTS_VIEWS = new Set(['doubts_ai', 'student_ai', 'teacher_ai', 'doubts']);
const MORE_VIEWS = new Set([
  'more', 'learn', 'recordings', 'materials', 'quizzes', 'library', 'live_classes',
  'attendance', 'marks', 'scholarships', 'leaderboard', 'feedback', 'profile',
]);

export const VIEW_PATHS = { dashboard: '/dashboard', teacher: '/teacher', admin: '/admin', login: '/login', virtual_labs: '/virtual-labs', downloads: '/downloads', doubts: '/doubts', learn: '/learn', live_classes: '/live-classes', attendance: '/attendance', marks: '/marks', scholarships: '/scholarships', leaderboard: '/leaderboard', feedback: '/feedback', profile: '/profile', not_found: '/404' };
export const ROUTE_META = Object.fromEntries(Object.entries(VIEW_PATHS).map(([view, path]) => [view, { path, title: ({ dashboard: 'Home', teacher: 'Teacher Dashboard', admin: 'Admin Console', login: 'Sign In', virtual_labs: 'Virtual Labs', not_found: 'Page Not Found' }[view] || view.replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())), description: `VidyaGram ${view.replaceAll('_', ' ')}.` }]));
export const getRoleHomePath = (role) => role === 'teacher' ? '/teacher' : role === 'admin' ? '/admin' : '/dashboard';
export const resolvePathToView = (pathname) => Object.keys(VIEW_PATHS).find((key) => VIEW_PATHS[key] === pathname) || (pathname === '/' ? 'dashboard' : 'not_found');
export const getNavItemsForRole = (role) => role === 'teacher' ? ['dashboard', 'attendance', 'homework', 'doubts'] : role === 'admin' ? ['dashboard', 'users', 'academics', 'notices', 'settings'] : ['dashboard', 'learn', 'downloads', 'doubts', 'virtual_labs'];
export const getActiveHub = (currentView, activeRole, teacherTab, adminTab) => {
  if (activeRole === 'teacher' && teacherTab) return teacherTab;
  if (activeRole === 'admin' && adminTab) return adminTab;
  if (DOUBTS_VIEWS.has(currentView)) return 'doubts_ai';
  if (MORE_VIEWS.has(currentView)) return 'more';
  if (currentView === 'virtual_labs') return 'virtual_labs';
  if (currentView === 'downloads') return 'downloads';
  return 'dashboard';
};
