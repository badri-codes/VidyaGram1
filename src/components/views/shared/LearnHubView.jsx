// VidyaGram - Unified Learn Hub (Subjects, Recordings, Materials, Quizzes, Digital Library)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { speakText } from '../../../services/speech';
import { RecordingsLibrary } from './RecordingsLibrary';
import { LearningMaterialsView } from './LearningMaterialsView';
import { QuizAssessmentView } from './QuizAssessmentView';
import { VirtualLabsView } from './VirtualLabsView';
import { DigitalLibraryView } from './DigitalLibraryView';
import { Button } from '../../ui/Button';
import { BookOpen, Film, FileText, FileCheck, FlaskConical, BookMarked, Volume2, Download, ArrowRight } from 'lucide-react';

export const LearnHubView = ({ initialTab }) => {
  const { learnTab, setLearnTab, subjects, addDownload, language, lowDataMode, setCurrentView, t } = useApp();
  const activeTab = initialTab || learnTab || 'subjects';

  const tabs = [
    { id: 'subjects', label: t('learn_subjects'), icon: BookOpen },
    { id: 'recordings', label: t('learn_recordings'), icon: Film },
    { id: 'materials', label: t('learn_materials'), icon: FileText },
    { id: 'quizzes', label: t('learn_quizzes'), icon: FileCheck },
    { id: 'library', label: t('learn_library'), icon: BookMarked },
    { id: 'labs', label: t('learn_labs'), icon: FlaskConical },
  ];

  const toneFor = (color) => {
    if (color === 'sage') return 'clay-sage';
    if (color === 'amber') return 'clay-amber';
    if (color === 'lavender') return 'clay-lavender';
    if (color === 'coral') return 'clay-coral';
    return 'clay-sky';
  };

  return (
    <div className="space-y-5">
      {/* Segmented Clay Tabs (wraps cleanly on mobile, zero horizontal scroll) */}
      <div className="clay-card ios-glass p-2 flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'labs') {
                  setCurrentView('virtual_labs');
                } else {
                  setLearnTab(tab.id);
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-semibold transition-all active:scale-[0.97] ${
                isActive
                  ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A] hover:bg-blue-50/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/70'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'subjects' && (
        <div className="space-y-4">
          <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">{t('subjects_title')}</h1>
              <p className="text-xs sm:text-sm text-[#475569]">
                Tap any chapter to download offline notes, listen aloud, or jump to practice quizzes.
              </p>
            </div>
            <Button size="sm" rightIcon={ArrowRight} onClick={() => setLearnTab('quizzes')} className="shrink-0">
              {t('btn_start_quiz')}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {subjects.map((sub) => (
              <div key={sub.id} className={`${toneFor(sub.color)} p-5 space-y-3`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <span className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900/70 text-2xl flex items-center justify-center shrink-0">
                      {sub.icon}
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base sm:text-lg">{sub.name}</h3>
                      <p className="text-xs opacity-85">{sub.chapter}</p>
                      <p className="font-mono-data text-[11px] font-semibold mt-0.5 opacity-80">
                        {sub.lessonsDone}/{sub.totalLessons} chapters · {lowDataMode ? '2.4 MB pack' : 'Offline ready'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakText(`${sub.name}. ${sub.chapter}. ${sub.progress} percent complete.`, language)}
                    className="p-2 rounded-full bg-white dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Listen aloud"
                    aria-label={`Listen to ${sub.name}`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="w-full h-2.5 rounded-full bg-white/65 overflow-hidden">
                  <div className="h-full rounded-full bg-[#0F172A]/80" style={{ width: `${sub.progress}%` }} />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button variant="pill" size="sm" onClick={() => setLearnTab('materials')}>
                    Read Notes
                  </Button>
                  <Button
                    variant="pill"
                    size="sm"
                    leftIcon={Download}
                    onClick={() =>
                      addDownload({
                        title: `${sub.name} • ${sub.chapter}`,
                        subject: sub.name,
                        type: 'Lesson Pack',
                        size: '2.4 MB',
                      })
                    }
                  >
                    Save (2.4 MB)
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'recordings' && <RecordingsLibrary />}
      {activeTab === 'materials' && <LearningMaterialsView />}
      {activeTab === 'quizzes' && <QuizAssessmentView />}
      {activeTab === 'labs' && <VirtualLabsView />}
      {activeTab === 'library' && <DigitalLibraryView />}
    </div>
  );
};
