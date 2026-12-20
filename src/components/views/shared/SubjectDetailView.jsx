// VidyaGram - Google Classroom-Style Individual Subject Workspace
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { getSyllabusForSubject } from '../../../data/subjectSyllabus';
import { NCERT_LABS } from '../../../data/ncertLabs';
import { speakText, stopSpeech } from '../../../services/speech';
import { Button } from '../../ui/Button';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  Film,
  FlaskConical,
  GraduationCap,
  Play,
  Square,
  Volume2,
  ArrowRight,
  FileText,
} from 'lucide-react';

const matchesSubjectName = (itemSubject = '', targetSubject = '') => {
  const normItem = String(itemSubject).toLowerCase();
  const normTarget = String(targetSubject).toLowerCase();
  if (!normItem || !normTarget) return false;
  if (normItem === normTarget) return true;
  if (normTarget.includes('evs') && normItem.includes('evs')) return true;
  if (normTarget.includes('hindi') && normItem.includes('hindi')) return true;
  if (normTarget.includes('science') && !normTarget.includes('social') && ['science', 'physics', 'chemistry', 'biology', 'evs'].includes(normItem)) {
    return true;
  }
  return normItem.includes(normTarget) || normTarget.includes(normItem);
};

export const SubjectDetailView = () => {
  const {
    subjects,
    selectedSubjectId,
    goBack,
    currentUser,
    language,
    chapterStatusMap,
    setChapterStatus,
    addDownload,
    recordings,
    materials,
    quizzes,
    quizAttempts,
    studentMarks,
    completedLabs,
    setSelectedLabId,
    setCurrentView,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState('chapters'); // 'chapters' | 'classwork' | 'labs'
  const [expandedChapterId, setExpandedChapterId] = useState(null);
  const [speakingChapterId, setSpeakingChapterId] = useState(null);
  const [activeRecording, setActiveRecording] = useState(null);
  const [downloadToast, setDownloadToast] = useState('');

  const subjectObj = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const subjectName = subjectObj?.name || 'Mathematics';
  const syllabus = getSyllabusForSubject(subjectName, currentUser.className, chapterStatusMap);

  const chapters = syllabus?.chapters || [
    {
      id: `${subjectObj?.id || 'sub'}-ch1`,
      number: 1,
      title: subjectObj?.chapter || 'Core Concepts',
      status: 'in_progress',
      duration: '4 lessons',
      size: '2.4 MB',
      summary: `Interactive NCERT lesson notes and audio summary for ${subjectName}.`,
      keyPoints: ['Review key definitions and solved examples.', 'Practice chapter quiz questions offline.'],
    },
  ];

  const completedCount = chapters.filter((c) => c.status === 'completed').length;
  const computedPct = chapters.length ? Math.round((completedCount / chapters.length) * 100) : (subjectObj?.progress || 0);
  const headerGradient = subjectObj?.bannerColor || syllabus?.headerGradient || 'linear-gradient(135deg, #1d4ed8, #0ea5e9)';
  const teacherName = subjectObj?.teacher || syllabus?.teacher || 'Meera Iyer';

  const subjectRecordings = recordings.filter((r) => matchesSubjectName(r.subject, subjectName));
  const subjectMaterials = materials.filter((m) => matchesSubjectName(m.subject, subjectName));
  const subjectQuizzes = quizzes.filter((q) => matchesSubjectName(q.subject, subjectName));
  const linkedLabs = (syllabus?.linkedLabIds?.length
    ? NCERT_LABS.filter((lab) => syllabus.linkedLabIds.includes(lab.id))
    : NCERT_LABS.filter((lab) => matchesSubjectName(lab.subject, subjectName)));
  const subjectMark = studentMarks.find((m) => matchesSubjectName(m.subject, subjectName));

  const handleToggleChapterSpeech = (chapter) => {
    if (speakingChapterId === chapter.id) {
      stopSpeech();
      setSpeakingChapterId(null);
      return;
    }
    const text = `Chapter ${chapter.number}: ${chapter.title}. ${chapter.summary} Key points: ${(chapter.keyPoints || []).join('. ')}`;
    speakText(text, language, {
      onStart: () => setSpeakingChapterId(chapter.id),
      onEnd: () => setSpeakingChapterId(null),
      onUnsupported: () => setSpeakingChapterId(null),
    });
  };

  const handleOfflineDownload = (title, type, size = '2.4 MB') => {
    addDownload({
      title,
      subject: subjectName,
      type,
      size,
    });
    setDownloadToast(`Saved "${title}" for offline study`);
    window.setTimeout(() => setDownloadToast(''), 2500);
  };

  const cycleChapterStatus = (chapter) => {
    const next = chapter.status === 'completed' ? 'in_progress' : 'completed';
    setChapterStatus(subjectObj?.id || subjectName, chapter.id, next);
  };

  const statusBadge = (status) => {
    if (status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-[#064E3B]">
          <CheckCircle2 className="w-3 h-3" /> Completed
        </span>
      );
    }
    if (status === 'in_progress') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-[#7C2D12]">
          <Clock className="w-3 h-3" /> In Progress
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-[#475569]">
        Upcoming
      </span>
    );
  };

  const tabs = [
    { id: 'chapters', label: t('chapters_label', 'Syllabus & Chapters'), icon: BookOpen },
    { id: 'classwork', label: t('classwork_quizzes', 'Classwork & Quizzes'), icon: FileCheck },
    { id: 'labs', label: t('labs_progress', 'Labs & Progress'), icon: FlaskConical },
  ];

  return (
    <div className="space-y-4">
      {/* Sticky Google Classroom Back + Subject Title Header */}
      <div className="sticky top-0 z-30 bg-[var(--vg-surface)] border border-[var(--vg-border-hairline)] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              goBack();
            }}
            className="clay-pill px-3 py-1.5 bg-[#F4F6F9] hover:bg-blue-50 text-[#0F172A] border border-slate-200/80 text-xs font-bold flex items-center gap-1.5 shrink-0"
            aria-label={t('back_btn', 'Back')}
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>{t('back_btn', 'Back')}</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
              {subjectObj?.icon} {subjectName}
            </h1>
            <p className="text-[11px] text-[#475569] truncate">
              {teacherName} · {currentUser.className}
            </p>
          </div>
        </div>

        <span className="font-mono-data text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-[#1E3A8A] shrink-0">
          {completedCount}/{chapters.length} Ch · {computedPct}%
        </span>
      </div>

      {/* Bold Classroom Subject Banner */}
      <section
        className="rounded-[26px] p-5 sm:p-6 text-white shadow-lg border border-white/20 space-y-3"
        style={{ background: headerGradient }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black/20 text-white">
              {currentUser.className} {currentUser.section ? `· Sec ${currentUser.section}` : ''}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {subjectName}
            </h2>
            <p className="text-xs sm:text-sm text-white/90 font-medium">
              Teacher: <strong>{teacherName}</strong>
            </p>
          </div>
          <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/20 backdrop-blur-xs text-2xl sm:text-3xl flex items-center justify-center shrink-0">
            {subjectObj?.icon || '📚'}
          </span>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs font-semibold text-white/95">
            <span>Syllabus Progress</span>
            <span className="font-mono-data font-bold">
              {completedCount} / {chapters.length} Chapters · {computedPct}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/25 overflow-hidden">
            <div className="h-full rounded-full bg-white transition-all duration-300" style={{ width: `${computedPct}%` }} />
          </div>
        </div>
      </section>

      {downloadToast && (
        <div className="clay-sage px-4 py-2.5 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{downloadToast}</span>
        </div>
      )}

      {/* 3 Google Classroom Tabs (wraps cleanly, zero horizontal scroll) */}
      <div className="clay-card ios-glass p-2 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A] hover:bg-blue-50/70'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Syllabus & Chapters */}
      {activeTab === 'chapters' && (
        <div className="space-y-3">
          {chapters.map((chapter) => {
            const isExpanded = expandedChapterId === chapter.id;
            const isSpeaking = speakingChapterId === chapter.id;

            return (
              <div key={chapter.id} className="clay-card p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedChapterId(isExpanded ? null : chapter.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    <span className="font-mono-data w-9 h-9 rounded-2xl bg-blue-100 text-[#1E3A8A] font-extrabold text-xs flex items-center justify-center shrink-0">
                      Ch {chapter.number}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {statusBadge(chapter.status)}
                        <span className="font-mono-data text-[11px] font-semibold text-[#475569]">
                          {chapter.duration} · {chapter.size}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#0F172A]">
                        {chapter.title}
                      </h3>
                      <p className="text-xs text-[#475569] leading-relaxed">{chapter.summary}</p>
                    </div>
                  </button>
                </div>

                {isExpanded && chapter.keyPoints?.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 space-y-1.5 text-xs">
                    <div className="font-bold text-[#0F172A]">Key Takeaways</div>
                    <ul className="list-disc pl-4 space-y-1 text-[#475569]">
                      {chapter.keyPoints.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleChapterSpeech(chapter)}
                    className={`clay-pill px-3 py-1.5 text-xs font-semibold border flex items-center gap-1.5 ${
                      isSpeaking
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-amber-50 text-[#7C2D12] border-amber-200'
                    }`}
                  >
                    {isSpeaking ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isSpeaking ? t('stop_audio', 'Stop Audio') : 'Listen Aloud'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOfflineDownload(`${subjectName} • Ch ${chapter.number}: ${chapter.title}`, 'Chapter Notes', chapter.size)}
                    className="clay-pill px-3 py-1.5 text-xs font-semibold bg-white text-[#0F172A] border border-slate-200 hover:bg-blue-50 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>Save ({chapter.size})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => cycleChapterStatus(chapter)}
                    className={`clay-pill px-3 py-1.5 text-xs font-semibold border flex items-center gap-1.5 ${
                      chapter.status === 'completed'
                        ? 'bg-emerald-100 text-[#064E3B] border-emerald-200'
                        : 'bg-[#F4F6F9] text-[#475569] border-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{chapter.status === 'completed' ? 'Completed ✓' : 'Mark Done'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Classwork & Quizzes */}
      {activeTab === 'classwork' && (
        <div className="space-y-4">
          {activeRecording && (
            <div className="clay-card p-4 bg-slate-900 text-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase text-blue-300">{activeRecording.subject}</span>
                  <h3 className="font-display font-bold text-sm sm:text-base truncate">{activeRecording.title}</h3>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActiveRecording(null)}>
                  Close
                </Button>
              </div>
              <p className="text-xs text-slate-300">{activeRecording.summary || activeRecording.chapter}</p>
            </div>
          )}

          {/* Recorded Classes */}
          <div className="clay-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#0F172A] flex items-center gap-2">
                <Film className="w-4 h-4 text-[#1D4ED8]" />
                <span>Recorded Classes ({subjectRecordings.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => setCurrentView('recordings')}
                className="text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                All Recordings →
              </button>
            </div>
            {subjectRecordings.length === 0 ? (
              <p className="text-xs text-[#475569]">No recordings uploaded for {subjectName} yet.</p>
            ) : (
              <div className="space-y-2.5">
                {subjectRecordings.map((rec) => (
                  <div key={rec.id} className="p-3.5 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-[#0F172A]">{rec.title}</div>
                      <div className="text-[11px] text-[#475569]">{rec.chapter} · {rec.duration} · {rec.teacher}</div>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Button size="sm" leftIcon={Play} onClick={() => setActiveRecording(rec)}>
                        Watch
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={Download}
                        onClick={() => handleOfflineDownload(rec.title, 'Video', rec.fileSize || '12 MB')}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Study Materials */}
          <div className="clay-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#0F172A] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#C2410C]" />
                <span>Study Notes & Materials ({subjectMaterials.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => setCurrentView('materials')}
                className="text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                All Notes →
              </button>
            </div>
            {subjectMaterials.length === 0 ? (
              <p className="text-xs text-[#475569]">Use the Syllabus & Chapters tab above to save chapter packs offline.</p>
            ) : (
              <div className="space-y-2.5">
                {subjectMaterials.map((mat) => (
                  <div key={mat.id} className="p-3.5 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-[#0F172A]">{mat.title}</div>
                      <div className="text-[11px] text-[#475569]">{mat.chapter} · {mat.type} · {mat.fileSize}</div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={Download}
                      onClick={() => handleOfflineDownload(mat.title, mat.type, mat.fileSize)}
                      className="shrink-0"
                    >
                      Save ({mat.fileSize})
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quizzes */}
          <div className="clay-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#0F172A] flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#0F766E]" />
                <span>Subject Quizzes ({subjectQuizzes.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => setCurrentView('quizzes')}
                className="text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                All Quizzes →
              </button>
            </div>
            {subjectQuizzes.length === 0 ? (
              <p className="text-xs text-[#475569]">No pending quizzes for {subjectName}. Check All Quizzes for practice tests.</p>
            ) : (
              <div className="space-y-2.5">
                {subjectQuizzes.map((quiz) => {
                  const attempt = quizAttempts.find((a) => a.quizId === quiz.id);
                  return (
                    <div key={quiz.id} className="p-3.5 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-[#0F172A]">{quiz.title}</div>
                        <div className="text-[11px] text-[#475569] font-mono-data">
                          {quiz.questions.length} Qs · {quiz.durationMinutes} min · {quiz.totalMarks} marks
                          {attempt ? ` · Best: ${attempt.percentage}%` : ''}
                        </div>
                      </div>
                      <Button size="sm" rightIcon={ArrowRight} onClick={() => setCurrentView('quizzes')} className="shrink-0">
                        {attempt ? 'Retake Quiz' : 'Start Quiz'}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Labs & Progress */}
      {activeTab === 'labs' && (
        <div className="space-y-4">
          {/* Subject Marks Card */}
          <div className="clay-card p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-[#0F172A] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[var(--vg-accent-ink)]" />
              <span>Subject Marks & Progress</span>
            </h3>
            {subjectMark ? (
              <div className="p-4 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-[#0F172A]">{subjectMark.subject}</div>
                    <div className="text-xs text-[#475569]">Teacher: {subjectMark.teacher}</div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-[#064E3B]">
                    Grade {subjectMark.grade}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs font-mono-data">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-[#475569] text-[10px] uppercase font-bold">Unit Test 1</div>
                    <div className="text-base font-extrabold text-[#0F172A]">{subjectMark.ut1} / 25</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-[#475569] text-[10px] uppercase font-bold">Midterm</div>
                    <div className="text-base font-extrabold text-[#0F172A]">{subjectMark.midterm} / {subjectMark.maxMarks}</div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#475569]">
                Syllabus progress is {computedPct}% ({completedCount}/{chapters.length} chapters completed).
              </p>
            )}
          </div>

          {/* Linked NCERT Virtual Labs */}
          <div className="clay-card p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-[#0F172A] flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-[#0F766E]" />
              <span>Linked NCERT Virtual Labs ({linkedLabs.length})</span>
            </h3>
            {linkedLabs.length === 0 ? (
              <div className="text-xs text-[#475569] space-y-2">
                <p>No specific virtual labs linked to {subjectName}. Explore all interactive Science & Maths labs anytime!</p>
                <Button size="sm" variant="secondary" onClick={() => setCurrentView('virtual_labs')}>
                  Browse All Virtual Labs
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {linkedLabs.map((lab) => {
                  const isDone = completedLabs.includes(lab.id);
                  return (
                    <div key={lab.id} className="p-4 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 flex flex-col justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#064E3B]">
                            {lab.subject} · {lab.grade}
                          </span>
                          {isDone && (
                            <span className="text-[11px] font-bold text-[#0F766E]">✓ Completed</span>
                          )}
                        </div>
                        <h4 className="font-display font-bold text-sm text-[#0F172A]">{lab.title}</h4>
                        <p className="text-xs text-[#475569] line-clamp-2">{lab.contextText}</p>
                      </div>
                      <Button
                        size="sm"
                        rightIcon={ArrowRight}
                        onClick={() => {
                          setSelectedLabId(lab.id);
                          setCurrentView('virtual_labs');
                        }}
                      >
                        Launch Lab
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
