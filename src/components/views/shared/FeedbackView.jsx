// VidyaGram - Feedback & Community Voice (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import { MessageSquareHeart, Send, CheckCircle2 } from 'lucide-react';

export const FeedbackView = () => {
  const { feedbacks, submitFeedback, activeRole, currentUser, setFeedbacks } = useApp();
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
      message,
    });
    setMessage('');
    setSubmittedToast(true);
    setTimeout(() => setSubmittedToast(false), 3000);
  };

  const updateStatus = (id, newStatus) => {
    setFeedbacks((prev) => prev.map((f) => (f.id === id ? { ...f, status: newStatus } : f)));
  };

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex items-center gap-3.5">
        <span className="p-3 rounded-2xl bg-rose-100 text-rose-700 shrink-0">
          <MessageSquareHeart className="w-6 h-6" />
        </span>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Feedback</h1>
          <p className="text-xs sm:text-sm text-[#475569]">Share suggestions or issues with your school team</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 clay-card p-5 space-y-4">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Send Feedback</h3>
          {submittedToast && (
            <div className="clay-sage p-3 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Feedback sent!
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-3 text-xs sm:text-sm">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3 rounded-2xl border border-slate-300 bg-white">
              <option value="Learning Content">Learning Content</option>
              <option value="Technical Issue">App Issue</option>
              <option value="Suggestion">Suggestion</option>
            </select>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your feedback..."
              className="w-full p-3 rounded-2xl border border-slate-300 bg-white"
            />
            <Button type="submit" fullWidth leftIcon={Send}>
              Submit Feedback
            </Button>
          </form>
        </div>

        <div className="lg:col-span-7 clay-card p-5 space-y-3">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Recent Feedback</h3>
          {feedbacks.map((fb) => (
            <div key={fb.id} className="p-4 rounded-2xl bg-[#F4F6F9] text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#0F172A]">{fb.author}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-[#7C2D12] font-bold">{fb.status}</span>
              </div>
              <p className="font-reading text-[#475569]">"{fb.message}"</p>
              {activeRole === 'admin' && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => updateStatus(fb.id, 'Resolved')} className="px-3 py-1 rounded-full bg-[#0F766E] text-white font-bold">
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
