// VidyaGram - GuruSahayak (Teacher AI Teaching Copilot)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  TEACHER_QUICK_PROMPTS, 
  generateTeacherAIResponse 
} from '../../../services/aiService';
import { 
  Sparkles, 
  BookOpen, 
  FileText, 
  HelpCircle, 
  Copy, 
  Check, 
  Send, 
  AlertTriangle, 
  CheckCircle2, 
  Edit3, 
  PlusCircle,
  Lightbulb
} from 'lucide-react';

export const TeacherAIAssistant = () => {
  const { setQuizzes, setMaterials } = useApp();
  const [selectedType, setSelectedType] = useState('lesson_plan');
  const [queryInput, setQueryInput] = useState('');
  const [generatedOutput, setGeneratedOutput] = useState(() => generateTeacherAIResponse('', 'lesson_plan'));
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = (promptText, type) => {
    const q = promptText || queryInput;
    const t = type || selectedType;
    setIsGenerating(true);

    setTimeout(() => {
      const result = generateTeacherAIResponse(q, t);
      setGeneratedOutput(result);
      setIsGenerating(false);
    }, 500);
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(generatedOutput, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-indigo-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-3xl shadow-inner">
            🧑‍🏫
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">GuruSahayak · Teacher AI Copilot</h1>
              <span className="text-[10px] bg-indigo-500/50 px-2 py-0.5 rounded-full font-medium">NCERT & State Aligned</span>
            </div>
            <p className="text-xs text-indigo-200 mt-1">
              Draft comprehensive lesson plans, generate diagnostic quizzes, and create simplified analogies in seconds
            </p>
          </div>
        </div>

        <div className="text-xs bg-indigo-950/60 p-2.5 rounded-xl border border-indigo-400/30 text-right">
          <div className="font-semibold text-white">Teacher Review & Verification Flow</div>
          <div className="text-indigo-300 text-[11px]">All AI content is drafted for teacher moderation before publishing</div>
        </div>
      </div>

      {/* Mode Selector Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { type: 'lesson_plan', label: '📋 Lesson Plan (5E Model)', desc: '45-min structured plan' },
          { type: 'mcq_gen', label: '❓ 5-Question MCQ Bank', desc: 'Auto-graded with answers' },
          { type: 'analogy', label: '💡 Real-Life Analogies', desc: 'Rural school relatable' },
          { type: 'revision', label: '📄 1-Page Revision Notes', desc: 'Exam revision bullets' }
        ].map((btn) => (
          <button
            key={btn.type}
            onClick={() => {
              setSelectedType(btn.type);
              handleGenerate(btn.label, btn.type);
            }}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              selectedType === btn.type
                ? 'bg-indigo-50 border-indigo-600 shadow-sm ring-2 ring-indigo-600/20'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="font-bold text-xs text-slate-800">{btn.label}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{btn.desc}</div>
          </button>
        ))}
      </div>

      {/* Prompt Customization Bar */}
      <div className="flex gap-2 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        <input
          type="text"
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          placeholder="Specify topic, grade or syllabus (e.g., 'Class 9 Structure of the Atom' or 'Class 10 Trigonometry')..."
          className="flex-1 px-4 py-2 text-xs text-slate-800 focus:outline-none"
        />
        <button
          onClick={() => handleGenerate(queryInput, selectedType)}
          className="bg-indigo-700 hover:bg-indigo-800 text-white font-semibold px-5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Generate Plan</span>
        </button>
      </div>

      {/* Generated Output Display */}
      {generatedOutput && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                  AI Draft Generated
                </span>
                <span className="text-xs text-slate-400">Review & adapt before sharing with students</span>
              </div>
              <h2 className="text-xl font-bold text-slate-800 mt-1">{generatedOutput.title}</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyToClipboard}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Text'}</span>
              </button>
            </div>
          </div>

          {/* AI Content Formatting depending on response type */}
          {generatedOutput.phases ? (
            /* Lesson Plan 5E Model */
            <div className="space-y-5 text-xs text-slate-700">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div><strong>Grade:</strong> {generatedOutput.targetGrade}</div>
                <div><strong>Subject:</strong> {generatedOutput.subject}</div>
                <div><strong>Duration:</strong> {generatedOutput.duration}</div>
                <div><strong>Model:</strong> {generatedOutput.pedagogy}</div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">Learning Objectives:</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {generatedOutput.objectives.map((obj, i) => (
                    <li key={i}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-3">5E Instructional Flow:</h4>
                <div className="space-y-3">
                  {generatedOutput.phases.map((p, i) => (
                    <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs">
                      <div className="font-bold text-indigo-800 mb-1">{p.phase}</div>
                      <p className="text-slate-600">{p.activity}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                <strong>Homework & Follow-up:</strong> {generatedOutput.homework}
              </div>
            </div>
          ) : generatedOutput.questions ? (
            /* Generated MCQs */
            <div className="space-y-4">
              {generatedOutput.questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-xs space-y-2">
                  <div className="font-bold text-slate-800">
                    Q{idx + 1}. {q.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`p-2 rounded-lg border text-xs ${
                          opt === q.answer ? 'bg-emerald-50 border-emerald-400 font-semibold text-emerald-900' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {opt} {opt === q.answer && '✓ (Key)'}
                      </div>
                    ))}
                  </div>
                  <div className="text-[11px] text-slate-600 pt-1">
                    💡 <strong>Explanation:</strong> {q.explanation}
                  </div>
                </div>
              ))}
            </div>
          ) : generatedOutput.analogies ? (
            /* Analogies breakdown */
            <div className="space-y-4 text-xs">
              {generatedOutput.analogies.map((an, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-amber-50/40 space-y-1.5">
                  <span className="font-bold text-amber-900 text-sm">{an.concept}</span>
                  <p className="text-slate-700 leading-relaxed">{an.analogy}</p>
                </div>
              ))}
            </div>
          ) : null}

          {/* Mandatory Teacher Disclaimer */}
          <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-[11px] text-slate-500 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Teacher Guidance:</strong> AI outputs can occasionally produce approximations. Please verify scientific formulas and textbook question numbers with the NCERT / Karnataka State Board curriculum before classroom presentation.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
