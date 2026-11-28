// VidyaGram - VidyaMitra (Student AI Tutor with Quick Chips, Voice Input & Read-Aloud)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { STUDENT_QUICK_PROMPTS, generateStudentAIResponse } from '../../../services/aiService';
import { speakText } from '../../../services/speech';
import { Button } from '../../ui/Button';
import { Send, Mic, MicOff, Volume2, Lightbulb } from 'lucide-react';

const buildWelcomeMessages = (user) => [
  {
    id: `welcome-${user.id}`,
    sender: 'ai',
    text: `Namaste ${user.name}! I am **VidyaMitra**, ready to help with ${user.className}.\n\nTap a quick chip or ask your own Maths or Science question!`,
    suggestedQuestions: [
      'Explain Fractions simply',
      'Give me 3 practice questions',
      "Explain Ohm's Law simply",
    ],
  },
];

export const StudentAIAssistant = () => {
  const { language, currentUser } = useApp();
  const gradeNum = parseInt(String(currentUser.className || '8').replace(/\D/g, ''), 10) || 8;

  const [messagesByUser, setMessagesByUser] = useState({});
  const messages = messagesByUser[currentUser.id] || buildWelcomeMessages(currentUser);

  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');

  const updateUserMessages = (updater) => {
    setMessagesByUser((prev) => {
      const current = prev[currentUser.id] || buildWelcomeMessages(currentUser);
      return { ...prev, [currentUser.id]: updater(current) };
    });
  };

  const handleSendMessage = (textToSend) => {
    const query = (textToSend ?? inputValue).trim();
    if (!query) return;

    const userMsg = { id: `usr-${Date.now()}`, sender: 'user', text: query };
    updateUserMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);

    setTimeout(() => {
      const aiReply = generateStudentAIResponse(query, { grade: gradeNum, language });
      updateUserMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: aiReply.text,
          suggestedQuestions: aiReply.suggestedQuestions,
        },
      ]);
      setIsThinking(false);
    }, 320);
  };

  const handleVoiceInput = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNotice('Voice typing is not supported in this browser. Please type your question below.');
      setTimeout(() => setVoiceNotice(''), 3500);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
      rec.interimResults = false;
      rec.onstart = () => setIsListening(true);
      rec.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || '';
        setInputValue((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      rec.onerror = () => {
        setIsListening(false);
        setVoiceNotice('Could not capture audio. Please check mic permission or type below.');
        setTimeout(() => setVoiceNotice(''), 3000);
      };
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Quick Starter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[#475569] shrink-0 font-bold flex items-center gap-1">
          <Lightbulb className="w-4 h-4 text-[#C2410C]" /> Quick Ask:
        </span>
        {STUDENT_QUICK_PROMPTS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(p.prompt)}
            className="clay-pill shrink-0 bg-white hover:bg-purple-50 text-[#0F172A] border border-slate-200 px-3.5 py-2 font-semibold"
          >
            {p.label}
          </button>
        ))}
      </div>

      {voiceNotice && (
        <div className="clay-amber px-4 py-2 text-xs font-semibold">{voiceNotice}</div>
      )}

      {/* Chat Log */}
      <div className="clay-card p-4 sm:p-5 space-y-4 min-h-[340px] max-h-[500px] overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.sender === 'ai' && (
              <div className="w-9 h-9 rounded-2xl bg-purple-100 text-[#5B21B6] flex items-center justify-center shrink-0 text-sm font-extrabold">
                🤖
              </div>
            )}

            <div className="max-w-xl space-y-2">
              <div
                className={`p-3.5 sm:p-4 rounded-3xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white rounded-tr-sm font-medium'
                    : 'font-reading bg-[#F4F6F9] border border-slate-200/80 text-[#0F172A] rounded-tl-sm'
                }`}
              >
                {m.text}
              </div>

              {m.sender === 'ai' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakText(m.text, language)}
                    className="clay-pill text-[11px] bg-amber-100 text-[#7C2D12] px-2.5 py-1 font-semibold flex items-center gap-1"
                    title="Listen to explanation"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Listen
                  </button>
                  {m.suggestedQuestions?.map((sq, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSendMessage(sq)}
                      className="text-[11px] bg-white hover:bg-blue-50 text-[#475569] hover:text-[#0F172A] font-semibold px-2.5 py-1 rounded-full border border-slate-200"
                    >
                      {sq}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {m.sender === 'user' && (
              <div className="w-9 h-9 rounded-2xl bg-blue-100 flex items-center justify-center shrink-0 text-lg">
                {currentUser.avatar}
              </div>
            )}
          </div>
        ))}

        {isThinking && (
          <div className="text-xs font-semibold text-[#5B21B6] px-2">
            VidyaMitra is writing a simple explanation...
          </div>
        )}
      </div>

      {/* Input + Microphone Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="clay-card p-2 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={handleVoiceInput}
          className={`clay-pill p-3 shrink-0 ${
            isListening ? 'bg-rose-600 text-white' : 'bg-blue-50 text-[#1D4ED8] hover:bg-blue-100'
          }`}
          title="Speak your question"
          aria-label="Voice input"
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask in English, Hindi, or Kannada..."
          className="flex-1 px-2 py-2.5 text-xs sm:text-sm text-[#0F172A] bg-transparent focus:outline-none min-w-0"
        />

        <Button
          type="submit"
          size="sm"
          disabled={!inputValue.trim()}
          rightIcon={Send}
          className="shrink-0"
        >
          Ask
        </Button>
      </form>
    </div>
  );
};
