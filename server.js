// Serveur Sailinglish : sert l'appli (PWA) et synchronise la progression sur disque.
// Variables d'environnement :
//   PORT        port d'écoute (défaut 3000)
//   DATA_DIR    dossier des sauvegardes (défaut ./data)
//   SYNC_TOKEN  jeton exigé pour lire/écrire la progression ; sans lui, la synchro est désactivée
const express = require('express');
const path = require('path');
const fs = require('fs');
const { mergeProgress } = require('./progress-merge');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const SYNC_TOKEN = process.env.SYNC_TOKEN || '';
const BACKUP_DAYS = 30;

fs.mkdirSync(BACKUP_DIR, { recursive: true });

app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// Fichiers de l'appli uniquement (pas les données ni le code serveur)
const PUBLIC_FILES = new Set([
  'index.html', 'style.css', 'app.js', 'progress-merge.js', 'sw.js', 'manifest.webmanifest',
  'logo-sailinglish.png', 'favicon.ico', 'favicon-32x32.png',
]);
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.use('/icons', express.static(path.join(__dirname, 'icons')));
app.get('/:file', (req, res, next) => {
  if (!PUBLIC_FILES.has(req.params.file)) return next();
  res.sendFile(path.join(__dirname, req.params.file));
});

// ---- API de synchronisation ----
app.get('/api/health', (req, res) => {
  res.json({ ok: true, sync: !!SYNC_TOKEN });
});

function requireToken(req, res, next) {
  if (!SYNC_TOKEN) return res.status(503).json({ error: 'sync-disabled' });
  const auth = req.get('authorization') || '';
  if (auth !== `Bearer ${SYNC_TOKEN}`) return res.status(401).json({ error: 'bad-token' });
  next();
}

function sanitize(name) {
  return String(name).replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 30) || 'default';
}

function userFile(user) {
  return path.join(DATA_DIR, `${sanitize(user)}.json`);
}

function readProgress(user) {
  try {
    return JSON.parse(fs.readFileSync(userFile(user), 'utf8'));
  } catch {
    return {};
  }
}

// Écriture atomique + une copie par jour dans backups/ (30 jours gardés)
function writeProgress(user, data) {
  const file = userFile(user);
  const tmp = `${file}.tmp`;
  const json = JSON.stringify(data, null, 2);
  fs.writeFileSync(tmp, json);
  fs.renameSync(tmp, file);

  const day = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(BACKUP_DIR, `${sanitize(user)}-${day}.json`), json);
  pruneBackups(sanitize(user));
}

function pruneBackups(user) {
  const files = fs.readdirSync(BACKUP_DIR)
    .filter((f) => f.startsWith(`${user}-`) && f.endsWith('.json'))
    .sort();
  files.slice(0, Math.max(0, files.length - BACKUP_DAYS))
    .forEach((f) => fs.unlinkSync(path.join(BACKUP_DIR, f)));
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

const server = app.listen(PORT, () => {
  console.log(`Sailinglish on port ${PORT} (sync ${SYNC_TOKEN ? 'on' : 'off'}, data: ${DATA_DIR})`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
