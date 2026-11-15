// VidyaGram - VidyaMitra (Student AI Learning Tutor)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  STUDENT_QUICK_PROMPTS, 
  generateStudentAIResponse 
} from '../../../services/aiService';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  BookOpen, 
  HelpCircle, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle,
  Lightbulb
} from 'lucide-react';

export const StudentAIAssistant = () => {
  const { language, currentUser, t } = useApp();
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'ai',
      text: `Namaskara ${currentUser.name}! I am **VidyaMitra**, your digital learning companion created by Team AROHA for Government School students.\n\nI can explain difficult science and math concepts in simple everyday terms, break down formulas step-by-step, and answer doubts in ${language === 'kn' ? 'ಕನ್ನಡ' : language === 'hi' ? 'हिन्दी' : 'English'}.\n\nWhat would you like to explore today?`,
      timestamp: 'Just now',
      suggestedQuestions: [
        "Explain Newton's Third Law simply",
        "How does photosynthesis make oxygen?",
        "Help me solve 2x² + 5x - 3 = 0"
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const handleSendMessage = (textToSend) => {
    const query = textToSend || inputValue;
    if (!query.trim()) return;

    // Add user message
    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: 'Just now'
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);

    // Simulate AI thinking and response
    setTimeout(() => {
      const aiReply = generateStudentAIResponse(query, { grade: 9, language });
      const newAiMsg = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: aiReply.text,
        timestamp: 'Just now',
        suggestedQuestions: aiReply.suggestedQuestions,
        badge: aiReply.aiBadge
      };
      setMessages(prev => [...prev, newAiMsg]);
      setIsThinking(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-3xl shadow-inner">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">VidyaMitra · Student AI Tutor</h1>
              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-medium">Class 1–12 Support</span>
            </div>
            <p className="text-xs text-amber-100 mt-1">
              Encouraging deep understanding step-by-step in your preferred regional language
            </p>
          </div>
        </div>

        <div className="text-right text-xs bg-amber-700/40 p-2.5 rounded-xl border border-amber-400/30">
          <div className="font-semibold text-white">Socratic Guidance Active</div>
          <div className="text-amber-200 text-[11px]">Guides step-by-step rather than just blurting answers</div>
        </div>
      </div>

      {/* Quick Starter Prompts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-400 shrink-0 font-medium flex items-center gap-1">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Quick Prompts:
        </span>
        {STUDENT_QUICK_PROMPTS.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p.prompt)}
            className="shrink-0 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200 hover:border-amber-400 px-3 py-1.5 rounded-xl transition-all shadow-2xs"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6 space-y-4 min-h-[420px] max-h-[600px] overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'ai' && (
              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 text-sm font-bold border border-amber-200">
                VM
              </div>
            )}

            <div className={`max-w-2xl space-y-2 ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`p-4 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-amber-600 text-white rounded-tr-none'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none font-sans whitespace-pre-line'
                }`}
              >
                {m.text}
              </div>

              {/* AI Badge & Follow-up suggestions */}
              {m.sender === 'ai' && m.suggestedQuestions && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                    Suggested Next Questions:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {m.suggestedQuestions.map((sq, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(sq)}
                        className="text-[11px] bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 px-2.5 py-1 rounded-lg transition-colors border border-slate-200"
                      >
                        👉 {sq}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {m.sender === 'user' && (
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                {currentUser.avatar || 'U'}
              </div>
            )}
          </div>
        ))}

        {isThinking && (
          <div className="flex gap-3 items-center text-xs text-slate-500">
            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
              VM
            </div>
            <div className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-2xl flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              <span>VidyaMitra is preparing a step-by-step explanation...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex gap-2 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-sm"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask a question or paste a textbook problem in English, Hindi, or Kannada..."
          className="flex-1 px-4 py-2.5 text-xs text-slate-800 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!inputValue.trim()}
          className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
        >
          <span>Ask</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
