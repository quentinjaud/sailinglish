// Coach de prononciation par IA (côté serveur : les clés API ne vont jamais au navigateur).
//
// - assess : un modèle audio (OpenRouter, ex. Gemini) écoute l'enregistrement et juge la prononciation.
// - tips   : fiche de prononciation d'un terme (API, syllabes, pièges pour francophone),
//            générée en texte par Ollama Cloud (ou OpenRouter à défaut) puis mise en cache sur disque.
//
// Variables d'environnement :
//   OPENROUTER_API_KEY     clé OpenRouter (nécessaire pour l'analyse audio)
//   OPENROUTER_AUDIO_MODEL modèle acceptant l'audio (défaut : google/gemini-2.5-flash)
//   OPENROUTER_TEXT_MODEL  modèle texte de secours pour les fiches (défaut : même que l'audio)
//   OLLAMA_API_KEY         clé Ollama Cloud (fiches de prononciation)
//   OLLAMA_MODEL           modèle Ollama Cloud (défaut : gemma4:31b)
//   OPENROUTER_BASE_URL / OLLAMA_BASE_URL : surcharges (tests)
const fs = require('fs');
const path = require('path');

const cfg = {
  openrouterKey: process.env.OPENROUTER_API_KEY || '',
  openrouterBase: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
  audioModel: process.env.OPENROUTER_AUDIO_MODEL || 'google/gemini-2.5-flash',
  textModelOR: process.env.OPENROUTER_TEXT_MODEL || process.env.OPENROUTER_AUDIO_MODEL || 'google/gemini-2.5-flash',
  ollamaKey: process.env.OLLAMA_API_KEY || '',
  ollamaBase: process.env.OLLAMA_BASE_URL || 'https://ollama.com',
  ollamaModel: process.env.OLLAMA_MODEL || 'gemma4:31b',
  timeoutMs: 45000,
};

const ACCENTS = { 'en-GB': 'British English (RP)', 'en-US': 'General American English' };

function status() {
  return {
    assess: !!cfg.openrouterKey,
    tips: !!(cfg.ollamaKey || cfg.openrouterKey),
  };
}

// Extrait le premier objet JSON d'une réponse de modèle (avec ou sans bloc ```json)
function parseJsonReply(text) {
  if (!text) throw new Error('empty-reply');
  const cleaned = String(text).replace(/```(?:json)?/gi, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('no-json');
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function postJson(url, headers, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(cfg.timeoutMs),
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`upstream-${res.status}`);
    err.detail = text.slice(0, 500);
    throw err;
  }
  return JSON.parse(text);
}

async function openrouterChat(model, messages) {
  const data = await postJson(`${cfg.openrouterBase}/chat/completions`, {
    Authorization: `Bearer ${cfg.openrouterKey}`,
    'X-Title': 'Sailinglish',
  }, { model, messages, temperature: 0.2 });
  return data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
}

async function ollamaChat(messages) {
  const data = await postJson(`${cfg.ollamaBase}/api/chat`, {
    Authorization: `Bearer ${cfg.ollamaKey}`,
  }, { model: cfg.ollamaModel, messages, stream: false, options: { temperature: 0.2 } });
  return data.message && data.message.content;
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const str = (v, max = 400) => (typeof v === 'string' ? v.slice(0, max) : '');

// ---------- Analyse audio ----------
function assessPrompt(target, fr, accent) {
  return [
    `You are a demanding but kind English pronunciation coach for a native French speaker who is learning sailing vocabulary.`,
    `Reference accent: ${ACCENTS[accent] || ACCENTS['en-GB']}.`,
    `Target expression: "${target}"${fr ? ` (French meaning: "${fr}")` : ''}.`,
    `Listen to the recording. First transcribe exactly what you hear, then judge how close the learner's pronunciation is to the target: individual sounds (vowels, "th", "h", final consonants, diphthongs), word stress and rhythm.`,
    `Typical French-speaker errors to listen for: dropped or added "h", "th" pronounced as s/z/f, short/long vowel confusion (ship/sheep), missing diphthongs, French "r", stress on the last syllable, unreleased final consonants.`,
    `Only report problems you actually hear. If the recording is silent, cut off or unintelligible, use verdict "unclear".`,
    `Reply with ONLY a JSON object, no other text:`,
    `{"heard": "verbatim transcription", "score": 0-100, "verdict": "good" | "ok" | "needs_work" | "unclear", "summary_fr": "1-2 sentences in French", "issues": [{"part": "word or sound of the target", "problem_fr": "what was wrong, in French", "tip_fr": "concrete articulation tip in French, comparing with French sounds when useful"}], "ipa": "IPA of the target in the reference accent"}`,
    `At most 3 issues, most important first. Score guide: 90+ native-like, 70-89 clearly understandable with small accent, 40-69 understandable with effort or one wrong sound, below 40 not understandable as the target.`,
  ].join('\n');
}

function normalizeAssessment(raw) {
  const verdicts = ['good', 'ok', 'needs_work', 'unclear'];
  return {
    heard: str(raw.heard, 300),
    score: clamp(Math.round(Number(raw.score) || 0), 0, 100),
    verdict: verdicts.includes(raw.verdict) ? raw.verdict : 'unclear',
    summary_fr: str(raw.summary_fr, 600),
    issues: (Array.isArray(raw.issues) ? raw.issues : []).slice(0, 3).map(i => ({
      part: str(i && i.part, 80),
      problem_fr: str(i && i.problem_fr),
      tip_fr: str(i && i.tip_fr),
    })),
    ipa: str(raw.ipa, 200),
  };
}

async function assess({ target, fr, accent, audioBase64 }) {
  if (!cfg.openrouterKey) throw Object.assign(new Error('assess-disabled'), { status: 503 });
  const content = await openrouterChat(cfg.audioModel, [{
    role: 'user',
    content: [
      { type: 'text', text: assessPrompt(target, fr, accent) },
      { type: 'input_audio', input_audio: { data: audioBase64, format: 'wav' } },
    ],
  }]);
  return { ...normalizeAssessment(parseJsonReply(content)), model: cfg.audioModel };
}

// ---------- Fiches de prononciation (texte, en cache) ----------
function tipsPrompt(target, accent) {
  return [
    `You are an English pronunciation coach for native French speakers (sailing vocabulary).`,
    `Reference accent: ${ACCENTS[accent] || ACCENTS['en-GB']}.`,
    `Expression: "${target}". If it contains alternatives separated by "/", cover each one.`,
    `Reply with ONLY a JSON object, no other text:`,
    `{"ipa": "IPA transcription", "stress": "syllables with the stressed one in CAPITALS, e.g. STAR-bəd", "respelling_fr": "approximate respelling a French reader can read aloud", "pitfalls_fr": ["up to 3 short tips in French about the traps for a French speaker"]}`,
  ].join('\n');
}

function normalizeTips(raw) {
  return {
    ipa: str(raw.ipa, 200),
    stress: str(raw.stress, 200),
    respelling_fr: str(raw.respelling_fr, 200),
    pitfalls_fr: (Array.isArray(raw.pitfalls_fr) ? raw.pitfalls_fr : []).slice(0, 3).map(t => str(t, 300)).filter(Boolean),
  };
}

function createTipsCache(dataDir) {
  const file = path.join(dataDir, 'pronunciation-tips.json');
  let cache = {};
  try { cache = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* pas encore de cache */ }
  return {
    get: key => cache[key],
    set(key, value) {
      cache[key] = value;
      const tmp = `${file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(cache, null, 2));
      fs.renameSync(tmp, file);
    },
  };
}

async function tips({ target, accent }, cache) {
  const key = `${accent}|${target.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit) return { ...hit, cached: true };
  const messages = [{ role: 'user', content: tipsPrompt(target, accent) }];
  let content;
  let model;
  if (cfg.ollamaKey) {
    content = await ollamaChat(messages);
    model = `ollama:${cfg.ollamaModel}`;
  } else if (cfg.openrouterKey) {
    content = await openrouterChat(cfg.textModelOR, messages);
    model = cfg.textModelOR;
  } else {
    throw Object.assign(new Error('tips-disabled'), { status: 503 });
  }
  const result = { ...normalizeTips(parseJsonReply(content)), model };
  cache.set(key, result);
  return result;
}

module.exports = { status, assess, tips, createTipsCache, parseJsonReply };
