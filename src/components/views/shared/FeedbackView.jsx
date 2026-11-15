// VidyaGram - Feedback & Continuous Improvement System
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  MessageSquareHeart, 
  Send, 
  CheckCircle2, 
  Clock, 
  User, 
  Filter, 
  AlertCircle,
  HelpCircle,
  Tag
} from 'lucide-react';

export const FeedbackView = () => {
  const { feedbacks, submitFeedback, activeRole, currentUser, setFeedbacks, t } = useApp();
  const [category, setCategory] = useState('Learning Content');
  const [message, setMessage] = useState('');
  const [submittedToast, setSubmittedToast] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    submitFeedback({
      author: `${currentUser.name} (${currentUser.role.toUpperCase()})`,
      role: currentUser.role,
      category,
      message
    });

    setMessage('');
    setSubmittedToast(true);
    setTimeout(() => setSubmittedToast(false), 3000);
  };

  const updateStatus = (id, newStatus) => {
    setFeedbacks(prev => prev.map(f => {
      if (f.id === id) return { ...f, status: newStatus };
      return f;
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-rose-100 text-rose-700 rounded-xl">
            <MessageSquareHeart className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Feedback & Community Voice</h1>
            <p className="text-sm text-slate-500">Share suggestions, curriculum requests, or technical issues directly with school leadership</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Submission Form (Students, Teachers, Parents) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800">Submit New Feedback</h3>
          <p className="text-xs text-slate-500">Your feedback helps Team AROHA and school administrators make education more accessible.</p>

          {submittedToast && (
            <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-3 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Feedback submitted! Tracked by the Block Education Office.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Feedback Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              >
                <option value="Learning Content">Learning Content & Curriculum</option>
                <option value="Technical Issue">Technical Issue & App Performance</option>
                <option value="Suggestion">Feature Suggestion & Ideas</option>
                <option value="General">General Inquiries / School Support</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Your Detailed Feedback</label>
              <textarea
                rows="5"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your feedback or suggestion here..."
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-rose-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit to Administration</span>
            </button>
          </form>
        </div>

        {/* Feedback Submissions List (Admin Triage view or submitter log) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-base font-bold text-slate-800">
              {activeRole === 'admin' ? 'Administrative Feedback Triage & Resolution' : 'Community Feedback Log'}
            </h3>
            <span className="text-xs text-slate-400">{feedbacks.length} submissions recorded</span>
          </div>

          <div className="space-y-3">
            {feedbacks.map((fb) => (
              <div
                key={fb.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{fb.author}</span>
                    <span className="text-[10px] bg-white border px-2 py-0.5 rounded-full text-slate-600">
                      {fb.category}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">{fb.submittedAt}</span>
                </div>

                <p className="text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-100">
                  "{fb.message}"
                </p>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-medium">Status:</span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      fb.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {fb.status}
                    </span>
                  </div>

                  {activeRole === 'admin' && (
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => updateStatus(fb.id, 'In Review')}
                        className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-[10px] font-semibold"
                      >
                        In Review
                      </button>
                      <button
                        onClick={() => updateStatus(fb.id, 'Resolved')}
                        className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-semibold"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
