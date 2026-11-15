// VidyaGram - Unified Application Context & Reactive State Engine
// Created by Team AROHA

import React, { createContext, useContext, useState, useEffect } from 'react';
import { StorageKeys, getItem, setItem } from '../services/storage';
import { getTranslation } from '../services/i18n';

const AppContext = createContext();

// Pre-seeded initial data representing a vibrant Karnataka / National Government School
const INITIAL_CLASSES = [
  {
    id: 'cls-9b',
    code: 'VG-9B-SCI',
    name: 'Class 9',
    section: 'B',
    medium: 'Kannada / English Medium',
    room: 'Room 204 (Science Wing)',
    totalStudents: 38,
    subjects: ['Science', 'Mathematics', 'Social Science', 'English', 'Kannada', 'Hindi'],
    classTeacher: 'Smt. Savitha Sharma'
  },
  {
    id: 'cls-10a',
    code: 'VG-10A-MTH',
    name: 'Class 10',
    section: 'A',
    medium: 'English Medium',
    room: 'Room 301 (Senior Wing)',
    totalStudents: 42,
    subjects: ['Science', 'Mathematics', 'Social Science', 'English', 'Kannada'],
    classTeacher: 'Sri Ramesh Bhat'
  },
  {
    id: 'cls-8c',
    code: 'VG-8C-ENG',
    name: 'Class 8',
    section: 'C',
    medium: 'Bilingual',
    room: 'Room 105',
    totalStudents: 36,
    subjects: ['General Science', 'Mathematics', 'Social Studies', 'English', 'Kannada'],
    classTeacher: 'Smt. Anitha Kumar'
  },
  {
    id: 'cls-7a',
    code: 'VG-7A-SOC',
    name: 'Class 7',
    section: 'A',
    medium: 'Kannada Medium',
    room: 'Room 102',
    totalStudents: 34,
    subjects: ['Environmental Science', 'Mathematics', 'Social Studies', 'Language I', 'English'],
    classTeacher: 'Sri Chennappa M.'
  }
];

const INITIAL_LIVE_SESSIONS = [
  {
    id: 'live-01',
    title: 'Force and Laws of Motion - Live Problem Solving',
    subject: 'Science',
    classId: 'cls-9b',
    className: 'Class 9-B',
    teacherName: 'Smt. Savitha Sharma',
    date: '2026-11-15',
    time: '11:00 AM - 11:45 AM',
    status: 'live', // 'live' | 'upcoming' | 'completed'
    zoomMeetingId: '984 2190 4321',
    zoomPasscode: 'AROHA26',
    zoomJoinUrl: 'https://zoom.us/j/98421904321?pwd=VkdSQVIyNlRFQU0=',
    attachments: [
      { name: 'Laws_of_Motion_Formula_Sheet.pdf', size: '1.2 MB' },
      { name: 'NCERT_Chapter_9_Questions.pdf', size: '840 KB' }
    ],
    recordingAvailable: false
  },
  {
    id: 'live-02',
    title: 'Quadratic Equations: Derivation & Word Problems',
    subject: 'Mathematics',
    classId: 'cls-9b',
    className: 'Class 9-B',
    teacherName: 'Sri Ramesh Bhat',
    date: '2026-11-15',
    time: '02:00 PM - 02:45 PM',
    status: 'upcoming',
    zoomMeetingId: '912 3456 7890',
    zoomPasscode: 'MATH9B',
    zoomJoinUrl: 'https://zoom.us/j/91234567890?pwd=TUFUaDlCQVJPSEEx',
    attachments: [
      { name: 'Quadratic_Standard_Forms.pdf', size: '920 KB' }
    ],
    recordingAvailable: false
  },
  {
    id: 'live-03',
    title: 'The Indian Constitution: Preamble & Fundamental Rights',
    subject: 'Social Science',
    classId: 'cls-9b',
    className: 'Class 9-B',
    teacherName: 'Sri Chennappa M.',
    date: '2026-11-16',
    time: '09:30 AM - 10:15 AM',
    status: 'upcoming',
    zoomMeetingId: '955 8821 3340',
    zoomPasscode: 'CIVICS78',
    zoomJoinUrl: 'https://zoom.us/j/95588213340?pwd=Q0lWSUNTNzhBUk8=',
    attachments: [],
    recordingAvailable: false
  },
  {
    id: 'live-04',
    title: 'Structure of Atom: Subatomic Particles & Isotopes',
    subject: 'Science',
    classId: 'cls-9b',
    className: 'Class 9-B',
    teacherName: 'Smt. Savitha Sharma',
    date: '2026-11-13',
    time: '11:00 AM - 11:45 AM',
    status: 'completed',
    zoomMeetingId: '984 2190 4321',
    zoomJoinUrl: 'https://zoom.us/j/98421904321',
    recordingAvailable: true,
    recordingUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    recordingDuration: '42 min',
    allowDownload: true,
    fileSize: '38 MB',
    attachments: [{ name: 'Atom_Summary_Notes.pdf', size: '1.4 MB' }]
  }
];

const INITIAL_RECORDINGS = [
  {
    id: 'rec-01',
    title: 'Structure of Atom: Bohr Model & Valence Electrons',
    subject: 'Science',
    classId: 'cls-9b',
    className: 'Class 9',
    chapter: 'Chapter 4: Structure of the Atom',
    teacher: 'Smt. Savitha Sharma',
    date: '2026-11-13',
    duration: '42 min',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: '🔬',
    views: 47,
    allowDownload: true,
    fileSize: '38.4 MB',
    audioOnlySize: '8.2 MB',
    summary: 'Explained Thomson plum pudding model flaws, Rutherford alpha-particle gold foil experiment, and Bohr energy shells (K, L, M, N).'
  },
  {
    id: 'rec-02',
    title: 'Polynomials: Factor Theorem & Long Division',
    subject: 'Mathematics',
    classId: 'cls-9b',
    className: 'Class 9',
    chapter: 'Chapter 2: Polynomials',
    teacher: 'Sri Ramesh Bhat',
    date: '2026-11-11',
    duration: '45 min',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: '📐',
    views: 62,
    allowDownload: true,
    fileSize: '41.2 MB',
    audioOnlySize: '9.0 MB',
    summary: 'Step-by-step factorization of cubic polynomials using the remainder theorem and synthetic division.'
  },
  {
    id: 'rec-03',
    title: 'The French Revolution: Causes & Declaration of Rights',
    subject: 'Social Science',
    classId: 'cls-9b',
    className: 'Class 9',
    chapter: 'History - Chapter 1',
    teacher: 'Sri Chennappa M.',
    date: '2026-11-09',
    duration: '38 min',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: '📜',
    views: 39,
    allowDownload: false,
    fileSize: '34.0 MB',
    audioOnlySize: '7.5 MB',
    summary: 'Overview of the Three Estates, the storming of the Bastille, and the creation of the National Assembly.'
  }
];

const INITIAL_MATERIALS = [
  {
    id: 'mat-01',
    title: 'Force & Newton\'s Laws - Complete Chapter Revision Notes',
    subject: 'Science',
    classId: 'cls-9b',
    className: 'Class 9',
    chapter: 'Chapter 9: Force & Laws of Motion',
    type: 'Notes', // 'Notes' | 'Textbook' | 'Model Paper' | 'MCQs' | 'Revision'
    language: 'English & Kannada',
    fileSize: '2.4 MB',
    downloadable: true,
    author: 'Smt. Savitha Sharma',
    publishedDate: '2026-11-10',
    contentPreview: 'Inertia, momentum (p = mv), Newton\'s Second Law (F = ma), and conservation of momentum with solved numericals.'
  },
  {
    id: 'mat-02',
    title: 'NCERT Class 9 Science Textbook - Chapter 4 (Structure of Atom)',
    subject: 'Science',
    classId: 'cls-9b',
    className: 'Class 9',
    chapter: 'Chapter 4',
    type: 'Textbook',
    language: 'English',
    fileSize: '5.1 MB',
    downloadable: true,
    author: 'NCERT / DSERT Karnataka',
    publishedDate: '2026-06-01',
    contentPreview: 'Official textbook scanned chapter with diagrams, exercise questions, and exemplar problems.'
  },
  {
    id: 'mat-03',
    title: 'Class 9 Mathematics Midterm Model Question Paper (2026-27)',
    subject: 'Mathematics',
    classId: 'cls-9b',
    className: 'Class 9',
    chapter: 'Chapters 1 to 6',
    type: 'Model Paper',
    language: 'English & Kannada',
    fileSize: '1.8 MB',
    downloadable: true,
    author: 'District Science & Math Forum',
    publishedDate: '2026-11-02',
    contentPreview: 'Full 80-mark blueprint question paper with 1-mark MCQs, 2-mark proofs, 3-mark constructions, and 4-mark application problems.'
  },
  {
    id: 'mat-04',
    title: 'Tissues (Plant & Animal) - 30 High Yield MCQ Practice Bank',
    subject: 'Science',
    classId: 'cls-9b',
    className: 'Class 9',
    chapter: 'Chapter 6: Tissues',
    type: 'MCQs',
    language: 'English & Hindi',
    fileSize: '820 KB',
    downloadable: true,
    author: 'Smt. Savitha Sharma',
    publishedDate: '2026-11-05',
    contentPreview: 'Meristematic vs permanent tissues, xylem and phloem vessels, parenchyma, collenchyma, and sclerenchyma.'
  },
  {
    id: 'mat-05',
    title: 'Kannada Vyakarna (ಸಂಧಿ ಮತ್ತು ಸಮಾಸ) Quick Revision Sheet',
    subject: 'Kannada',
    classId: 'cls-9b',
    className: 'Class 9',
    chapter: 'Vyakarana Part 2',
    type: 'Revision',
    language: 'Kannada',
    fileSize: '1.1 MB',
    downloadable: true,
    author: 'Sri Chennappa M.',
    publishedDate: '2026-11-07',
    contentPreview: 'ಲೋಪ ಸಂಧಿ, ಆಗಮ ಸಂಧಿ, ಆದೇಶ ಸಂಧಿ ಮತ್ತು ತತ್ಪುರುಷ ಸಮಾಸಗಳ ವಿವರಣೆ ಮತ್ತು ಉದಾಹರಣೆಗಳು.'
  }
];

const INITIAL_QUIZZES = [
  {
    id: 'quiz-01',
    title: 'Class 9 Science: Newton\'s Laws & Momentum Assessment',
    subject: 'Science',
    classId: 'cls-9b',
    className: 'Class 9-B',
    teacherName: 'Smt. Savitha Sharma',
    durationMinutes: 15,
    totalMarks: 20,
    dueDate: '2026-11-18',
    showSolutionsImmediately: true,
    status: 'published',
    questions: [
      {
        id: 'q1',
        type: 'mcq',
        question: 'What is the SI unit of momentum (p = mv)?',
        options: ['kg·m/s', 'Newton·meter', 'kg·m/s²', 'Joule'],
        correctAnswer: 'kg·m/s',
        marks: 4,
        explanation: 'Momentum is mass (kg) multiplied by velocity (m/s), giving kg·m/s.'
      },
      {
        id: 'q2',
        type: 'mcq',
        question: 'A passenger in a moving bus falls forward when the bus stops suddenly. This is due to:',
        options: ['Inertia of rest', 'Inertia of motion', 'Gravitational pull', 'Centrifugal force'],
        correctAnswer: 'Inertia of motion',
        marks: 4,
        explanation: 'The lower body comes to rest with the bus, while the upper body tends to keep moving forward due to inertia of motion.'
      },
      {
        id: 'q3',
        type: 'mcq',
        question: 'If a net force F acts on a body of mass m, its acceleration a is given by:',
        options: ['a = m / F', 'a = F × m', 'a = F / m', 'a = F² / m'],
        correctAnswer: 'a = F / m',
        marks: 4,
        explanation: 'According to Newton\'s Second Law, F = ma, which rearranges to a = F / m.'
      },
      {
        id: 'q4',
        type: 'fill_blank',
        question: 'Action and reaction forces act on _______ (same / different) bodies in opposite directions.',
        correctAnswer: 'different',
        marks: 4,
        explanation: 'Newton\'s Third Law states that action and reaction always act on two different interacting objects simultaneously.'
      },
      {
        id: 'q5',
        type: 'mcq',
        question: 'When a bullet of mass 20g is fired from a 2kg rifle, the rifle recoils because of:',
        options: [
          'Conservation of linear momentum',
          'Conservation of kinetic energy only',
          'Gravity acting downward',
          'Atmospheric pressure difference'
        ],
        correctAnswer: 'Conservation of linear momentum',
        marks: 4,
        explanation: 'Total initial momentum before firing is zero, so the forward momentum of the bullet equals the backward momentum of the rifle.'
      }
    ]
  },
  {
    id: 'quiz-02',
    title: 'Class 9 Mathematics: Coordinate Geometry & Linear Equations',
    subject: 'Mathematics',
    classId: 'cls-9b',
    className: 'Class 9-B',
    teacherName: 'Sri Ramesh Bhat',
    durationMinutes: 20,
    totalMarks: 15,
    dueDate: '2026-11-20',
    showSolutionsImmediately: false,
    status: 'published',
    questions: [
      {
        id: 'mq1',
        type: 'mcq',
        question: 'The point (-3, 5) lies in which quadrant of the Cartesian plane?',
        options: ['Quadrant I', 'Quadrant II', 'Quadrant III', 'Quadrant IV'],
        correctAnswer: 'Quadrant II',
        marks: 5,
        explanation: 'Negative x and positive y correspond to the second quadrant (II).'
      },
      {
        id: 'mq2',
        type: 'mcq',
        question: 'The coordinates of the origin are:',
        options: ['(1, 1)', '(0, 1)', '(0, 0)', '(1, 0)'],
        correctAnswer: '(0, 0)',
        marks: 5,
        explanation: 'The intersection of x-axis and y-axis is the origin (0, 0).'
      },
      {
        id: 'mq3',
        type: 'fill_blank',
        question: 'Any point on the x-axis has a y-coordinate equal to _______.',
        correctAnswer: '0',
        marks: 5,
        explanation: 'The equation of the x-axis is y = 0.'
      }
    ]
  }
];

const INITIAL_ATTENDANCE = [
  { date: '2026-11-14', status: 'present', remarks: 'Full attendance' },
  { date: '2026-11-13', status: 'present', remarks: 'Attended Science live lab' },
  { date: '2026-11-12', status: 'present', remarks: 'On time' },
  { date: '2026-11-11', status: 'present', remarks: 'On time' },
  { date: '2026-11-10', status: 'absent', remarks: 'Medical leave informed by parent' },
  { date: '2026-11-08', status: 'present', remarks: 'On time' },
  { date: '2026-11-07', status: 'present', remarks: 'Participated in Math quiz' },
  { date: '2026-11-06', status: 'present', remarks: 'On time' },
  { date: '2026-11-05', status: 'present', remarks: 'On time' },
  { date: '2026-11-04', status: 'present', remarks: 'On time' },
  { date: '2026-11-03', status: 'present', remarks: 'On time' },
  { date: '2026-11-02', status: 'present', remarks: 'On time' },
  { date: '2026-10-31', status: 'present', remarks: 'On time' },
  { date: '2026-10-30', status: 'present', remarks: 'On time' },
  { date: '2026-10-29', status: 'absent', remarks: 'Unplanned absence' },
];

const INITIAL_MARKS = [
  { subject: 'Science', ut1: 23, midterm: 72, maxMarks: 80, grade: 'A+', teacher: 'Smt. Savitha Sharma' },
  { subject: 'Mathematics', ut1: 22, midterm: 68, maxMarks: 80, grade: 'A', teacher: 'Sri Ramesh Bhat' },
  { subject: 'Social Science', ut1: 24, midterm: 74, maxMarks: 80, grade: 'A+', teacher: 'Sri Chennappa M.' },
  { subject: 'English', ut1: 21, midterm: 65, maxMarks: 80, grade: 'B+', teacher: 'Smt. Anitha Kumar' },
  { subject: 'Kannada / First Lang', ut1: 24, midterm: 76, maxMarks: 80, grade: 'A+', teacher: 'Sri Chennappa M.' },
  { subject: 'Hindi', ut1: 20, midterm: 62, maxMarks: 80, grade: 'B+', teacher: 'Smt. Pushpa Devi' },
];

const INITIAL_DOUBTS = [
  {
    id: 'dbt-01',
    studentId: 'u_std_01',
    studentName: 'Rahul Gowda',
    classId: 'cls-9b',
    subject: 'Science',
    topic: 'Newton\'s Third Law',
    question: 'If action and reaction forces are always equal and opposite, why don\'t they cancel each other out to zero?',
    status: 'resolved', // 'open' | 'resolved'
    createdAt: '2026-11-13 14:20',
    teacherReply: {
      teacherName: 'Smt. Savitha Sharma',
      text: 'Excellent question Rahul! They NEVER cancel each other out because they act on TWO DIFFERENT BODIES! For example, when you jump off a boat, you push the boat backward (force on boat), and the boat pushes your feet forward (force on you).',
      repliedAt: '2026-11-13 16:05'
    },
    aiAssisted: true
  },
  {
    id: 'dbt-02',
    studentId: 'u_std_01',
    studentName: 'Rahul Gowda',
    classId: 'cls-9b',
    subject: 'Mathematics',
    topic: 'Quadratic Splitting Method',
    question: 'How do we decide signs (+ or -) when splitting the middle term if constant term c is negative?',
    status: 'open',
    createdAt: '2026-11-14 18:30',
    teacherReply: null,
    aiAssisted: false
  }
];

const INITIAL_SCHOLARSHIPS = [
  {
    id: 'sch-01',
    name: 'National Means-cum-Merit Scholarship Scheme (NMMS)',
    organization: 'Ministry of Education, Govt. of India',
    amount: '₹12,000 per annum',
    targetClasses: 'Class 9 to 12',
    eligibility: 'Studying in State Government / Govt. Aided school, minimum 55% in Class 8, parental income below ₹3,500,000/year.',
    deadline: '2026-12-15',
    verified: true,
    lastVerifiedDate: '2026-11-10',
    officialUrl: 'https://scholarships.gov.in',
    requiredDocs: [
      'Aadhaar Card of student',
      'Class 8 Marks Card / Certificate',
      'Income Certificate (Issued by Tahsildar)',
      'Bank Account Passbook (Linked with Aadhaar)',
      'Caste Certificate (if applicable)'
    ]
  },
  {
    id: 'sch-02',
    name: 'Pre-Matric Scholarship for SC / ST / Minorities (Karnataka SSP)',
    organization: 'Department of Social Welfare & Backward Classes, Karnataka',
    amount: '₹4,000 - ₹8,000 per annum + Uniform / Book allowance',
    targetClasses: 'Class 1 to 10',
    eligibility: 'Enrolled in Government or aided recognized school with 75%+ attendance.',
    deadline: '2026-11-30',
    verified: true,
    lastVerifiedDate: '2026-11-12',
    officialUrl: 'https://ssp.postmatric.karnataka.gov.in',
    requiredDocs: [
      'SATS Student ID (Karnataka)',
      'Aadhaar / Ration Card',
      'Caste & Income Certificate (RD Number)',
      'School Attendance Bonafide'
    ]
  },
  {
    id: 'sch-03',
    name: 'PM YASASVI Scholarship Scheme for OBC, EBC & DNT',
    organization: 'National Testing Agency (NTA) & MSJE',
    amount: '₹75,000 per annum',
    targetClasses: 'Class 9 & 11',
    eligibility: 'Top performers in Class 8/10 from designated schools with annual family income under ₹2.5 Lakh.',
    deadline: '2026-12-31',
    verified: true,
    lastVerifiedDate: '2026-11-05',
    officialUrl: 'https://yet.nta.ac.in',
    requiredDocs: [
      'NTA YASASVI Hall Ticket',
      'Valid Category Certificate',
      'Parental Income Proof',
      'Bonafide from Headmaster'
    ]
  },
  {
    id: 'sch-04',
    name: 'Vidyadhan Scholarship Program (Sarojini Damodaran Foundation)',
    organization: 'SDF Foundation & Team AROHA CSR Alliance',
    amount: '₹10,000 - ₹15,000 per annum',
    targetClasses: 'Class 11 & 12 (SSLC / Class 10 Passouts)',
    eligibility: 'Students passing Class 10 / SSLC from government schools with 90%+ marks or disability concession.',
    deadline: '2027-01-15',
    verified: true,
    lastVerifiedDate: '2026-11-01',
    officialUrl: 'https://www.vidyadhan.org',
    requiredDocs: [
      'SSLC Official Marks Card',
      'Recent Photograph',
      'Income Certificate',
      'Teacher Recommendation Letter'
    ]
  }
];

const INITIAL_LIBRARY_BOOKS = [
  {
    id: 'lib-01',
    title: 'The Great Indian Scientists: C.V. Raman to APJ Abdul Kalam',
    author: 'National Book Trust (NBT)',
    category: 'Biographies & Science',
    targetAge: 'Class 6 - 10',
    language: 'English & Kannada',
    pages: 48,
    fileSize: '3.2 MB',
    coverIcon: '🔭',
    summary: 'Inspiring life stories of Sir C.V. Raman, Homi Bhabha, Vikram Sarabhai, and Dr. Kalam with hands-on science experiments.',
    content: `Chapter 1: The Raman Effect\nIn 1921, while sailing on the Mediterranean Sea, Chandrasekhara Venkata Raman wondered why the ocean was so vividly blue. He proved that light scattering by water molecules caused the deep azure hue. In 1930, he won the Nobel Prize in Physics, marking India's entry into modern scientific acclaim.`
  },
  {
    id: 'lib-02',
    title: 'Panchatantra: Timeless Moral Fables for Young Minds',
    author: 'Pandit Vishnu Sharma (Edited for Schools)',
    category: 'Storybooks & Ethics',
    targetAge: 'Class 1 - 8',
    language: 'Hindi, Kannada, English',
    pages: 36,
    fileSize: '2.1 MB',
    coverIcon: '🦁',
    summary: 'Classic stories of Mitralabha (Gaining Friends), Suhrdbheda (Losing Friends), and wisdom in crisis.',
    content: `The Lion and the Clever Rabbit\nIn a grand forest, Bhasuraka the fierce lion killed animals daily. The animals pleaded with him to accept one animal a day. When it was the small rabbit's turn, he tricked the lion by showing him his own reflection inside a deep well.`
  },
  {
    id: 'lib-03',
    title: 'Our Blue Planet: Water Conservation in Rural India',
    author: 'Team AROHA Environmental Education',
    category: 'Supplementary Reading',
    targetAge: 'Class 7 - 12',
    language: 'English, Kannada, Hindi',
    pages: 28,
    fileSize: '1.9 MB',
    coverIcon: '💧',
    summary: 'Traditional rainwater harvesting methods (Kere, Bawdis, check dams) and modern water purification practices.',
    content: `Water is Life: Over 60% of rural schools depend on local borewells. Learning how to recharge groundwater aquifers and filter water using simple gravel and sand beds ensures clean drinking water for every child.`
  }
];

const INITIAL_BADGES = [
  { id: 'b1', name: 'Quiz Whiz', icon: '🏆', description: 'Scored 90%+ in 3 science quizzes', earnedDate: '2026-11-10' },
  { id: 'b2', name: 'Lab Explorer', icon: '🧪', description: 'Completed 5 Virtual Lab experiments', earnedDate: '2026-11-12' },
  { id: 'b3', name: 'Attendance Star', icon: '⭐', description: 'Maintained 85%+ attendance for the term', earnedDate: '2026-11-01' },
  { id: 'b4', name: 'Curious Scholar', icon: '💡', description: 'Asked 3 thought-provoking doubts to teachers', earnedDate: '2026-11-13' }
];

export const AppProvider = ({ children }) => {
  // Application Language & Preferences
  const [language, setLanguage] = useState(() => getItem(StorageKeys.CURRENT_LANG, 'en'));
  const [activeRole, setActiveRole] = useState(() => getItem(StorageKeys.CURRENT_ROLE, 'student')); // student | teacher | parent | admin
  const [lowDataMode, setLowDataMode] = useState(() => getItem(StorageKeys.LOW_DATA_MODE, false));
  const [simulateOffline, setSimulateOffline] = useState(() => getItem(StorageKeys.SIMULATE_OFFLINE, false));
  const [attendanceThreshold, setAttendanceThreshold] = useState(() => getItem(StorageKeys.ATTENDANCE_THRESHOLD, 75));
  const [leaderboardEnabled, setLeaderboardEnabled] = useState(() => getItem(StorageKeys.LEADERBOARD_ENABLED, true));

  // Current Users per role
  const [users] = useState({
    student: {
      id: 'u_std_01',
      name: 'Rahul Gowda',
      role: 'student',
      school: 'Government High School, Kengeri',
      className: 'Class 9',
      section: 'B',
      rollNo: '09B-18',
      classCode: 'VG-9B-SCI',
      medium: 'Kannada / English Medium',
      preferredLang: 'en',
      email: 'rahul.gowda@ghs-kengeri.edu.in',
      avatar: 'RG',
      streakDays: 14,
      totalPoints: 1280
    },
    teacher: {
      id: 'u_tch_01',
      name: 'Smt. Savitha Sharma',
      role: 'teacher',
      designation: 'Senior Science & Mathematics Teacher',
      school: 'Government High School, Kengeri',
      classes: ['Class 9-B', 'Class 10-A', 'Class 8-C'],
      email: 'savitha.sharma@ghs-kengeri.edu.in',
      avatar: 'SS',
      experienceYears: 12
    },
    parent: {
      id: 'u_par_01',
      name: 'Sri Manjunath Gowda',
      role: 'parent',
      linkedChildId: 'u_std_01',
      linkedChildName: 'Rahul Gowda',
      childClass: 'Class 9-B',
      school: 'Government High School, Kengeri',
      phone: '+91 98450 12345',
      avatar: 'MG'
    },
    admin: {
      id: 'u_adm_01',
      name: 'Dr. Rajeshwari K.',
      role: 'admin',
      designation: 'Headmistress & Block Education Lead',
      school: 'Government High School, Kengeri',
      district: 'Bengaluru South (Kengeri Hub)',
      avatar: 'RK'
    }
  });

  // Core Data Stores
  const [classes, setClasses] = useState(() => getItem(StorageKeys.CLASSES, INITIAL_CLASSES));
  const [liveSessions, setLiveSessions] = useState(() => getItem(StorageKeys.LIVE_SESSIONS, INITIAL_LIVE_SESSIONS));
  const [recordings, setRecordings] = useState(() => getItem(StorageKeys.RECORDINGS, INITIAL_RECORDINGS));
  const [materials, setMaterials] = useState(() => getItem(StorageKeys.MATERIALS, INITIAL_MATERIALS));
  const [quizzes, setQuizzes] = useState(() => getItem(StorageKeys.QUIZZES, INITIAL_QUIZZES));
  const [quizAttempts, setQuizAttempts] = useState(() => getItem(StorageKeys.QUIZ_ATTEMPTS, [
    { quizId: 'quiz-01', score: 16, totalMarks: 20, percentage: 80, completedAt: '2026-11-12' }
  ]));
  const [attendanceRecords, setAttendanceRecords] = useState(() => getItem(StorageKeys.ATTENDANCE_RECORDS, INITIAL_ATTENDANCE));
  const [studentMarks, setStudentMarks] = useState(() => getItem(StorageKeys.STUDENT_MARKS, INITIAL_MARKS));
  const [doubts, setDoubts] = useState(() => getItem(StorageKeys.DOUBTS, INITIAL_DOUBTS));
  const [scholarships, setScholarships] = useState(() => getItem(StorageKeys.SCHOLARSHIPS, INITIAL_SCHOLARSHIPS));
  const [downloads, setDownloads] = useState(() => getItem(StorageKeys.DOWNLOADS, [
    {
      id: 'down-01',
      title: 'Force & Newton\'s Laws - Complete Notes',
      type: 'Notes',
      size: '2.4 MB',
      savedAt: '2026-11-12',
      offlineAvailable: true
    },
    {
      id: 'down-02',
      title: 'Structure of Atom: Bohr Model (Video)',
      type: 'Recording',
      size: '38.4 MB',
      savedAt: '2026-11-14',
      offlineAvailable: true
    }
  ]));
  const [notifications, setNotifications] = useState(() => getItem(StorageKeys.NOTIFICATIONS, [
    {
      id: 'notif-01',
      title: 'Live Science Session at 11:00 AM',
      body: 'Smt. Savitha Sharma has scheduled Newton\'s Laws live problem solving.',
      type: 'class',
      read: false,
      timestamp: '10 mins ago'
    },
    {
      id: 'notif-02',
      title: 'Quiz 1 Graded',
      body: 'Your attempt on Newton\'s Laws was scored: 16/20 (80%). Badge awarded!',
      type: 'quiz',
      read: false,
      timestamp: 'Yesterday'
    }
  ]));
  const [feedbacks, setFeedbacks] = useState(() => getItem(StorageKeys.FEEDBACK, [
    {
      id: 'fb-01',
      author: 'Sri Manjunath Gowda (Parent)',
      role: 'parent',
      category: 'Suggestion',
      message: 'Can we have SMS notification for homework and attendance in Kannada? Very helpful for rural parents.',
      status: 'In Review',
      submittedAt: '2026-11-11'
    }
  ]));
  const [libraryBooks, setLibraryBooks] = useState(() => getItem(StorageKeys.LIBRARY_BOOKS, INITIAL_LIBRARY_BOOKS));
  const [badges, setBadges] = useState(() => getItem(StorageKeys.STUDENT_BADGES, INITIAL_BADGES));

  // Current active view navigation
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedLabId, setSelectedLabId] = useState(null);

  // Sync to local storage
  useEffect(() => { setItem(StorageKeys.CURRENT_LANG, language); }, [language]);
  useEffect(() => { setItem(StorageKeys.CURRENT_ROLE, activeRole); }, [activeRole]);
  useEffect(() => { setItem(StorageKeys.LOW_DATA_MODE, lowDataMode); }, [lowDataMode]);
  useEffect(() => { setItem(StorageKeys.SIMULATE_OFFLINE, simulateOffline); }, [simulateOffline]);
  useEffect(() => { setItem(StorageKeys.ATTENDANCE_THRESHOLD, attendanceThreshold); }, [attendanceThreshold]);
  useEffect(() => { setItem(StorageKeys.CLASSES, classes); }, [classes]);
  useEffect(() => { setItem(StorageKeys.LIVE_SESSIONS, liveSessions); }, [liveSessions]);
  useEffect(() => { setItem(StorageKeys.RECORDINGS, recordings); }, [recordings]);
  useEffect(() => { setItem(StorageKeys.MATERIALS, materials); }, [materials]);
  useEffect(() => { setItem(StorageKeys.QUIZZES, quizzes); }, [quizzes]);
  useEffect(() => { setItem(StorageKeys.QUIZ_ATTEMPTS, quizAttempts); }, [quizAttempts]);
  useEffect(() => { setItem(StorageKeys.ATTENDANCE_RECORDS, attendanceRecords); }, [attendanceRecords]);
  useEffect(() => { setItem(StorageKeys.STUDENT_MARKS, studentMarks); }, [studentMarks]);
  useEffect(() => { setItem(StorageKeys.DOUBTS, doubts); }, [doubts]);
  useEffect(() => { setItem(StorageKeys.SCHOLARSHIPS, scholarships); }, [scholarships]);
  useEffect(() => { setItem(StorageKeys.DOWNLOADS, downloads); }, [downloads]);
  useEffect(() => { setItem(StorageKeys.NOTIFICATIONS, notifications); }, [notifications]);
  useEffect(() => { setItem(StorageKeys.FEEDBACK, feedbacks); }, [feedbacks]);
  useEffect(() => { setItem(StorageKeys.LIBRARY_BOOKS, libraryBooks); }, [libraryBooks]);
  useEffect(() => { setItem(StorageKeys.STUDENT_BADGES, badges); }, [badges]);
  useEffect(() => { setItem(StorageKeys.LEADERBOARD_ENABLED, leaderboardEnabled); }, [leaderboardEnabled]);

  // Translation helper
  const t = (key, fallback = '') => getTranslation(language, key, fallback);

  // Calculated attendance rate
  const attendanceStats = () => {
    if (!attendanceRecords || attendanceRecords.length === 0) return { rate: 100, present: 0, absent: 0, total: 0 };
    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
    const rate = Math.round((presentCount / attendanceRecords.length) * 100);
    return {
      rate,
      present: presentCount,
      absent: attendanceRecords.length - presentCount,
      total: attendanceRecords.length,
      isLow: rate < attendanceThreshold
    };
  };

  // Check and trigger parent notification if attendance falls below threshold
  const checkAttendanceAlert = (newRecords) => {
    const present = newRecords.filter(r => r.status === 'present').length;
    const rate = Math.round((present / newRecords.length) * 100);
    if (rate < attendanceThreshold) {
      const alertNotif = {
        id: `alert-${Date.now()}`,
        title: `⚠️ Low Attendance Warning (${rate}%)`,
        body: `Attendance for Rahul Gowda has dropped to ${rate}%, below school threshold (${attendanceThreshold}%). Please ensure regular attendance.`,
        type: 'attendance_alert',
        read: false,
        timestamp: 'Just now'
      };
      setNotifications(prev => [alertNotif, ...prev]);
    }
  };

  // Actions
  const addLiveSession = (session) => {
    const newSession = {
      id: `live-${Date.now()}`,
      ...session,
      status: 'upcoming'
    };
    setLiveSessions(prev => [newSession, ...prev]);
    // Notify students
    const notif = {
      id: `notif-${Date.now()}`,
      title: `New Live Class Scheduled: ${session.title}`,
      body: `Class on ${session.date} at ${session.time}. Join link added.`,
      type: 'class',
      read: false,
      timestamp: 'Just now'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const markAttendanceRecord = (date, status, remarks = '') => {
    const updated = [{ date, status, remarks }, ...attendanceRecords.filter(r => r.date !== date)];
    setAttendanceRecords(updated);
    checkAttendanceAlert(updated);
  };

  const addDoubt = (doubt) => {
    const newDoubt = {
      id: `dbt-${Date.now()}`,
      studentId: users.student.id,
      studentName: users.student.name,
      classId: 'cls-9b',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'open',
      teacherReply: null,
      ...doubt
    };
    setDoubts(prev => [newDoubt, ...prev]);
  };

  const replyToDoubt = (doubtId, replyText) => {
    setDoubts(prev => prev.map(d => {
      if (d.id === doubtId) {
        return {
          ...d,
          status: 'resolved',
          teacherReply: {
            teacherName: users.teacher.name,
            text: replyText,
            repliedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
          }
        };
      }
      return d;
    }));
    // Notify student
    setNotifications(prev => [{
      id: `notif-${Date.now()}`,
      title: 'Teacher Replied to your Doubt',
      body: `Smt. Savitha Sharma answered your question on ${replyText.substring(0, 40)}...`,
      type: 'doubt',
      read: false,
      timestamp: 'Just now'
    }, ...prev]);
  };

  const submitQuizAttempt = (quizId, score, totalMarks) => {
    const pct = Math.round((score / totalMarks) * 100);
    const newAttempt = {
      quizId,
      score,
      totalMarks,
      percentage: pct,
      completedAt: new Date().toISOString().split('T')[0]
    };
    setQuizAttempts(prev => [newAttempt, ...prev.filter(a => a.quizId !== quizId)]);

    // Award badge if score >= 80%
    if (pct >= 80) {
      const exists = badges.some(b => b.name === 'Quiz Whiz');
      if (!exists) {
        const newBadge = {
          id: `badge-${Date.now()}`,
          name: 'Quiz Whiz',
          icon: '🏆',
          description: `Scored ${pct}% on online quiz assessment`,
          earnedDate: new Date().toISOString().split('T')[0]
        };
        setBadges(prev => [newBadge, ...prev]);
      }
    }
  };

  const addDownload = (item) => {
    if (!downloads.some(d => d.title === item.title)) {
      setDownloads(prev => [{
        id: `down-${Date.now()}`,
        title: item.title,
        type: item.type || 'Material',
        size: item.size || item.fileSize || '1.8 MB',
        savedAt: new Date().toISOString().split('T')[0],
        offlineAvailable: true
      }, ...prev]);
    }
  };

  const removeDownload = (id) => {
    setDownloads(prev => prev.filter(d => d.id !== id));
  };

  const submitFeedback = (fb) => {
    const newFb = {
      id: `fb-${Date.now()}`,
      submittedAt: new Date().toISOString().split('T')[0],
      status: 'New',
      ...fb
    };
    setFeedbacks(prev => [newFb, ...prev]);
  };

  const joinClass = (classCode) => {
    const matched = classes.find(c => c.code.toUpperCase() === classCode.trim().toUpperCase());
    if (matched) {
      return { success: true, message: `Successfully enrolled in ${matched.name} ${matched.section} (${matched.subjects.join(', ')})` };
    }
    return { success: false, message: 'Invalid Class Code. Please check with your teacher.' };
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        activeRole,
        setActiveRole,
        users,
        currentUser: users[activeRole],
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
        quizzes,
        setQuizzes,
        quizAttempts,
        attendanceRecords,
        setAttendanceRecords,
        attendanceStats: attendanceStats(),
        studentMarks,
        setStudentMarks,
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
        currentView,
        setCurrentView,
        selectedLabId,
        setSelectedLabId,
        t,
        addLiveSession,
        markAttendanceRecord,
        addDoubt,
        replyToDoubt,
        submitQuizAttempt,
        addDownload,
        removeDownload,
        submitFeedback,
        joinClass
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
