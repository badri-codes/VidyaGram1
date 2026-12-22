// VidyaGram - Teacher Doubt Support & Q&A Forum (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { generateStudentAIResponse } from '../../../services/aiService';
import { Button } from '../../ui/Button';
import { HelpCircle, Plus, MessageSquare, Lightbulb, User } from 'lucide-react';

export const DoubtSupportView = () => {
  const { doubts, addDoubt, replyToDoubt, activeRole, currentUser, language, t } = useApp();
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAskModal, setShowAskModal] = useState(false);
  const [activeReplyDoubtId, setActiveReplyDoubtId] = useState(null);
  const [replyInput, setReplyInput] = useState('');

  const [subject, setSubject] = useState('Mathematics');
  const [topic, setTopic] = useState('');
  const [question, setQuestion] = useState('');
  const [askAIToggle, setAskAIToggle] = useState(true);

  const handleAskDoubt = (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    let aiAnswer = null;
    if (askAIToggle) {
      aiAnswer = generateStudentAIResponse(question, { grade: 8, language }).text;
    }

    addDoubt({
      subject,
      topic: topic || 'General Question',
      question,
      aiAssisted: askAIToggle,
      aiDraft: aiAnswer,
    });

    setShowAskModal(false);
    setQuestion('');
    setTopic('');
  };

  const handleSendTeacherReply = (doubtId) => {
    if (!replyInput.trim()) return;
    replyToDoubt(doubtId, replyInput);
    setActiveReplyDoubtId(null);
    setReplyInput('');
  };

  const filtered = doubts.filter((d) => {
    if (filterStatus === 'open') return d.status === 'open';
    if (filterStatus === 'resolved') return d.status === 'resolved';
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="p-3 rounded-2xl bg-blue-100 text-[#1D4ED8] shrink-0">
            <HelpCircle className="w-6 h-6" />
          </span>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--vg-ink-primary)]">{t('doubt_desk_title')}</h2>
            <p className="text-xs text-[var(--vg-ink-secondary)]">{t('doubt_desk_sub')}</p>
          </div>
        </div>

        <Button size="sm" leftIcon={Plus} onClick={() => setShowAskModal(true)} className="min-h-[44px]">
          {t('ask_teacher_btn')}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: t('all') },
          { id: 'open', label: t('open') },
          { id: 'resolved', label: t('resolved') },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id)}
            className={`clay-pill min-h-[44px] sm:min-h-[38px] px-4 py-1.5 text-xs font-semibold ${
              filterStatus === tab.id
                ? 'vg-bg-accent'
                : 'bg-[var(--vg-surface)] text-[var(--vg-ink-secondary)] border border-[var(--vg-border-hairline)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((d) => (
          <div key={d.id} className="clay-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#1E3A8A] bg-blue-100 px-2.5 py-0.5 rounded-full">
                  {d.subject}
                </span>
                <span className="text-xs font-bold text-[#0F172A]">{d.topic}</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                  d.status === 'resolved'
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
                }`}
              >
                {d.status === 'resolved' ? `${t('resolved')} ✓` : t('awaiting_teacher')}
              </span>
            </div>

            <div>
              <div className="text-xs text-[#475569] mb-1 flex items-center gap-1 font-medium">
                <User className="w-3.5 h-3.5" /> {d.studentName} · <span className="font-mono-data">{d.createdAt}</span>
              </div>
              <p className="font-display text-base font-bold text-[#0F172A]">{d.question}</p>
            </div>

            {d.aiAssisted && d.aiDraft && (
              <div className="clay-amber p-3.5 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1">
                  <Lightbulb className="w-3.5 h-3.5" /> Quick Hint:
                </div>
                <p className="font-reading whitespace-pre-line leading-relaxed">{d.aiDraft}</p>
              </div>
            )}

            {d.teacherReply ? (
              <div className="clay-sky p-3.5 text-xs space-y-1">
                <div className="font-bold">Teacher Reply ({d.teacherReply.teacherName}):</div>
                <p className="font-reading leading-relaxed">{d.teacherReply.text}</p>
              </div>
            ) : (
              activeRole === 'teacher' && (
                <div>
                  {activeReplyDoubtId === d.id ? (
                    <div className="space-y-2 pt-2">
                      <textarea
                        rows={3}
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        placeholder={`Reply to ${d.studentName}...`}
                        className="w-full text-xs p-3 rounded-2xl border border-slate-300 bg-white"
                      />
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setActiveReplyDoubtId(null)}>
                          Cancel
                        </Button>
                        <Button size="sm" onClick={() => handleSendTeacherReply(d.id)}>
                          Post Reply
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      variant="pill"
                      size="sm"
                      leftIcon={MessageSquare}
                      onClick={() => setActiveReplyDoubtId(d.id)}
                    >
                      Reply as {currentUser.name}
                    </Button>
                  )}
                </div>
              )
            )}
          </div>
        ))}
      </div>

      {showAskModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="clay-card max-w-lg w-full p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[var(--vg-ink-primary)]">{t('ask_teacher_btn')}</h2>
            <form onSubmit={handleAskDoubt} className="space-y-3 text-xs">
              <select value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full min-h-[44px] p-3 rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]">
                <option value="Mathematics">{t('ai_subj_math')}</option>
                <option value="Science">{t('ai_subj_science')}</option>
                <option value="EVS">EVS</option>
                <option value="English">{t('ai_subj_english')}</option>
              </select>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={t('topic_placeholder')}
                className="w-full min-h-[44px] p-3 rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
              />
              <textarea
                rows={4}
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t('write_question_placeholder')}
                className="w-full p-3 rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
              />
              <label className="flex items-center justify-between bg-amber-50 dark:bg-amber-500/15 p-3 rounded-2xl border border-amber-200 dark:border-amber-500/30 cursor-pointer">
                <span className="font-bold text-amber-900 dark:text-amber-200">{t('include_ai_hint')}</span>
                <input type="checkbox" checked={askAIToggle} onChange={(e) => setAskAIToggle(e.target.checked)} className="w-4 h-4 accent-[#0066cc]" />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" size="sm" onClick={() => setShowAskModal(false)}>
                  {t('cancel')}
                </Button>
                <Button type="submit" size="sm">
                  {t('submit_doubt')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
