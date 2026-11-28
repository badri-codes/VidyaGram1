const LEARN_VIEWS = new Set(['learn', 'recordings', 'materials', 'quizzes', 'library']);
const MORE_VIEWS = new Set([
  'more', 'doubts_ai', 'student_ai', 'teacher_ai', 'doubts', 'live_classes',
  'attendance', 'marks', 'scholarships', 'leaderboard', 'feedback', 'profile',
]);

export const getActiveHub = (currentView) => {
  if (LEARN_VIEWS.has(currentView)) return 'learn';
  if (MORE_VIEWS.has(currentView)) return 'more';
  if (currentView === 'virtual_labs') return 'virtual_labs';
  if (currentView === 'downloads') return 'downloads';
  return 'dashboard';
};
