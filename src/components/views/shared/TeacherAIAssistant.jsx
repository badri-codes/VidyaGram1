// VidyaGram - GuruSahayak (Teacher AI Teaching Copilot)
// Created by Team AROHA

import React, { useState } from 'react';
import { generateTeacherAIResponse } from '../../../services/aiService';
import { Button } from '../../ui/Button';
import {
  Sparkles,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';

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
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-hero-violet p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-3xl shrink-0">
            🧑‍🏫
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl font-extrabold text-white">GuruSahayak · Teacher AI Copilot</h1>
              <span className="text-[10px] bg-white/20 px-2.5 py-0.5 rounded-full font-semibold text-white">NCERT & State Aligned</span>
            </div>
            <p className="text-xs text-purple-100 mt-1">
              Draft lesson plans, diagnostic quizzes, and simplified analogies in seconds
            </p>
          </div>
        </div>

        <div className="text-xs bg-white/15 p-3 rounded-2xl border border-white/25 text-white shrink-0">
          <div className="font-semibold">Teacher Review Flow</div>
          <div className="text-purple-100 text-[11px]">Verify drafts before sharing with students</div>
        </div>
      </div>

      {/* Mode Selector Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { type: 'lesson_plan', label: '📋 Lesson Plan (5E Model)', desc: '45-min structured plan' },
          { type: 'mcq_gen', label: '❓ 5-Question MCQ Bank', desc: 'Auto-graded with answers' },
          { type: 'analogy', label: '💡 Real-Life Analogies', desc: 'Rural school relatable' },
          { type: 'revision', label: '📄 1-Page Revision Notes', desc: 'Exam revision bullets' },
        ].map((btn) => (
          <button
            key={btn.type}
            type="button"
            onClick={() => {
              setSelectedType(btn.type);
              handleGenerate(btn.label, btn.type);
            }}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              selectedType === btn.type
                ? 'bg-purple-50 border-[#5B21B6] shadow-sm ring-2 ring-[#5B21B6]/20'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="font-bold text-xs text-[#0F172A]">{btn.label}</div>
            <div className="text-[11px] text-[#475569] mt-0.5">{btn.desc}</div>
          </button>
        ))}
      </div>

      {/* Prompt Customization Bar */}
      <div className="clay-card p-3 flex gap-2">
        <input
          type="text"
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          placeholder="Specify topic, grade or syllabus (e.g., 'Class 9 Structure of the Atom')..."
          className="flex-1 px-3 py-2 text-xs sm:text-sm text-[#0F172A] bg-transparent focus:outline-none min-w-0"
        />
        <Button size="sm" leftIcon={Sparkles} onClick={() => handleGenerate(queryInput, selectedType)}>
          Generate Plan
        </Button>
      </div>

      {/* Generated Output Display */}
      {generatedOutput && (
        <div className="clay-card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#5B21B6] bg-purple-100 px-2.5 py-0.5 rounded-full">
                  AI Draft Generated
                </span>
                <span className="text-xs text-[#475569]">Review before sharing</span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#0F172A] mt-1">{generatedOutput.title}</h2>
            </div>

            <Button variant="secondary" size="sm" leftIcon={copied ? Check : Copy} onClick={handleCopyToClipboard}>
              {copied ? 'Copied!' : 'Copy Text'}
            </Button>
          </div>

          {generatedOutput.phases ? (
            <div className="space-y-5 text-xs text-[#0F172A]">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F4F6F9] p-3.5 rounded-2xl border border-slate-200">
                <div><strong>Grade:</strong> {generatedOutput.targetGrade}</div>
                <div><strong>Subject:</strong> {generatedOutput.subject}</div>
                <div><strong>Duration:</strong> {generatedOutput.duration}</div>
                <div><strong>Model:</strong> {generatedOutput.pedagogy}</div>
              </div>

              <div>
                <h4 className="font-bold mb-2">Learning Objectives:</h4>
                <ul className="font-reading text-sm list-disc pl-5 space-y-1 text-[#475569]">
                  {generatedOutput.objectives.map((obj, i) => (
                    <li key={i}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold">5E Instructional Flow:</h4>
                {generatedOutput.phases.map((p, i) => (
                  <div key={i} className="p-3.5 rounded-2xl border border-slate-200 bg-white">
                    <div className="font-bold text-[#5B21B6] mb-1">{p.phase}</div>
                    <p className="font-reading text-sm text-[#475569]">{p.activity}</p>
                  </div>
                ))}
              </div>

              <div className="clay-amber p-3.5 text-xs">
                <strong>Homework & Follow-up:</strong> {generatedOutput.homework}
              </div>
            </div>
          ) : generatedOutput.questions ? (
            <div className="space-y-4">
              {generatedOutput.questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-2xl border border-slate-200 bg-[#F4F6F9] text-xs space-y-2">
                  <div className="font-bold text-[#0F172A]">Q{idx + 1}. {q.question}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`p-2 rounded-xl border text-xs ${
                          opt === q.answer ? 'bg-emerald-50 border-[#0F766E] font-semibold text-[#064E3B]' : 'bg-white border-slate-200 text-[#475569]'
                        }`}
                      >
                        {opt} {opt === q.answer && '✓ (Key)'}
                      </div>
                    ))}
                  </div>
                  <div className="font-reading text-xs text-[#475569] pt-1">
                    💡 <strong>Explanation:</strong> {q.explanation}
                  </div>
                </div>
              ))}
            </div>
          ) : generatedOutput.analogies ? (
            <div className="space-y-4 text-xs">
              {generatedOutput.analogies.map((an, idx) => (
                <div key={idx} className="clay-amber p-4 space-y-1.5">
                  <span className="font-display font-bold text-sm">{an.concept}</span>
                  <p className="font-reading text-sm leading-relaxed">{an.analogy}</p>
                </div>
              ))}
            </div>
          ) : null}

          <div className="p-3.5 bg-[#F4F6F9] rounded-2xl border border-slate-200 text-[11px] text-[#475569] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
            <span>
              <strong>Teacher Guidance:</strong> Verify scientific formulas and textbook question numbers with NCERT / State Board curriculum before classroom presentation.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
