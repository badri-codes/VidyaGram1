const OFFLINE_NOTICE = 'Live AI keys not configured or unreachable; using local NCERT tutor.';

function parseBody(body) {
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body && typeof body === 'object' ? body : {};
}

function extractGeminiText(data) {
  return data?.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim() || null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { message, history = [], grade = 8, subject = 'General', language = 'en' } = parseBody(req.body);
  if (typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'A non-empty message is required.' });
    return;
  }

  const safeHistory = (Array.isArray(history) ? history : []).slice(-8).map(turn => ({
    role: turn?.role === 'assistant' || turn?.role === 'model' ? 'model' : 'user',
    text: typeof turn?.text === 'string' ? turn.text : typeof turn?.content === 'string' ? turn.content : ''
  })).filter(turn => turn.text.trim());
  const languageNames = { en: 'English', hi: 'Hindi', kn: 'Kannada' };
  const languageName = languageNames[language] || language;
  const systemPrompt = `You are VidyaMitra, a friendly, patient step-by-step rural NCERT tutor for Class ${grade}, Subject ${subject}. Respond in language (${language}: en=English, hi=Hindi, kn=Kannada), using ${languageName}. Explain one step at a time, encourage the learner, and use simple everyday village and school analogies such as sharing roti, a farm, a well, or a classroom. Keep the answer appropriate for the learner's class.`;

  if (process.env.GEMINI_API_KEY) {
    try {
      const contents = [
        { role: 'user', parts: [{ text: systemPrompt }] },
        ...safeHistory.map(turn => ({ role: turn.role, parts: [{ text: turn.text }] })),
        { role: 'user', parts: [{ text: message.trim() }] }
      ];
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents })
      });
      if (response.ok) {
        const reply = extractGeminiText(await response.json());
        if (reply) {
          res.status(200).json({ reply, fallback: false, provider: 'gemini' });
          return;
        }
      }
    } catch { /* Try Groq below. */ }
  }

  if (process.env.GROQ_API_KEY) {
    try {
      const messages = [
        { role: 'system', content: systemPrompt },
        ...safeHistory.map(turn => ({ role: turn.role === 'model' ? 'assistant' : 'user', content: turn.text })),
        { role: 'user', content: message.trim() }
      ];
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        body: JSON.stringify({ model: 'openai/gpt-oss-20b', messages })
      });
      if (response.ok) {
        const data = await response.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        if (reply) {
          res.status(200).json({ reply, fallback: false, provider: 'groq' });
          return;
        }
      }
    } catch { /* Return the offline response below. */ }
  }

  res.status(200).json({ reply: null, fallback: true, provider: 'offline-local', notice: OFFLINE_NOTICE });
}
