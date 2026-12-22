// VidyaGram - Unified Doubts & AI Hub (AI Assistant + Teacher Doubt Support)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { StudentAIAssistant } from './StudentAIAssistant';
import { TeacherAIAssistant } from './TeacherAIAssistant';
import { DoubtSupportView } from './DoubtSupportView';
import { Bot, HelpCircle } from 'lucide-react';

export const DoubtsAIHubView = ({ forcedTab }) => {
  const { activeRole, doubtsTab, setDoubtsTab, doubts, t } = useApp();
  const activeTab = forcedTab || doubtsTab || 'ai';
  const openCount = doubts.filter((d) => d.status === 'open').length;

  return (
    <div className="space-y-5">
      {/* Flat Segmented Switcher */}
      <div className="ios-segmented grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setDoubtsTab('ai')}
          className={`flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[11px] text-xs sm:text-sm font-semibold transition-colors ${
            activeTab === 'ai'
              ? 'bg-[var(--vg-surface)] text-[var(--vg-accent-ink)]'
              : 'text-[var(--vg-ink-secondary)] hover:text-[var(--vg-ink-primary)]'
          }`}
        >
          <Bot className="w-4 h-4 shrink-0" />
          <span className="truncate">{activeRole === 'teacher' ? t('lesson_helper') : t('study_tutor')}</span>
        </button>

        <button
          type="button"
          onClick={() => setDoubtsTab('doubts')}
          className={`flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[11px] text-xs sm:text-sm font-semibold transition-colors ${
            activeTab === 'doubts'
              ? 'bg-[var(--vg-surface)] text-[var(--vg-accent-ink)]'
              : 'text-[var(--vg-ink-secondary)] hover:text-[var(--vg-ink-primary)]'
          }`}
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          <span className="truncate">{t('teacher_doubts')}</span>
          {openCount > 0 && (
            <span className="font-mono-data tabular-nums px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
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
