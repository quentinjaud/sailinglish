// Serveur Sailin'glish : sert la PWA (dossier public/), synchronise la progression sur disque
// et relaie le coach de prononciation IA (les clés API restent côté serveur).
//
// Variables d'environnement :
//   PORT        port d'écoute (défaut 3000)
//   DATA_DIR    dossier des données (défaut ./data)
//   SYNC_TOKEN  jeton exigé par toutes les routes /api (sauf /api/health) ; sans lui, API désactivée
//   + variables du coach IA : voir lib/ai.js
//   + variables du STT Oral : voir lib/stt.js
const express = require('express');
const path = require('path');
const fs = require('fs');
const { mergeProgress } = require('./public/js/progress-merge');
const ai = require('./lib/ai');
const stt = require('./lib/stt');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const SYNC_TOKEN = process.env.SYNC_TOKEN || '';
const BACKUP_DAYS = 30;
const AI_RATE_PER_MIN = 20;
const MAX_AUDIO_BASE64 = 1.5 * 1024 * 1024; // ~20 s de WAV 16 kHz mono

fs.mkdirSync(BACKUP_DIR, { recursive: true });
const tipsCache = ai.createTipsCache(DATA_DIR);

const app = express();
app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', express.json({ limit: '3mb' }));

// ---------- Authentification / garde-fous ----------
function requireToken(req, res, next) {
  if (!SYNC_TOKEN) return res.status(503).json({ error: 'api-disabled' });
  if (req.get('authorization') !== `Bearer ${SYNC_TOKEN}`) return res.status(401).json({ error: 'bad-token' });
  next();
}

// Limite simple en mémoire : évite qu'une boucle côté client fasse exploser la facture IA
function makeRateLimit(limit) {
  const calls = [];
  return (req, res, next) => {
    const now = Date.now();
    while (calls.length && now - calls[0] > 60000) calls.shift();
    if (calls.length >= limit) return res.status(429).json({ error: 'rate-limited' });
    calls.push(now);
    next();
  };
}
const aiRateLimit = makeRateLimit(AI_RATE_PER_MIN);
const sttRateLimit = makeRateLimit(30);

function sendError(res, err) {
  const status = err.status || (String(err.message).startsWith('upstream-') ? 502 : 500);
  if (status >= 500) console.error('[api]', err.message, err.detail || '');
  res.status(status).json({ error: err.message });
}

// ---------- Santé ----------
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    sync: !!SYNC_TOKEN,
    ai: SYNC_TOKEN ? ai.status() : { assess: false, tips: false },
    stt: !!(SYNC_TOKEN && stt.status().available),
  });
});

// ---------- Progression ----------
const sanitize = name => String(name).replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 30) || 'default';
const userFile = user => path.join(DATA_DIR, `${sanitize(user)}.json`);

function readProgress(user) {
  try {
    return JSON.parse(fs.readFileSync(userFile(user), 'utf8'));
  } catch {
    return {};
  }
}

// Écriture atomique + une copie par jour dans backups/ (BACKUP_DAYS gardées)
function writeProgress(user, data) {
  const file = userFile(user);
  const json = JSON.stringify(data, null, 2);
  fs.writeFileSync(`${file}.tmp`, json);
  fs.renameSync(`${file}.tmp`, file);

  const name = sanitize(user);
  fs.writeFileSync(path.join(BACKUP_DIR, `${name}-${new Date().toISOString().slice(0, 10)}.json`), json);
  const old = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith(`${name}-`)).sort().slice(0, -BACKUP_DAYS);
  old.forEach(f => fs.unlinkSync(path.join(BACKUP_DIR, f)));
}

app.get('/api/progress/:user', requireToken, (req, res) => {
  res.json(readProgress(req.params.user));
});

// Le client envoie sa progression ; le serveur fusionne avec la sienne et renvoie le résultat
app.put('/api/progress/:user', requireToken, (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'bad-body' });
  }
  const merged = mergeProgress(readProgress(req.params.user), req.body);
  writeProgress(req.params.user, merged);
  res.json(merged);
});

// ---------- Coach de prononciation IA ----------
function readTarget(body) {
  const target = typeof body.target === 'string' ? body.target.trim() : '';
  if (!target || target.length > 300) return null;
  return {
    target,
    fr: typeof body.fr === 'string' ? body.fr.slice(0, 300) : '',
    accent: body.accent === 'en-US' ? 'en-US' : 'en-GB',
  };
}

app.post('/api/ai/assess', requireToken, aiRateLimit, async (req, res) => {
  const params = readTarget(req.body || {});
  const audio = req.body && req.body.audio;
  if (!params || typeof audio !== 'string' || !audio || audio.length > MAX_AUDIO_BASE64) {
    return res.status(400).json({ error: 'bad-request' });
  }
  try {
    res.json(await ai.assess({ ...params, audioBase64: audio }));
  } catch (err) {
    sendError(res, err);
  }
});

app.post('/api/ai/tips', requireToken, aiRateLimit, async (req, res) => {
  const params = readTarget(req.body || {});
  if (!params) return res.status(400).json({ error: 'bad-request' });
  try {
    res.json(await ai.tips(params, tipsCache));
  } catch (err) {
    sendError(res, err);
  }
});

// ---------- Transcription vocale (repli du mode Oral quand le navigateur n'a pas de SpeechRecognition) ----------
app.post('/api/stt', requireToken, sttRateLimit, async (req, res) => {
  const body = req.body || {};
  const audio = body.audio;
  if (typeof audio !== 'string' || !audio || audio.length > MAX_AUDIO_BASE64) {
    return res.status(400).json({ error: 'bad-request' });
  }
  try {
    res.json(await stt.transcribe({ audioBase64: audio }));
  } catch (err) {
    sendError(res, err);
  }
});

const server = app.listen(PORT, () => {
  const s = ai.status();
  console.log(`Sailin'glish on port ${PORT} | sync ${SYNC_TOKEN ? 'on' : 'off'} | IA analyse ${s.assess ? 'on' : 'off'}, fiches ${s.tips ? 'on' : 'off'} | data ${DATA_DIR}`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
