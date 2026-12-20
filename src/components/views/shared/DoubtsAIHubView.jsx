// VidyaGram - Unified Doubts & AI Hub (AI Assistant + Teacher Doubt Support)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { StudentAIAssistant } from './StudentAIAssistant';
import { TeacherAIAssistant } from './TeacherAIAssistant';
import { DoubtSupportView } from './DoubtSupportView';
import { Bot, HelpCircle } from 'lucide-react';

export const DoubtsAIHubView = ({ forcedTab }) => {
  const { activeRole, doubtsTab, setDoubtsTab, doubts } = useApp();
  const activeTab = forcedTab || doubtsTab || 'ai';
  const openCount = doubts.filter((d) => d.status === 'open').length;

  return (
    <div className="space-y-5">
      {/* Flat Segmented Switcher */}
      <div className="ios-segmented grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setDoubtsTab('ai')}
          className={`flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-[11px] text-xs sm:text-sm font-semibold transition-colors ${
            activeTab === 'ai'
              ? 'bg-white dark:bg-[#0B1120] text-[#5B21B6] dark:text-purple-300'
              : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
          }`}
        >
          <Bot className="w-4 h-4 shrink-0" />
          <span>{activeRole === 'teacher' ? 'GuruSahayak AI' : 'VidyaMitra AI'}</span>
        </button>

        <button
          type="button"
          onClick={() => setDoubtsTab('doubts')}
          className={`flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-[11px] text-xs sm:text-sm font-semibold transition-colors ${
            activeTab === 'doubts'
              ? 'bg-white dark:bg-[#0B1120] text-[#1D4ED8] dark:text-blue-300'
              : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
          }`}
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          <span>Teacher Doubts</span>
          {openCount > 0 && (
            <span className="font-mono-data px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
              {openCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'ai' ? (
        activeRole === 'teacher' ? <TeacherAIAssistant /> : <StudentAIAssistant />
      ) : (
        <DoubtSupportView />
      )}
    </div>
  );
};
