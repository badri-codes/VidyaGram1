const DOUBTS_VIEWS = new Set(['doubts_ai', 'student_ai', 'teacher_ai', 'doubts']);
const MORE_VIEWS = new Set([
  'more', 'learn', 'recordings', 'materials', 'quizzes', 'library', 'live_classes',
  'attendance', 'marks', 'scholarships', 'leaderboard', 'feedback', 'profile',
]);

export const getActiveHub = (currentView) => {
  if (DOUBTS_VIEWS.has(currentView)) return 'doubts_ai';
  if (MORE_VIEWS.has(currentView)) return 'more';
  if (currentView === 'virtual_labs') return 'virtual_labs';
  if (currentView === 'downloads') return 'downloads';
  return 'dashboard';
};
