// VidyaGram - VidyaMitra AI Tutor (Subject Chips -> Sticky Ask AI Bar -> Single Quick Ask -> Chat)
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
    isWelcome: true,
    provider: 'ncert-tutor',
    text: `Namaste ${user.name}! I am **VidyaMitra**, ready to help with ${user.className}.\n\nPick a subject above or ask your doubt in English, Hindi, or Kannada.`,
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
  const quickAskItems =
    selectedSubject === 'General'
      ? STUDENT_QUICK_PROMPTS
      : subjectChips.map((chip) => ({
          label: chip,
          prompt: `${chip} (${selectedSubject}, ${currentUser.className})`,
        }));

  return (
    <div className="pb-24 md:pb-8">
      {/* 1. Subject Selector Chips (scrolls away naturally) */}
      <div className="space-y-2.5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#0F172A] dark:text-slate-100 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#5B21B6] dark:text-purple-400" />
            <span>Subject · {currentUser.className}</span>
          </span>
          <span className="font-mono-data text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 dark:bg-purple-500/20 dark:text-purple-200">
            {simulateOffline ? 'Offline Mode' : 'AI Ready'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SUBJECT_CONTEXTS.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSelectedSubject(subj)}
              className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                selectedSubject === subj
                  ? 'bg-[#5B21B6] text-white border-[#5B21B6]'
                  : 'bg-white dark:bg-[#111827] text-[#475569] dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Sticky Ask AI Bar — placed DIRECTLY underneath the Subject Selector, locks below h-16 header */}
      <div className="sticky top-16 z-30 -mx-3 px-3 sm:mx-0 sm:px-0 py-2.5 bg-[#F8FAFC]/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="bg-white dark:bg-[#111827] border border-slate-300 dark:border-white/15 rounded-2xl p-1.5 flex items-center gap-2 focus-within:border-[#1D4ED8] dark:focus-within:border-blue-400 transition-colors"
        >
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isListening
                ? 'bg-rose-600 text-white'
                : 'bg-blue-50 dark:bg-blue-500/15 text-[#1D4ED8] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-500/25'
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
            className="flex-1 px-2 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-slate-50 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-transparent focus:outline-none min-w-0"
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

      {/* 3. Single Quick Ask Chip Block (no duplicates inside welcome bubble) */}
      <div className="pt-4 space-y-2 text-xs">
        <span className="text-[#475569] dark:text-slate-400 font-semibold flex items-center gap-1.5">
          <Lightbulb className="w-4 h-4 text-[#C2410C] dark:text-amber-400 shrink-0" />
          <span>Quick Ask</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {quickAskItems.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(p.prompt)}
              className="min-h-[36px] px-3 py-1.5 rounded-full bg-white dark:bg-[#111827] hover:bg-purple-50 dark:hover:bg-purple-500/15 text-[#0F172A] dark:text-slate-200 border border-slate-200 dark:border-white/10 font-medium text-left transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {statusNotice && (
        <div className="mt-4 clay-amber px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {voiceNotice && (
        <div className="mt-4 clay-amber px-4 py-2.5 text-xs font-semibold">{voiceNotice}</div>
      )}

      {/* 4. Natural-Scrolling Chat Log (so sticky Ask AI bar locks smoothly on scroll) */}
      <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/10 space-y-5">
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.sender === 'ai' && (
              <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-500/20 text-[#5B21B6] dark:text-purple-200 flex items-center justify-center shrink-0 text-sm">
                🤖
              </div>
            )}

            <div className="max-w-[85%] sm:max-w-xl space-y-2 min-w-0">
              <div
                className={`px-4 py-3 rounded-2xl text-sm leading-relaxed break-words ${
                  m.sender === 'user'
                    ? 'bg-[#1D4ED8] text-white rounded-tr-sm font-medium'
                    : 'font-reading bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/10 text-[#0F172A] dark:text-slate-100 rounded-tl-sm'
                }`}
              >
                <FormattedMessage text={m.text} />
              </div>

              {m.sender === 'ai' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleSpeech(m)}
                    className={`rounded-full text-[11px] px-2.5 py-1 font-semibold flex items-center gap-1 border transition-colors ${
                      speakingMsgId === m.id
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-500/25'
                    }`}
                    title="Listen to explanation"
                  >
                    {speakingMsgId === m.id ? (
                      <Square className="w-3 h-3 fill-current" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{speakingMsgId === m.id ? 'Stop' : 'Listen'}</span>
                  </button>

                  {m.provider && (
                    <span className="font-mono-data text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300">
                      {m.provider === 'gemini'
                        ? 'Gemini 2.5 Flash'
                        : m.provider === 'groq'
                          ? 'Groq AI'
                          : 'Local NCERT'}
                    </span>
                  )}

                  {/* Follow-up suggestions ONLY on actual AI replies (never duplicated on welcome bubble) */}
                  {!m.isWelcome &&
                    m.suggestedQuestions?.slice(0, 3).map((sq, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSendMessage(sq)}
                        className="text-[11px] bg-white dark:bg-[#111827] hover:bg-blue-50 dark:hover:bg-slate-800 text-[#475569] dark:text-slate-300 font-medium px-2.5 py-1 rounded-full border border-slate-200 dark:border-white/10 text-left"
                      >
                        {sq}
                      </button>
                    ))}
                </div>
              )}
            </div>

            {m.sender === 'user' && (
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center shrink-0 text-base">
                {currentUser.avatar}
              </div>
            )}
          </div>
        ))}

        {isThinking && (
          <div className="text-xs font-semibold text-[#5B21B6] dark:text-purple-300 px-2">
            VidyaMitra is writing a simple step-by-step explanation...
          </div>
        )}
      </div>
    </div>
  );
};
