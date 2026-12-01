// VidyaGram - VidyaMitra (Student AI Tutor with Live Gemini/Groq API + Offline NCERT Fallback)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  STUDENT_QUICK_PROMPTS,
  SUBJECT_QUICK_CHIPS,
  requestAITutorReply,
} from '../../../services/aiService';
import { speakText, stopSpeech } from '../../../services/speech';
import { Button } from '../../ui/Button';
import { Send, Mic, MicOff, Volume2, Square, Lightbulb, Sparkles, WifiOff } from 'lucide-react';

const SUBJECT_CONTEXTS = [
  'General',
  'Mathematics',
  'Science',
  'Social Science',
  'English',
  'Hindi / Kannada',
];

const buildWelcomeMessages = (user) => [
  {
    id: `welcome-${user.id}`,
    sender: 'ai',
    provider: 'ncert-tutor',
    text: `Namaste ${user.name}! I am **VidyaMitra**, ready to help with ${user.className}.\n\nPick a subject chip below or ask your own doubt in English, Hindi, or Kannada!`,
    suggestedQuestions: [
      'Explain Fractions simply',
      'Give me 3 practice questions',
      "Explain Ohm's Law simply",
    ],
  },
];

function renderInlineFormatting(line) {
  const parts = String(line).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="font-mono-data px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700/80 text-[0.9em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessage({ text }) {
  const lines = String(text || '').split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-current opacity-70 shrink-0" />
              <span>{renderInlineFormatting(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineFormatting(line)}</p>;
      })}
    </div>
  );
}

export const StudentAIAssistant = () => {
  const { language, currentUser, simulateOffline } = useApp();
  const gradeNum = parseInt(String(currentUser.className || '8').replace(/\D/g, ''), 10) || 8;

  const [selectedSubject, setSelectedSubject] = useState('General');
  const [messagesByUser, setMessagesByUser] = useState({});
  const messages = messagesByUser[currentUser.id] || buildWelcomeMessages(currentUser);

  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [voiceNotice, setVoiceNotice] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  const updateUserMessages = (updater) => {
    setMessagesByUser((prev) => {
      const current = prev[currentUser.id] || buildWelcomeMessages(currentUser);
      return { ...prev, [currentUser.id]: updater(current) };
    });
  };

  const handleSendMessage = async (textToSend) => {
    const query = (textToSend ?? inputValue).trim();
    if (!query || isThinking) return;

    const historySnapshot = messages.slice(-8).map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      text: m.text,
    }));

    const userMsg = { id: `usr-${Date.now()}`, sender: 'user', text: query };
    updateUserMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);
    setStatusNotice('');

    const aiReply = await requestAITutorReply({
      message: query,
      history: historySnapshot,
      grade: gradeNum,
      subject: selectedSubject,
      language,
      simulateOffline,
    });

    if (aiReply.notice) {
      setStatusNotice(aiReply.notice);
    }

    updateUserMessages((prev) => [
      ...prev,
      {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: aiReply.text,
        source: aiReply.source,
        provider: aiReply.provider || (aiReply.source === 'offline' ? 'offline-local' : 'fallback'),
        suggestedQuestions:
          aiReply.suggestedQuestions || SUBJECT_QUICK_CHIPS[selectedSubject] || SUBJECT_QUICK_CHIPS.General,
      },
    ]);
    setIsThinking(false);
  };

  const handleToggleSpeech = (msg) => {
    if (speakingMsgId === msg.id) {
      stopSpeech();
      setSpeakingMsgId(null);
      return;
    }
    speakText(msg.text, language, {
      onStart: () => setSpeakingMsgId(msg.id),
      onEnd: () => setSpeakingMsgId(null),
      onUnsupported: () => {
        setVoiceNotice('Read-aloud is not supported in this browser.');
        setTimeout(() => setVoiceNotice(''), 3000);
      },
    });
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

  const subjectChips = SUBJECT_QUICK_CHIPS[selectedSubject] || SUBJECT_QUICK_CHIPS.General;

  return (
    <div className="space-y-4">
      {/* Subject Context Selector (wraps cleanly, zero horizontal scroll) */}
      <div className="clay-card p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#5B21B6]" />
            <span>Subject Context · {currentUser.className}</span>
          </span>
          <span className="font-mono-data text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-[#4C1D95]">
            {simulateOffline ? 'Offline Mode' : 'Gemini / Groq / Local'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SUBJECT_CONTEXTS.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSelectedSubject(subj)}
              className={`clay-pill px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedSubject === subj
                  ? 'bg-[#5B21B6] text-white'
                  : 'bg-[#F4F6F9] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Starter & Subject Doubt Chips */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#475569] font-bold flex items-center gap-1">
          <Lightbulb className="w-4 h-4 text-[#C2410C]" /> Quick Ask:
        </span>
        {(selectedSubject === 'General' ? STUDENT_QUICK_PROMPTS : subjectChips.map((chip) => ({ label: chip, prompt: `${chip} (${selectedSubject}, ${currentUser.className})` }))).map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(p.prompt)}
            className="clay-pill bg-white hover:bg-purple-50 text-[#0F172A] border border-slate-200 px-3 py-1.5 font-semibold text-left"
          >
            {p.label}
          </button>
        ))}
      </div>

      {statusNotice && (
        <div className="clay-amber px-4 py-2 text-xs font-semibold flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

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

            <div className="max-w-xl space-y-2 min-w-0">
              <div
                className={`p-3.5 sm:p-4 rounded-3xl text-xs sm:text-sm leading-relaxed break-words ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white rounded-tr-sm font-medium'
                    : 'font-reading bg-[#F4F6F9] border border-slate-200/80 text-[#0F172A] rounded-tl-sm'
                }`}
              >
                <FormattedMessage text={m.text} />
              </div>

              {m.sender === 'ai' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleSpeech(m)}
                    className={`clay-pill text-[11px] px-2.5 py-1 font-semibold flex items-center gap-1 ${
                      speakingMsgId === m.id
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-amber-100 text-[#7C2D12]'
                    }`}
                    title="Listen to explanation"
                  >
                    {speakingMsgId === m.id ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{speakingMsgId === m.id ? 'Stop' : 'Listen'}</span>
                  </button>
                  {m.provider && (
                    <span className="font-mono-data text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-[#475569]">
                      {m.provider === 'gemini' ? 'Gemini 2.5 Flash' : m.provider === 'groq' ? 'Groq AI' : 'Local NCERT'}
                    </span>
                  )}
                  {m.suggestedQuestions?.slice(0, 3).map((sq, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSendMessage(sq)}
                      className="text-[11px] bg-white hover:bg-blue-50 text-[#475569] hover:text-[#0F172A] font-semibold px-2.5 py-1 rounded-full border border-slate-200 text-left"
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
            VidyaMitra is writing a simple step-by-step explanation...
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
          placeholder={`Ask ${selectedSubject === 'General' ? '' : `${selectedSubject} `}doubt in English, Hindi, or Kannada...`}
          className="flex-1 px-2 py-2.5 text-xs sm:text-sm text-[#0F172A] bg-transparent focus:outline-none min-w-0"
        />

        <Button
          type="submit"
          size="sm"
          disabled={!inputValue.trim() || isThinking}
          rightIcon={Send}
          className="shrink-0"
        >
          Ask
        </Button>
      </form>
    </div>
  );
};
