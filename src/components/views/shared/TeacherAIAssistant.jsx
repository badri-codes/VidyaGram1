// VidyaGram - Teacher Lesson Helper (Clean Zero-Purple, Flat iOS Design)
// Created by Team AROHA

import React, { useState } from 'react';
import { generateTeacherAIResponse } from '../../../services/aiService';
import { Button } from '../../ui/Button';
import { SectionHeadingStrip } from '../../ui/SectionHeadingStrip';
import {
  FileText,
  Copy,
  Check,
  AlertTriangle,
  ClipboardList,
  HelpCircle,
  Lightbulb,
  BookOpen,
} from 'lucide-react';

const MODES = [
  { type: 'lesson_plan', label: 'Lesson Plan (5E)', desc: '45-min structured flow', icon: ClipboardList },
  { type: 'mcq_gen', label: '5-Question Quiz', desc: 'MCQs with answer key', icon: HelpCircle },
  { type: 'analogy', label: 'Class Analogies', desc: 'Everyday local examples', icon: Lightbulb },
  { type: 'revision', label: 'Revision Sheet', desc: '1-page summary notes', icon: BookOpen },
];

export const TeacherAIAssistant = () => {
  const [selectedType, setSelectedType] = useState('lesson_plan');
  const [queryInput, setQueryInput] = useState('');
  const [generatedOutput, setGeneratedOutput] = useState(() => generateTeacherAIResponse('', 'lesson_plan'));
  const [copied, setCopied] = useState(false);

  const handleGenerate = (promptText, type) => {
    const q = promptText || queryInput;
    const targetType = type || selectedType;
    const result = generateTeacherAIResponse(q, targetType);
    setGeneratedOutput(result);
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(generatedOutput, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="pb-4 border-b border-[var(--vg-border-hairline)]">
        <p className="text-xs font-medium text-[var(--vg-ink-secondary)]">
          Teacher Tools · GHS Rampur 01
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--vg-ink-primary)] mt-0.5">
          Lesson Helper
        </h1>
        <p className="text-xs sm:text-sm text-[var(--vg-ink-secondary)] mt-1">
          Draft 45-minute lesson plans, class quizzes, and revision notes. Review before sharing.
        </p>
      </header>

      {/* Mode Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {MODES.map((btn) => {
          const Icon = btn.icon;
          const active = selectedType === btn.type;
          return (
            <button
              key={btn.type}
              type="button"
              onClick={() => {
                setSelectedType(btn.type);
                handleGenerate(btn.label, btn.type);
              }}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                active
                  ? 'border-[var(--vg-accent)] bg-[var(--vg-accent-soft)]'
                  : 'border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] hover:bg-[var(--vg-surface-elevated)]'
              }`}
            >
              <Icon className="w-4 h-4 text-[var(--vg-accent-ink)] mb-1.5" />
              <div className="font-semibold text-xs sm:text-sm text-[var(--vg-ink-primary)]">{btn.label}</div>
              <div className="text-[11px] text-[var(--vg-ink-secondary)] mt-0.5">{btn.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Topic Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleGenerate(queryInput, selectedType);
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <input
          type="text"
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          placeholder="Topic or grade (e.g., Class 9 Structure of the Atom)..."
          className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-sm text-[var(--vg-ink-primary)] focus:outline-none focus:border-[var(--vg-accent)]"
        />
        <Button type="submit" size="md" leftIcon={FileText}>
          Draft Plan
        </Button>
      </form>

      {/* Output */}
      {generatedOutput && (
        <div className="space-y-5">
          <SectionHeadingStrip
            title={generatedOutput.title || 'Draft'}
            icon={FileText}
            tone="blue"
            right={
              <Button variant="secondary" size="sm" leftIcon={copied ? Check : Copy} onClick={handleCopyToClipboard}>
                {copied ? 'Copied' : 'Copy'}
              </Button>
            }
          />

          {generatedOutput.phases ? (
            <div className="space-y-5 text-sm text-[var(--vg-ink-primary)]">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-y border-[var(--vg-border-hairline)] text-xs">
                <div><span className="text-[var(--vg-ink-secondary)] block">Grade</span><strong>{generatedOutput.targetGrade}</strong></div>
                <div><span className="text-[var(--vg-ink-secondary)] block">Subject</span><strong>{generatedOutput.subject}</strong></div>
                <div><span className="text-[var(--vg-ink-secondary)] block">Duration</span><strong>{generatedOutput.duration}</strong></div>
                <div><span className="text-[var(--vg-ink-secondary)] block">Model</span><strong>{generatedOutput.pedagogy}</strong></div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Learning Objectives</h4>
                <ul className="font-reading list-disc pl-5 space-y-1 text-[var(--vg-ink-secondary)]">
                  {generatedOutput.objectives.map((obj, i) => (
                    <li key={i}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="divide-y divide-[var(--vg-border-hairline)] border-t border-[var(--vg-border-hairline)]">
                {generatedOutput.phases.map((p, i) => (
                  <div key={i} className="py-3 space-y-1">
                    <div className="font-semibold text-[var(--vg-accent-ink)]">{p.phase}</div>
                    <p className="font-reading text-[var(--vg-ink-secondary)]">{p.activity}</p>
                  </div>
                ))}
              </div>

              <div className="clay-amber p-3.5 text-xs">
                <strong>Homework:</strong> {generatedOutput.homework}
              </div>
            </div>
          ) : generatedOutput.questions ? (
            <div className="divide-y divide-[var(--vg-border-hairline)]">
              {generatedOutput.questions.map((q, idx) => (
                <div key={q.id} className="py-3.5 text-sm space-y-2">
                  <div className="font-semibold text-[var(--vg-ink-primary)]">Q{idx + 1}. {q.question}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[var(--vg-ink-secondary)]">
                    {q.options?.map((opt, oIdx) => (
                      <div key={oIdx}>• {opt}</div>
                    ))}
                  </div>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Answer: {q.correctAnswer}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2 font-reading text-sm text-[var(--vg-ink-secondary)] whitespace-pre-line">
              {generatedOutput.content || generatedOutput.explanation || JSON.stringify(generatedOutput, null, 2)}
            </div>
          )}

          <div className="flex items-start gap-2 text-xs text-[var(--vg-ink-secondary)] pt-2 border-t border-[var(--vg-border-hairline)]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>Please review all drafted notes and questions for your class syllabus before distributing.</span>
          </div>
        </div>
      )}
    </div>
  );
};
