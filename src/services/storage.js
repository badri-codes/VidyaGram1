// VidyaGram - Local Persistence & Offline Storage Service
// Created by Team AROHA

const STORAGE_PREFIX = 'vidyagram_v2_';

export const StorageKeys = {
  ACCOUNTS: `${STORAGE_PREFIX}accounts`,
  ACTIVE_ACCOUNT_ID: `${STORAGE_PREFIX}active_account_id`,
  AUTH_SESSION: `${STORAGE_PREFIX}auth_session`,
  ACCOUNT_DATA: `${STORAGE_PREFIX}account_data`,
  CURRENT_LANG: `${STORAGE_PREFIX}current_lang`,
  THEME: `${STORAGE_PREFIX}theme`,
  COLOR_THEME: `${STORAGE_PREFIX}color_theme`,
  LOW_DATA_MODE: `${STORAGE_PREFIX}low_data_mode`,
  SIMULATE_OFFLINE: `${STORAGE_PREFIX}simulate_offline`,
  ATTENDANCE_THRESHOLD: `${STORAGE_PREFIX}attendance_threshold`,
  CLASSES: `${STORAGE_PREFIX}classes`,
  LIVE_SESSIONS: `${STORAGE_PREFIX}live_sessions`,
  RECORDINGS: `${STORAGE_PREFIX}recordings`,
  MATERIALS: `${STORAGE_PREFIX}materials`,
  QUIZZES: `${STORAGE_PREFIX}quizzes`,
  DOUBTS: `${STORAGE_PREFIX}doubts`,
  SCHOLARSHIPS: `${STORAGE_PREFIX}scholarships`,
  FEEDBACK: `${STORAGE_PREFIX}feedback`,
  LIBRARY_BOOKS: `${STORAGE_PREFIX}library_books`,
  LEADERBOARD_ENABLED: `${STORAGE_PREFIX}leaderboard_enabled`,
  SCHOOL_SETTINGS: `${STORAGE_PREFIX}school_settings`,
  HOMEWORK: `${STORAGE_PREFIX}homework`,
  NOTICES: `${STORAGE_PREFIX}notices`,
  SYLLABUS_UNITS: `${STORAGE_PREFIX}syllabus_units`,
  TEACHER_REMARKS: 'vidyagram_v2_teacher_remarks',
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
