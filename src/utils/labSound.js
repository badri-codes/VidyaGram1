let audioContext;

function getAudioContext() {
  try {
    if (typeof window === 'undefined') return null;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return null;
    if (!audioContext || audioContext.state === 'closed') audioContext = new AudioContextConstructor();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  } catch {
    return null;
  }
}

function tone({ muted, lowDataMode }, { start = 0, end = 0, duration = 0.09, type = 'sine', volume = 0.035, delay = 0 }) {
  try {
    if (muted || lowDataMode) return;
    const context = getAudioContext();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const at = context.currentTime + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(1, start), at);
    if (end > 0) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, end), at + duration);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.012, duration / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + duration + 0.01);
    oscillator.onended = () => {
      try { oscillator.disconnect(); gain.disconnect(); } catch { /* Already disconnected. */ }
    };
  } catch {
    // Audio is an optional enhancement and must never interrupt the lab.
  }
}

export function playClick(options = {}) {
  tone(options, { start: 780, end: 510, duration: 0.045, type: 'triangle', volume: 0.025 });
}

export function playSwitch(isOn, options = {}) {
  tone(options, { start: isOn ? 420 : 680, end: isOn ? 760 : 330, duration: 0.11, type: 'sine', volume: 0.03 });
}

export function playDrop(options = {}) {
  tone(options, { start: 920, end: 390, duration: 0.16, type: 'sine', volume: 0.028 });
}

export function playChime(options = {}) {
  tone(options, { start: 660, end: 660, duration: 0.18, type: 'sine', volume: 0.025 });
  tone(options, { start: 880, end: 880, duration: 0.24, type: 'sine', volume: 0.025, delay: 0.14 });
}
