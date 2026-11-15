// VidyaGram - Doubt Support & Q&A Forum (Prashna Manch)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { generateStudentAIResponse } from '../../../services/aiService';
import { 
  HelpCircle, 
  Plus, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  Sparkles, 
  User, 
  Send, 
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const DoubtSupportView = () => {
  const { doubts, addDoubt, replyToDoubt, activeRole, currentUser, language, t } = useApp();
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'open' | 'resolved'
  const [showAskModal, setShowAskModal] = useState(false);
  const [activeReplyDoubtId, setActiveReplyDoubtId] = useState(null);
  const [replyInput, setReplyInput] = useState('');

  // Ask Doubt Form State
  const [subject, setSubject] = useState('Science');
  const [topic, setTopic] = useState('');
  const [question, setQuestion] = useState('');
  const [askAIToggle, setAskAIToggle] = useState(true);

  const handleAskDoubt = (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    let aiAnswer = null;
    if (askAIToggle) {
      const resp = generateStudentAIResponse(question, { grade: 9, language });
      aiAnswer = resp.text;
    }

    addDoubt({
      subject,
      topic: topic || 'General Topic',
      question,
      aiAssisted: askAIToggle,
      aiDraft: aiAnswer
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

  const filtered = doubts.filter(d => {
    if (filterStatus === 'open') return d.status === 'open';
    if (filterStatus === 'resolved') return d.status === 'resolved';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
            <HelpCircle className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Doubt Support & Clarifications</h1>
            <p className="text-sm text-slate-500">Ask your teachers academic questions with instant VidyaMitra AI scaffolding</p>
          </div>
        </div>

        <button
          onClick={() => setShowAskModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Ask a Doubt
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        {[
          { id: 'all', label: 'All Doubts' },
          { id: 'open', label: '⏳ Open / Awaiting Reply' },
          { id: 'resolved', label: '✅ Resolved' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
              filterStatus === tab.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Doubts List */}
      <div className="space-y-4">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 hover:border-slate-300 transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg">
                  {d.subject}
                </span>
                <span className="text-xs font-semibold text-slate-700">{d.topic}</span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">{d.createdAt}</span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                  d.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {d.status === 'resolved' ? 'Resolved ✓' : 'Awaiting Teacher'}
                </span>
              </div>
            </div>

            {/* Question Body */}
            <div>
              <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5 font-medium">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>{d.studentName} asked:</span>
              </div>
              <p className="text-sm font-medium text-slate-800">{d.question}</p>
            </div>

            {/* AI Assistant Explanation Box (if active) */}
            {d.aiAssisted && d.aiDraft && (
              <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-xl text-xs space-y-2">
                <div className="flex items-center gap-1.5 text-amber-800 font-bold">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>VidyaMitra AI Immediate Guidance:</span>
                </div>
                <p className="text-slate-700 whitespace-pre-line leading-relaxed">{d.aiDraft}</p>
              </div>
            )}

            {/* Teacher Reply */}
            {d.teacherReply ? (
              <div className="bg-indigo-50/60 border border-indigo-200 p-4 rounded-xl text-xs space-y-1.5">
                <div className="flex items-center justify-between text-indigo-900 font-bold">
                  <span>Teacher Response ({d.teacherReply.teacherName}):</span>
                  <span className="text-[10px] text-indigo-600 font-normal">{d.teacherReply.repliedAt}</span>
                </div>
                <p className="text-slate-800 leading-relaxed font-medium">{d.teacherReply.text}</p>
              </div>
            ) : (
              activeRole === 'teacher' && (
                <div>
                  {activeReplyDoubtId === d.id ? (
                    <div className="space-y-2 pt-2 border-t">
                      <textarea
                        rows="3"
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        placeholder="Type detailed teacher explanation for Rahul..."
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-600"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setActiveReplyDoubtId(null)}
                          className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSendTeacherReply(d.id)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-1.5 rounded-lg"
                        >
                          Post Reply
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setActiveReplyDoubtId(d.id)}
                      className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold px-3 py-1.5 rounded-lg border border-indigo-200 flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Reply to Student
                    </button>
                  )}
                </div>
              )
            )}
          </div>
        ))}
      </div>

      {/* ASK DOUBT MODAL */}
      {showAskModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Ask an Academic Doubt</h2>
            <form onSubmit={handleAskDoubt} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                >
                  <option value="Science">Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Social Science">Social Science</option>
                  <option value="English">English</option>
                  <option value="Kannada">Kannada</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Topic / Chapter</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Newton's Third Law or Quadratic Roots"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Your Question / Confusion</label>
                <textarea
                  rows="4"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Explain clearly what part of the lesson or formula is confusing..."
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              {/* Instant VidyaMitra AI helper toggle */}
              <div className="flex items-center justify-between bg-amber-50 p-3 rounded-xl border border-amber-200">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <div>
                    <span className="font-bold text-amber-950 block">Instant AI Scaffolding</span>
                    <span className="text-[11px] text-amber-800">Generate immediate step-by-step guidance while teacher reviews</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={askAIToggle}
                  onChange={(e) => setAskAIToggle(e.target.checked)}
                  className="w-4 h-4 accent-amber-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAskModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  Submit Doubt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
