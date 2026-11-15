// VidyaGram - Role-Adapted Sidebar Navigation
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  LayoutDashboard, 
  Video, 
  Film, 
  BookOpen, 
  FileCheck, 
  FlaskConical, 
  Bot, 
  Sparkles, 
  CalendarCheck, 
  GraduationCap, 
  BookMarked, 
  HelpCircle, 
  Award, 
  DownloadCloud, 
  Trophy, 
  MessageSquareHeart, 
  User, 
  Shield, 
  X,
  Layers,
  Settings
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const { currentView, setCurrentView, activeRole, t } = useApp();

  // Navigation Items per Role
  const studentNav = [
    { id: 'dashboard', label: t('nav_dashboard'), icon: LayoutDashboard },
    { id: 'live_classes', label: t('nav_live_classes'), icon: Video },
    { id: 'recordings', label: t('nav_recordings'), icon: Film },
    { id: 'materials', label: t('nav_materials'), icon: BookOpen },
    { id: 'quizzes', label: t('nav_quizzes'), icon: FileCheck },
    { id: 'virtual_labs', label: t('nav_virtual_labs'), icon: FlaskConical },
    { id: 'student_ai', label: t('nav_student_ai'), icon: Bot, highlight: true },
    { id: 'attendance', label: t('nav_attendance'), icon: CalendarCheck },
    { id: 'marks', label: t('nav_marks'), icon: GraduationCap },
    { id: 'library', label: t('nav_library'), icon: BookMarked },
    { id: 'doubts', label: t('nav_doubts'), icon: HelpCircle },
    { id: 'scholarships', label: t('nav_scholarships'), icon: Award },
    { id: 'downloads', label: t('nav_downloads'), icon: DownloadCloud },
    { id: 'leaderboard', label: t('nav_leaderboard'), icon: Trophy },
    { id: 'feedback', label: t('nav_feedback'), icon: MessageSquareHeart },
    { id: 'profile', label: t('profile'), icon: User }
  ];

  const teacherNav = [
    { id: 'dashboard', label: t('nav_dashboard'), icon: LayoutDashboard },
    { id: 'live_classes', label: 'Schedule Live Classes (Zoom)', icon: Video },
    { id: 'attendance', label: 'Attendance Register', icon: CalendarCheck },
    { id: 'marks', label: 'Marks & Gradebook', icon: GraduationCap },
    { id: 'materials', label: 'Upload Materials', icon: BookOpen },
    { id: 'quizzes', label: 'Quizzes & Tests', icon: FileCheck },
    { id: 'teacher_ai', label: t('nav_teacher_ai'), icon: Sparkles, highlight: true },
    { id: 'doubts', label: 'Answer Doubts', icon: HelpCircle },
    { id: 'virtual_labs', label: t('nav_virtual_labs'), icon: FlaskConical },
    { id: 'recordings', label: t('nav_recordings'), icon: Film },
    { id: 'library', label: t('nav_library'), icon: BookMarked },
    { id: 'feedback', label: t('nav_feedback'), icon: MessageSquareHeart },
    { id: 'profile', label: t('profile'), icon: User }
  ];

  const parentNav = [
    { id: 'dashboard', label: 'Child Academic Overview', icon: LayoutDashboard },
    { id: 'attendance', label: 'Child Attendance & Alerts', icon: CalendarCheck },
    { id: 'marks', label: 'Academic Performance & Grades', icon: GraduationCap },
    { id: 'live_classes', label: 'Live Class Schedule', icon: Video },
    { id: 'library', label: t('nav_library'), icon: BookMarked },
    { id: 'feedback', label: 'Feedback to School', icon: MessageSquareHeart },
    { id: 'profile', label: t('profile'), icon: User }
  ];

  const adminNav = [
    { id: 'dashboard', label: 'School Admin Console', icon: LayoutDashboard },
    { id: 'attendance', label: 'Attendance Monitoring & Thresholds', icon: CalendarCheck },
    { id: 'scholarships', label: 'Scholarship Listings', icon: Award },
    { id: 'materials', label: 'Curriculum Resources Review', icon: BookOpen },
    { id: 'feedback', label: 'Grievance & Feedback Triage', icon: MessageSquareHeart },
    { id: 'profile', label: 'Admin Account & Settings', icon: User }
  ];

  const navItems = activeRole === 'teacher' ? teacherNav :
                   activeRole === 'parent' ? parentNav :
                   activeRole === 'admin' ? adminNav :
                   studentNav;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden backdrop-blur-2xs"
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black text-sm flex items-center justify-center">
              VG
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 block">VidyaGram</span>
              <span className="text-[10px] text-amber-700 font-semibold capitalize -mt-0.5 block">
                {activeRole} Mode
              </span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                    : item.highlight
                      ? 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 font-bold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : item.highlight ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom AROHA Badge */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-500 text-center">
          <div>Team AROHA Initiative</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Classes 1–12 Digital Equity</div>
        </div>
      </aside>
    </>
  );
};
