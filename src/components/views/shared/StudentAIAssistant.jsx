// VidyaGram - VidyaMitra AI Tutor (Class-Aware Quick Ask, Localized, Theme-Safe)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  getStudentQuickPrompts,
  SUBJECT_QUICK_CHIPS,
  requestAITutorReply,
} from '../../../services/aiService';
import { speakText, stopSpeech } from '../../../services/speech';
import { Button } from '../../ui/Button';
import { Send, Mic, MicOff, Volume2, Square, Lightbulb, BookOpen, WifiOff, Bot } from 'lucide-react';

const SUBJECT_CONTEXTS = [
  { id: 'General', labelKey: 'ai_subj_general' },
  { id: 'Mathematics', labelKey: 'ai_subj_math' },
  { id: 'Science', labelKey: 'ai_subj_science' },
  { id: 'Social Science', labelKey: 'ai_subj_social' },
  { id: 'English', labelKey: 'ai_subj_english' },
  { id: 'Hindi / Kannada', labelKey: 'ai_subj_lang' },
];

const buildWelcomeMessages = (user, t) => [
  {
    id: `welcome-${user.id}`,
    sender: 'ai',
    isWelcome: true,
    text: `${t('ai_welcome_prefix')} ${user.name}. ${t('ai_welcome_body')} (${user.className})`,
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
          className="font-mono-data px-1.5 py-0.5 rounded-md bg-[var(--vg-surface-elevated)] text-[0.9em]"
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
              <span className="break-words min-w-0">{renderInlineFormatting(trimmed.slice(2))}</span>
            </div>
          );
        }
        return (
          <p key={idx} className="break-words">
            {renderInlineFormatting(line)}
          </p>
        );
      })}
    </div>
  );
}

export const StudentAIAssistant = () => {
  const { language, currentUser, simulateOffline, t } = useApp();
  const gradeNum = parseInt(String(currentUser.className || '8').replace(/\D/g, ''), 10) || 8;

  const [selectedSubject, setSelectedSubject] = useState('General');
  const [messagesByUser, setMessagesByUser] = useState({});
  const messages = messagesByUser[currentUser.id] || buildWelcomeMessages(currentUser, t);

  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [voiceNotice, setVoiceNotice] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  const updateUserMessages = (updater) => {
    setMessagesByUser((prev) => {
      const current = prev[currentUser.id] || buildWelcomeMessages(currentUser, t);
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

    if (aiReply.noticeKey) {
      setStatusNotice(t(aiReply.noticeKey, aiReply.notice));
    } else if (aiReply.notice) {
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
        setVoiceNotice(t('ai_read_aloud_unsupported'));
        setTimeout(() => setVoiceNotice(''), 3000);
      },
    });
  };

  const handleVoiceInput = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNotice(t('ai_voice_unsupported'));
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
        setVoiceNotice(t('ai_voice_error'));
        setTimeout(() => setVoiceNotice(''), 3000);
      };
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const classAwarePrompts = getStudentQuickPrompts(gradeNum, language);
  const subjectChips = SUBJECT_QUICK_CHIPS[selectedSubject] || SUBJECT_QUICK_CHIPS.General;
  const quickAskItems =
    selectedSubject === 'General'
      ? classAwarePrompts
      : subjectChips.map((chip) => ({
          label: chip,
          prompt: `${chip} (${selectedSubject}, ${currentUser.className})`,
        }));

  return (
    <div className="pb-24 md:pb-8 min-w-0">
      {/* 1. Subject Selector Chips */}
      <div className="space-y-2.5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[var(--vg-ink-primary)] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[var(--vg-accent-ink)] shrink-0" />
            <span>
              {t('ai_subject_label')} · {currentUser.className}
            </span>
          </span>
          {simulateOffline && (
            <span className="font-mono-data text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
              {t('offline')}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SUBJECT_CONTEXTS.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => setSelectedSubject(subj.id)}
              className={`min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                selectedSubject === subj.id
                  ? 'vg-bg-accent border-[var(--vg-accent)]'
                  : 'bg-[var(--vg-surface)] text-[var(--vg-ink-secondary)] border-[var(--vg-border-hairline)] hover:text-[var(--vg-ink-primary)]'
              }`}
            >
              {t(subj.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Sticky Ask AI Bar */}
      <div className="sticky top-0 z-30 -mx-3 px-3 sm:mx-0 sm:px-0 py-2.5 bg-[var(--vg-canvas)] border-b border-[var(--vg-border-hairline)]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="bg-[var(--vg-surface)] border border-[var(--vg-border-hairline)] rounded-2xl p-1.5 flex items-center gap-2 focus-within:border-[var(--vg-accent)] transition-colors"
        >
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isListening
                ? 'bg-rose-600 text-white'
                : 'bg-[var(--vg-accent-soft)] text-[var(--vg-accent-ink)] hover:opacity-90'
            }`}
            title={t('ai_voice_tooltip')}
            aria-label={t('ai_voice_tooltip')}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t('ai_input_placeholder')}
            className="flex-1 px-2 py-2 text-xs sm:text-sm text-[var(--vg-ink-primary)] placeholder:text-[var(--vg-ink-secondary)] bg-transparent focus:outline-none min-w-0"
          />

          <Button
            type="submit"
            size="sm"
            disabled={!inputValue.trim() || isThinking}
            rightIcon={Send}
            className="shrink-0 min-h-[44px]"
          >
            {t('ai_ask_btn')}
          </Button>
        </form>
      </div>

      {/* 3. Class-Aware Quick Ask Chip Block */}
      <div className="pt-4 space-y-2 text-xs">
        <span className="text-[var(--vg-ink-secondary)] font-semibold flex items-center gap-1.5">
          <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{t('ai_quick_ask')}</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {quickAskItems.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(p.prompt)}
              className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-full bg-[var(--vg-surface)] hover:bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-primary)] border border-[var(--vg-border-hairline)] font-medium text-left transition-colors break-words max-w-full"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {(simulateOffline || statusNotice) && (
        <div className="mt-4 clay-amber px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span className="break-words">{statusNotice || t('ai_offline_backup')}</span>
        </div>
      )}

      {voiceNotice && (
        <div className="mt-4 clay-amber px-4 py-2.5 text-xs font-semibold break-words">
          {voiceNotice}
        </div>
      )}

      {/* 4. Natural-Scrolling Chat Log */}
      <div className="mt-5 pt-4 border-t border-[var(--vg-border-hairline)] space-y-5">
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.sender === 'ai' && (
              <div className="w-8 h-8 rounded-full bg-[var(--vg-accent-soft)] text-[var(--vg-accent-ink)] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div className="max-w-[85%] sm:max-w-xl space-y-2 min-w-0">
              <div
                className={`px-4 py-3 rounded-2xl text-sm leading-relaxed break-words ${
                  m.sender === 'user'
                    ? 'vg-bg-accent rounded-tr-sm font-medium'
                    : 'font-reading bg-[var(--vg-surface)] border border-[var(--vg-border-hairline)] text-[var(--vg-ink-primary)] rounded-tl-sm'
                }`}
              >
                <FormattedMessage text={m.text} />
              </div>

              {m.sender === 'ai' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleSpeech(m)}
                    className={`rounded-full text-[11px] min-h-[36px] px-3 py-1 font-semibold flex items-center gap-1 border transition-colors ${
                      speakingMsgId === m.id
                        ? 'vg-bg-accent border-[var(--vg-accent)]'
                        : 'bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-500/25'
                    }`}
                    title={t('listen_audio')}
                  >
                    {speakingMsgId === m.id ? (
                      <Square className="w-3 h-3 fill-current" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{speakingMsgId === m.id ? t('stop_short') : t('listen_short')}</span>
                  </button>

                  {!m.isWelcome &&
                    m.suggestedQuestions?.slice(0, 3).map((sq, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSendMessage(sq)}
                        className="text-[11px] min-h-[36px] bg-[var(--vg-surface)] hover:bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-secondary)] font-medium px-2.5 py-1 rounded-full border border-[var(--vg-border-hairline)] text-left"
                      >
                        {sq}
                      </button>
                    ))}
                </div>
              )}
            </div>

            {m.sender === 'user' && (
              <div className="w-8 h-8 rounded-full bg-[var(--vg-accent-soft)] flex items-center justify-center shrink-0 text-base">
                {currentUser.avatar}
              </div>
            )}
          </div>
        ))}

        {isThinking && (
          <div className="text-xs font-semibold text-[var(--vg-accent-ink)] px-2">
            {t('ai_thinking')}
          </div>
        )}
      </div>
    </div>
  );
};
