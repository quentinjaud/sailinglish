// Transcription de la parole (STT) via Mistral Voxtral.
// Sert de repli au mode Oral quand le navigateur n'expose pas de reconnaissance
// vocale (Firefox desktop, par exemple).
//
// Variables d'environnement :
//   MISTRAL_API_KEY      clé Mistral (active le STT)
//   MISTRAL_STT_MODEL    modèle de transcription (défaut : voxtral-mini-latest)
//   MISTRAL_API_BASE     surcharge de l'URL (tests)
const cfg = {
  apiKey: process.env.MISTRAL_API_KEY || '',
  model: process.env.MISTRAL_STT_MODEL || 'voxtral-mini-latest',
  base: process.env.MISTRAL_API_BASE || 'https://api.mistral.ai/v1',
  timeoutMs: 30000,
};

function status() {
  return { available: !!cfg.apiKey, model: cfg.model };
}

async function transcribe({ audioBase64 }) {
  if (!cfg.apiKey) throw Object.assign(new Error('stt-disabled'), { status: 503 });
  const audio = Buffer.from(audioBase64, 'base64');
  const form = new FormData();
  form.append('file', new Blob([audio], { type: 'audio/wav' }), 'audio.wav');
  form.append('model', cfg.model);
  form.append('language', 'en');
  let res, text;
  try {
    res = await fetch(`${cfg.base}/audio/transcriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.apiKey}` },
      body: form,
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });
    text = await res.text();
  } catch (err) {
    throw Object.assign(new Error('upstream-stt-timeout'), { detail: String(err.message || err).slice(0, 300) });
  }
  if (!res.ok) {
    throw Object.assign(new Error(`upstream-stt-${res.status}`), { detail: text.slice(0, 500) });
  }
  let data = {};
  try { data = JSON.parse(text); } catch { /* réponse invalide : texte vide */ }
  return { text: typeof data.text === 'string' ? data.text.trim().slice(0, 300) : '' };
}

module.exports = { status, transcribe };
