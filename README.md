# VidyaGram · Inclusive Digital Learning Platform
**Created by Team AROHA**

[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4-cyan.svg)](https://tailwindcss.com/)

---

## 1. App Vision
**VidyaGram** is an inclusive, responsive, multilingual digital learning platform engineered specifically for Indian government-school students and educators across **Classes 1 through 12**.

Created by **Team AROHA**, VidyaGram brings live Zoom classes, curated regional study materials, 6 interactive virtual science labs, AI pedagogical assistants, attendance monitoring with automated parent SMS alerts, assessment grading, and student progress into one unified, low-bandwidth, high-contrast web application.

---

## 2. Key Modules & Architectural Mapping

| Section & Requirement | Key Component | Capabilities & Workflow |
|---|---|---|
| **1. Distinct Role Experiences** | `AppContext.jsx`, `Sidebar.jsx`, `Navbar.jsx` | Dynamic experiences for **Student**, **Teacher**, **Parent/Guardian**, and **Administrator**. Each role accesses only authorized tools and records. |
| **2. Login & Onboarding** | `LoginOnboardingModal.jsx` | Quick demo role-switcher + registration flow. Enrolls students via teacher-generated class codes (`VG-9B-SCI`). Language, school, and subject preferences saved. |
| **3. Student Dashboard & Profile** | `StudentDashboard.jsx`, `StudentProfile.jsx` | Upcoming live classes, attendance rate gauge, marks progress, pending quizzes, earned badges, class leaderboard rank, and personal academic transcript. |
| **4. Teacher Dashboard** | `TeacherDashboard.jsx` | Class roster management, live Zoom scheduler, attendance register, quiz builder, gradebook, doubt resolution desk, and notice broadcaster. |
| **5. Live Classes & Zoom** | `LiveClassesView.jsx` | Zoom integration with join links (`zoom.us/j/...`), session attachments, scheduled vs live vs completed views, and an in-app simulated Zoom meeting room with chat and video. |
| **6. Recorded Classes** | `RecordingsLibrary.jsx` | Categorized lesson recordings with playback speed (0.75x–1.5x), lesson summaries, download enablement, and low-data audio-only streaming option. |
| **7. Learning Materials & Quizzes** | `LearningMaterialsView.jsx`, `QuizAssessmentView.jsx` | Notes, textbooks, model question papers, MCQs, and formula sheets. Auto-graded quizzes with countdown timers, immediate explanations, and badge triggers. |
| **8. Interactive Virtual Labs** | `VirtualLabsView.jsx` | **6 Fully Functional Simulations:**<br>1. *Ohm's Law & Circuit Analyzer* (V, I, R, Burnout test)<br>2. *Simple Pendulum & Gravity Twin* ($T = 2\pi\sqrt{L/g}$ on Earth, Moon, Jupiter)<br>3. *Photosynthesis Light Spectrum* (White, Red, Blue, Green bubble rate)<br>4. *Acid-Base Titration & pH Curve* ($0.1M\ HCl + NaOH$ with Phenolphthalein)<br>5. *Ray Optics Convex Lens* ($1/v - 1/u = 1/f$ ray tracer)<br>6. *Village Water Filtration* (Sedimentation, Sand, Charcoal, UV/Chlorine).<br>Includes **Zero-GPU Lightweight Mode**. |
| **9. Dual AI Assistants** | `StudentAIAssistant.jsx` (`VidyaMitra`), `TeacherAIAssistant.jsx` (`GuruSahayak`) | **VidyaMitra:** Age-appropriate Socratic explanations in English, Hindi, and Kannada.<br>**GuruSahayak:** Drafts 45-min 5E lesson plans, generates 5 MCQs with answer keys, and creates rural everyday analogies. |
| **10. Attendance & Parent Alerts** | `AttendanceView.jsx` | Period-wise marking, student attendance gauge, parent attendance log, and automated alerts triggered when attendance falls below configurable threshold (default 75%). |
| **11. Marks & Progress** | `MarksProgressView.jsx` | Unit test & midterm grades, visual progress trajectory bars, and strict privacy protection (individual scores never leaked publicly). |
| **12. Digital Library** | `DigitalLibraryView.jsx` | Curated storybooks (Panchatantra, Malgudi Days, Indian Scientists), read-aloud text-to-speech, font sizing, night mode, and offline saving. |
| **13. Doubt Support Desk** | `DoubtSupportView.jsx` | Academic Q&A forum ("Prashna Manch") with subject tagging, teacher replies, and instant VidyaMitra AI scaffolding. |
| **14. Scholarships Portal** | `ScholarshipsView.jsx` | Central and State schemes (NMMS, Pre-Matric SC/ST, PM YASASVI, Vidyadhan). Direct links to `scholarships.gov.in`, document checklist, and verified dates. |
| **15. Multilingual Engine** | `i18n.js` | Full navigation, UI labels, and prompts localized in 6 Indian languages: **English**, **हिन्दी (Hindi)**, **ಕನ್ನಡ (Kannada)**, **தமிழ் (Tamil)**, **తెలుగు (Telugu)**, and **मराठी (Marathi)**. |
| **16. Offline Vault & Low-Data Saver** | `DownloadsView.jsx`, `OfflineBanner.jsx` | Storage vault for saved notes, books, and videos. Simulated offline mode toggle to test zero-internet behavior. Low-data mode disables autoplay and compresses assets. |
| **17. Badges & Leaderboard** | `LeaderboardView.jsx` | Gamified badges (Quiz Whiz, Lab Explorer, Attendance Star). Privacy-preserving leaderboard showing anonymous handles and participation points, never exam marks. |
| **18. Community Feedback** | `FeedbackView.jsx` | Structured submissions categorized into Learning Content, Technical Issues, Suggestions, and General feedback with admin triage. |
| **19. Administration Console** | `AdminDashboard.jsx` | School directory, statutory attendance threshold settings, scholarship listing moderation, and role-based permissions matrix. |
| **20. Responsive School Design** | `index.html`, `index.css`, `App.jsx` | Warm, school-friendly palette (saffron, navy, emerald), high contrast accessible typography, touch-friendly touch targets, and mobile-first responsive drawer. |

---

## 3. Quick Start & Local Run

### Prerequisites
- Node.js v18+ or v20+ LTS
- npm

### Installation & Launch
```bash
# Navigate to vidyagram folder
cd vidyagram

# Install dependencies (React, Vite, Tailwind CSS v4, Lucide React)
npm install

# Start Vite Development Server
npm run dev
```

The app will be accessible at `http://localhost:5174/`.

### Production Build
```bash
npm run build
```
Build output is generated cleanly into `vidyagram/dist/`.

---

## 4. Interactive Demo Profiles

Click the top-right profile avatar or click **"Switch Role"** in the navigation bar to instantly switch between the 4 demo profiles:

1. **Student:** Rahul Gowda (Class 9-B, Roll No 18, Government High School, Kengeri)
2. **Teacher:** Smt. Savitha Sharma (Senior Science Teacher & Class 9-B Mentor)
3. **Parent:** Sri Manjunath Gowda (Linked Guardian for Rahul Gowda)
4. **Administrator:** Dr. Rajeshwari K. (Headmistress & Block Education Officer)

---

## 5. Team AROHA
VidyaGram was developed with ❤️ by **Team AROHA** to ensure every child in government and rural schools enjoys equitable access to state-of-the-art interactive digital learning.
