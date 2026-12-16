// Transcription du mode Oral (repli quand le navigateur n'a pas de SpeechRecognition).
// Deux fournisseurs possibles, par ordre de préférence :
//   1. OpenRouter (modèle multimodal avec contexte vocabulaire nautique) : bien plus
//      fiable sur les mots anglais prononcés avec un accent français que le STT générique.
//   2. Mistral Voxtral (transcription classique), si pas de clé OpenRouter.
//
// Variables d'environnement :
//   OPENROUTER_API_KEY     clé OpenRouter (prioritaire)
//   OPENROUTER_STT_MODEL   modèle multimodal (défaut : google/gemini-3.1-flash-lite)
//   OPENROUTER_BASE_URL    surcharge de l'URL OpenRouter (tests)
//   MISTRAL_API_KEY        clé Mistral (repli)
//   MISTRAL_STT_MODEL      modèle de transcription (défaut : voxtral-mini-latest)
//   MISTRAL_API_BASE       surcharge de l'URL Mistral (tests)
const orCfg = {
  apiKey: process.env.OPENROUTER_API_KEY || '',
  model: process.env.OPENROUTER_STT_MODEL || 'google/gemini-3.1-flash-lite',
  base: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
};
const mistralCfg = {
  apiKey: process.env.MISTRAL_API_KEY || '',
  model: process.env.MISTRAL_STT_MODEL || 'voxtral-mini-latest',
  base: process.env.MISTRAL_API_BASE || 'https://api.mistral.ai/v1',
};
const timeoutMs = 30000;

// Vocabulaire de contexte : aide le modèle à reconnaître les termes nautiques sans
// lui donner le mot cible (sinon il "entend" la cible même sur un enregistrement vide).
const STT_PROMPT = [
  'Transcribe the English word or short phrase spoken in this audio.',
  'The speaker is a French learner practising sailing vocabulary',
  '(examples: starboard, port, bow, stern, tack, gybe, leeward, windward, sheet, halyard, reef, mast, boom, knot, buoy, helm, luff, leech).',
  'If there is no intelligible speech, return {"heard": ""}.',
  'Reply with ONLY a JSON object: {"heard": "the words you hear"}',
].join(' ');

function status() {
  if (orCfg.apiKey) return { available: true, provider: 'openrouter', model: orCfg.model };
  if (mistralCfg.apiKey) return { available: true, provider: 'mistral', model: mistralCfg.model };
  return { available: false, provider: null, model: null };
}

function extractHeard(content) {
  if (!content) return '';
  const cleaned = String(content).replace(/```(?:json)?/gi, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      const obj = JSON.parse(cleaned.slice(start, end + 1));
      if (typeof obj.heard === 'string') return obj.heard.trim().slice(0, 300);
    } catch { /* pas du JSON : on prend le texte brut */ }
  }
  return cleaned.trim().slice(0, 300);
}

async function transcribeOpenrouter(audioBase64) {
  const res = await fetch(`${orCfg.base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${orCfg.apiKey}` },
    body: JSON.stringify({
      model: orCfg.model,
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: STT_PROMPT },
          { type: 'input_audio', input_audio: { data: audioBase64, format: 'wav' } },
        ],
      }],
      temperature: 0,
      max_tokens: 300,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  if (!res.ok) {
    throw Object.assign(new Error(`upstream-stt-${res.status}`), { detail: text.slice(0, 500) });
  }
  let data = {};
  try { data = JSON.parse(text); } catch { /* réponse invalide */ }
  const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  return { text: extractHeard(content), provider: 'openrouter', model: orCfg.model };
}

async function transcribeMistral(audioBase64) {
  const audio = Buffer.from(audioBase64, 'base64');
  const form = new FormData();
  form.append('file', new Blob([audio], { type: 'audio/wav' }), 'audio.wav');
  form.append('model', mistralCfg.model);
  form.append('language', 'en');
  const res = await fetch(`${mistralCfg.base}/audio/transcriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${mistralCfg.apiKey}` },
    body: form,
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  if (!res.ok) {
    throw Object.assign(new Error(`upstream-stt-${res.status}`), { detail: text.slice(0, 500) });
  }
  let data = {};
  try { data = JSON.parse(text); } catch { /* réponse invalide */ }
  return { text: typeof data.text === 'string' ? data.text.trim().slice(0, 300) : '', provider: 'mistral', model: mistralCfg.model };
}

async function transcribe({ audioBase64 }) {
  try {
    if (orCfg.apiKey) return await transcribeOpenrouter(audioBase64);
    if (mistralCfg.apiKey) return await transcribeMistral(audioBase64);
  } catch (err) {
    if (err && err.status) throw err;
    throw Object.assign(new Error('upstream-stt-timeout'), { detail: String(err && err.message || err).slice(0, 300) });
  }
  throw Object.assign(new Error('stt-disabled'), { status: 503 });
}

module.exports = { status, transcribe };
