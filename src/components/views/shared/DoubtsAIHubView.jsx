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
      {/* Unified iOS Segmented Switcher */}
      <div className="clay-card ios-glass p-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setDoubtsTab('ai')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold transition-all active:scale-[0.97] ${
            activeTab === 'ai'
              ? 'bg-gradient-to-b from-[#5B21B6] to-[#4C1D95] text-white shadow-sm'
              : 'text-[#475569] hover:text-[#0F172A] hover:bg-purple-50/60'
          }`}
        >
          <Bot className="w-4 h-4 shrink-0" />
          <span>{activeRole === 'teacher' ? 'GuruSahayak AI' : 'VidyaMitra AI'}</span>
        </button>

        <button
          type="button"
          onClick={() => setDoubtsTab('doubts')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold transition-all active:scale-[0.97] ${
            activeTab === 'doubts'
              ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm'
              : 'text-[#475569] hover:text-[#0F172A] hover:bg-blue-50/60'
          }`}
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          <span>Teacher Doubts</span>
          {openCount > 0 && (
            <span
              className={`font-mono-data px-2 py-0.5 rounded-full text-[11px] font-bold ${
                activeTab === 'doubts' ? 'bg-white/25 text-white' : 'bg-amber-100 text-[#7C2D12]'
              }`}
            >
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
