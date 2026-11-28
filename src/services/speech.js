// VidyaGram - Inclusive Web Speech API Read-Aloud Helper

const LANG_LOCALE_MAP = {
  en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', ta: 'ta-IN', te: 'te-IN', mr: 'mr-IN',
};

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function cleanTextForSpeech(rawText) {
  if (rawText == null) return '';
  return String(rawText)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[*_`#>~|]/g, ' ')
    .replace(/\$+/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopSpeech() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Speech may be unavailable while the browser is shutting down.
  }
}

export function speakText(rawText, lang = 'en', callbacks = {}) {
  const { onStart, onEnd, onUnsupported } = callbacks;
  const finish = () => {
    try { onEnd?.(); } catch { /* Keep callback errors from escaping browser events. */ }
  };
  if (!isSpeechSupported()) {
    try { onUnsupported?.(); } catch { /* Callback errors are isolated. */ }
    finish();
    return false;
  }

  const text = cleanTextForSpeech(rawText);
  if (!text) {
    finish();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    const locale = LANG_LOCALE_MAP[lang] || 'en-IN';
    utterance.lang = locale;
    utterance.rate = 0.92;
    utterance.pitch = 1;
    let ended = false;
    utterance.onstart = () => {
      try { onStart?.(); } catch { /* Ignore consumer callback errors. */ }
    };
    utterance.onend = () => {
      if (!ended) {
        ended = true;
        finish();
      }
    };
    utterance.onerror = () => {
      if (!ended) {
        ended = true;
        finish();
      }
    };

    const voices = window.speechSynthesis.getVoices?.() || [];
    const voice = voices.find((candidate) => candidate.lang?.toLowerCase() === locale.toLowerCase())
      || voices.find((candidate) => candidate.lang?.toLowerCase().startsWith(`${lang.toLowerCase()}-`));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
    try { onStart?.(); } catch { /* Ignore consumer callback errors. */ }
    return true;
  } catch {
    finish();
    try { onUnsupported?.(); } catch { /* Callback errors are isolated. */ }
    return false;
  }
}
