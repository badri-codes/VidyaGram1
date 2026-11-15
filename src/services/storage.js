// VidyaGram - Local Persistence & Offline Storage Service
// Created by Team AROHA

const STORAGE_PREFIX = 'vidyagram_v1_';

export const StorageKeys = {
  CURRENT_USER: `${STORAGE_PREFIX}current_user`,
  CURRENT_ROLE: `${STORAGE_PREFIX}current_role`,
  CURRENT_LANG: `${STORAGE_PREFIX}current_lang`,
  LOW_DATA_MODE: `${STORAGE_PREFIX}low_data_mode`,
  SIMULATE_OFFLINE: `${STORAGE_PREFIX}simulate_offline`,
  ATTENDANCE_THRESHOLD: `${STORAGE_PREFIX}attendance_threshold`,
  CLASSES: `${STORAGE_PREFIX}classes`,
  LIVE_SESSIONS: `${STORAGE_PREFIX}live_sessions`,
  RECORDINGS: `${STORAGE_PREFIX}recordings`,
  MATERIALS: `${STORAGE_PREFIX}materials`,
  QUIZZES: `${STORAGE_PREFIX}quizzes`,
  QUIZ_ATTEMPTS: `${STORAGE_PREFIX}quiz_attempts`,
  ATTENDANCE_RECORDS: `${STORAGE_PREFIX}attendance_records`,
  STUDENT_MARKS: `${STORAGE_PREFIX}student_marks`,
  DOUBTS: `${STORAGE_PREFIX}doubts`,
  SCHOLARSHIPS: `${STORAGE_PREFIX}scholarships`,
  DOWNLOADS: `${STORAGE_PREFIX}downloads`,
  NOTIFICATIONS: `${STORAGE_PREFIX}notifications`,
  FEEDBACK: `${STORAGE_PREFIX}feedback`,
  LIBRARY_BOOKS: `${STORAGE_PREFIX}library_books`,
  STUDENT_BADGES: `${STORAGE_PREFIX}student_badges`,
  LEADERBOARD_ENABLED: `${STORAGE_PREFIX}leaderboard_enabled`,
};

export const getItem = (key, defaultValue = null) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    console.error(`Error loading key ${key}:`, e);
    return defaultValue;
  }
};

export const setItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving key ${key}:`, e);
  }
};

export const removeItem = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.error(`Error removing key ${key}:`, e);
  }
};
