// Sailin'glish - progression : stockage local, synchro serveur, export/import, SRS
// ===================== PERSISTENCE =====================
let currentUser = null;
let progressCache = {};
// progressCache structure:
// {
//   terms: { "French Term": { correct, wrong, lastSeen, interval, ease, nextReview } },
//   sessions: [ { date, mode, cat, correct, wrong, total, duration } ],
//   streak: { current, best, lastDate }
// }

// Normalise la progression : à appeler à chaque fois que progressCache est remplacé
// (connexion, import, synchro). Le reste du code peut alors s'y fier sans vérifier.
function ensureProgressStructure() {
  if (!progressCache.terms) {
    // Migrate old flat format
    const oldTerms = {};
    Object.keys(progressCache).forEach(key => {
      if (key !== 'terms' && key !== 'sessions' && key !== 'streak') {
        oldTerms[key] = progressCache[key];
      }
    });
    progressCache = {
      terms: Object.keys(oldTerms).length > 0 ? oldTerms : {},
      sessions: progressCache.sessions || [],
      streak: progressCache.streak || { current: 0, best: 0, lastDate: null }
    };
  }
  if (!progressCache.sessions) progressCache.sessions = [];
  if (typeof progressCache.notes !== 'string') progressCache.notes = '';
  if (!progressCache.streak) progressCache.streak = { current: 0, best: 0, lastDate: null };
  if (!progressCache.pronunciation) progressCache.pronunciation = {};
}

// Spaced Repetition (SM-2 simplified)
// interval: days until next review
// ease: multiplier (starts at 2.5, min 1.3)
// nextReview: timestamp of when to review
function updateSRS(termData, correct) {
  if (!termData.interval) termData.interval = 0;
  if (!termData.ease) termData.ease = 2.5;

  if (correct) {
    if (termData.interval === 0) {
      termData.interval = 1;
    } else if (termData.interval === 1) {
      termData.interval = 6;
    } else {
      termData.interval = Math.round(termData.interval * termData.ease);
    }
    termData.ease = Math.max(1.3, termData.ease + 0.1);
  } else {
    termData.interval = 0;
    termData.ease = Math.max(1.3, termData.ease - 0.2);
  }
  termData.nextReview = Date.now() + termData.interval * 24 * 60 * 60 * 1000;
}

function updateStreak() {
  const streak = progressCache.streak;
  const today = localDateKey();
  if (streak.lastDate === today) return; // Already counted today

  const yesterday = localDateKey(Date.now() - 86400000);
  if (streak.lastDate === yesterday) {
    streak.current++;
  } else {
    streak.current = 1;
  }
  streak.best = Math.max(streak.best, streak.current);
  streak.lastDate = today;
}

let sessionStartTime = null;

// Progression stockée sur l'appareil (localStorage), une clé par pseudo
const PROGRESS_PREFIX = 'sailinglish_progress_';

function loadProgress(user) {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_PREFIX + user) || '{}') || {};
  } catch {
    return {};
  }
}

function listLocalUsers() {
  const users = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(PROGRESS_PREFIX)) users.push(key.slice(PROGRESS_PREFIX.length));
  }
  return users.sort();
}

// Demande au navigateur de ne pas purger le stockage (best effort)
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

async function login() {
  const input = $('loginInput');
  const name = input.value.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!name) return;
  currentUser = name;
  localStorage.setItem('sailinglish_user', name);

  progressCache = loadProgress(currentUser);
  ensureProgressStructure();
  syncProgress();

  $('loginScreen').classList.add('hidden');
  $('menu').classList.remove('hidden');
  $('userLabel').textContent = currentUser;
  updateMastery();
  updateDailyReviewCount();
}

function logout() {
  currentUser = null;
  localStorage.removeItem('sailinglish_user');
  $('menu').classList.add('hidden');
  $('dashboard').classList.add('hidden');
  $('loginScreen').classList.remove('hidden');
  $('loginInput').value = '';
  loadExistingUsers();
}

// Load existing users into login screen
function loadExistingUsers() {
  try {
    const users = listLocalUsers();
    const container = $('existingUsers');
    container.innerHTML = '';
    if (users.length > 0) {
      $('existingLabel').classList.remove('hidden');
      users.forEach(name => {
        const chip = document.createElement('button');
        chip.className = 'user-chip';
        chip.textContent = name;
        chip.onclick = () => {
          $('loginInput').value = name;
          login();
        };
        container.appendChild(chip);
      });
    }
  } catch {}
}

// Auto-login if user was previously set
async function autoLogin() {
  const saved = localStorage.getItem('sailinglish_user');
  if (saved) {
    $('loginInput').value = saved;
    await login();
  } else {
    loadExistingUsers();
  }
}

function saveProgress() {
  if (!currentUser) return;
  try {
    localStorage.setItem(PROGRESS_PREFIX + currentUser, JSON.stringify(progressCache));
  } catch (e) {
    console.error('Sauvegarde impossible', e);
  }
  scheduleSync();
}

// ===================== SYNCHRO SERVEUR (optionnelle) =====================
// Active uniquement si l'appli est servie par server.js avec SYNC_TOKEN
// et que le jeton a été saisi dans le tableau de bord.
const SYNC_TOKEN_KEY = 'sailinglish_sync_token';
const SYNC_LAST_KEY = 'sailinglish_sync_last_';
let serverHealth = null;    // réponse de /api/health une fois obtenue
let syncTimer = null;
let syncInFlight = false;

// Interroge le serveur une fois ; en cas d'échec réseau on retentera plus tard
async function getServerHealth() {
  if (serverHealth) return serverHealth;
  try {
    const res = await fetch('api/health', { cache: 'no-store' });
    if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) return null;
    serverHealth = await res.json();
  } catch {
    return null;
  }
  return serverHealth;
}

async function checkSyncAvailable() {
  const health = await getServerHealth();
  return !!(health && health.sync);
}

// Appel authentifié à l'API du serveur ; lève une erreur lisible en cas d'échec
async function apiFetch(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem(SYNC_TOKEN_KEY);
  if (!token) throw new Error('Jeton du serveur non renseigné (tableau de bord).');
  let res;
  try {
    res = await fetch(`api/${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    throw new Error('Serveur injoignable.');
  }
  const messages = { 401: 'Jeton refusé par le serveur.', 429: 'Trop de demandes, patiente une minute.', 503: 'Fonction non configurée sur le serveur.', 502: "Le service d'IA n'a pas répondu correctement." };
  if (!res.ok) throw Object.assign(new Error(messages[res.status] || `Erreur serveur (${res.status}).`), { status: res.status });
  return res.json();
}

function scheduleSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncProgress, 4000);
}

async function syncProgress() {
  clearTimeout(syncTimer);
  const token = localStorage.getItem(SYNC_TOKEN_KEY);
  if (!currentUser || !token || syncInFlight || !navigator.onLine) return;
  if (!(await checkSyncAvailable())) return;
  syncInFlight = true;
  const user = currentUser;
  try {
    const merged = await apiFetch(`progress/${encodeURIComponent(user)}`, { method: 'PUT', body: progressCache });
    if (user !== currentUser) return;
    // Fusion avec ce qui a pu changer pendant la requête
    progressCache = mergeProgress(progressCache, merged);
    ensureProgressStructure();
    localStorage.setItem(PROGRESS_PREFIX + user, JSON.stringify(progressCache));
    localStorage.setItem(SYNC_LAST_KEY + user, new Date().toISOString());
    setSyncStatus();
    if (!$('menu').classList.contains('hidden')) {
      updateMastery();
      updateDailyReviewCount();
    }
  } catch (err) {
    setSyncStatus(err.status ? err.message : 'Serveur injoignable, nouvel essai plus tard.');
  } finally {
    syncInFlight = false;
  }
}

function setSyncStatus(errorText) {
  const el = $('syncStatus');
  if (!el) return;
  if (errorText) {
    el.textContent = errorText;
    el.classList.add('error');
    return;
  }
  el.classList.remove('error');
  const token = localStorage.getItem(SYNC_TOKEN_KEY);
  const last = currentUser && localStorage.getItem(SYNC_LAST_KEY + currentUser);
  if (!token) el.textContent = 'Synchro désactivée : saisir le jeton du serveur.';
  else if (last) el.textContent = `Dernière synchro : ${new Date(last).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`;
  else el.textContent = 'Jamais synchronisé.';
}

async function renderSyncSection() {
  const section = $('syncSection');
  const available = await checkSyncAvailable();
  section.classList.toggle('hidden', !available);
  if (!available) return;
  $('syncToken').value = localStorage.getItem(SYNC_TOKEN_KEY) || '';
  setSyncStatus();
}

function saveSyncToken() {
  const token = $('syncToken').value.trim();
  if (token) localStorage.setItem(SYNC_TOKEN_KEY, token);
  else localStorage.removeItem(SYNC_TOKEN_KEY);
  setSyncStatus();
  syncProgress().then(() => { if ($('dashboard').offsetParent) renderDashboard(); });
}

window.addEventListener('online', () => syncProgress());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') syncProgress();
});

// ===================== EXPORT / IMPORT =====================
function exportProgress() {
  if (!currentUser) return;
  const payload = {
    app: 'sailinglish',
    version: 1,
    user: currentUser,
    exportedAt: new Date().toISOString(),
    progress: progressCache,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sailinglish-${currentUser}-${localDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setBackupMsg('Sauvegarde téléchargée.');
}

function importProgress(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file || !currentUser) return;
  const reader = new FileReader();
  reader.onload = () => {
    let data;
    try {
      data = JSON.parse(reader.result);
    } catch {
      setBackupMsg('Fichier illisible (JSON invalide).', true);
      return;
    }
    // Accepte un export Sailinglish ou un ancien fichier serveur brut
    const progress = data && data.app === 'sailinglish' ? data.progress : data;
    if (!progress || typeof progress !== 'object' || (!progress.terms && !progress.sessions)) {
      setBackupMsg('Ce fichier ne ressemble pas à une sauvegarde Sailinglish.', true);
      return;
    }
    if (!confirm(`Remplacer la progression de « ${currentUser} » par celle du fichier ?`)) return;
    progressCache = progress;
    ensureProgressStructure();
    saveProgress();
    renderDashboard();
    updateMastery();
    updateDailyReviewCount();
    setBackupMsg('Progression importée.');
  };
  reader.readAsText(file);
}

function setBackupMsg(text, isError) {
  const el = $('backupMsg');
  el.textContent = text;
  el.classList.toggle('error', !!isError);
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

// ===================== SERVICE WORKER (PWA) =====================
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

function recordAnswer(termFr, correct) {
  if (!progressCache.terms[termFr]) progressCache.terms[termFr] = { correct: 0, wrong: 0, lastSeen: 0, interval: 0, ease: 2.5, nextReview: 0 };
  const t = progressCache.terms[termFr];
  if (correct) t.correct++;
  else t.wrong++;
  t.lastSeen = Date.now();
  updateSRS(t, correct);
  saveProgress();
}

function recordSession(mode, cat, correct, wrong, total) {
  updateStreak();
  progressCache.sessions.push({
    date: new Date().toISOString(),
    mode: mode,
    cat: cat,
    correct: correct,
    wrong: wrong,
    total: total,
    duration: sessionStartTime ? Math.round((Date.now() - sessionStartTime) / 1000) : 0
  });
  // Keep last 100 sessions max
  if (progressCache.sessions.length > 100) {
    progressCache.sessions = progressCache.sessions.slice(-100);
  }
  saveProgress();
  syncProgress();
}

function isMastered(p) {
  return !!p && p.correct >= 3 && p.correct > p.wrong;
}

function getMastery(filterCat, source = DATA) {
  const items = filterCat === 'all' ? source : source.filter(d => d.cat === filterCat);
  if (items.length === 0) return 0;
  const mastered = items.filter(item => isMastered(progressCache.terms[item.fr])).length;
  return Math.round((mastered / items.length) * 100);
}

const EMPTY_TERM = Object.freeze({ correct: 0, wrong: 0, lastSeen: 0, nextReview: 0 });

function sortByWeakness(items) {
  const now = Date.now();
  return [...items].sort((a, b) => {
    const pa = progressCache.terms[a.fr] || EMPTY_TERM;
    const pb = progressCache.terms[b.fr] || EMPTY_TERM;
    // Priority: items due for review (nextReview <= now) come first
    const aDue = pa.nextReview <= now ? 0 : 1;
    const bDue = pb.nextReview <= now ? 0 : 1;
    if (aDue !== bDue) return aDue - bDue;
    // Then by score (weakest first)
    const scoreA = pa.correct - pa.wrong;
    const scoreB = pb.correct - pb.wrong;
    if (scoreA !== scoreB) return scoreA - scoreB;
    return pa.lastSeen - pb.lastSeen;
  });
}

// Sélection d'une session « Tout » : répartit les termes entre les catégories
// (round-robin, ordre des catégories mélangé) plutôt que de prendre le début
// de DATA, qui est groupé par catégorie. Dans chaque catégorie, les termes
// les plus faibles / à revoir restent pris en premier.
function pickAcrossCategories(items, size) {
  const groups = new Map();
  sortByWeakness(items).forEach(item => {
    if (!groups.has(item.cat)) groups.set(item.cat, []);
    groups.get(item.cat).push(item);
  });
  const queues = shuffle([...groups.values()]);
  const picked = [];
  while (picked.length < size) {
    const before = picked.length;
    for (const q of queues) {
      if (!q.length) continue;
      picked.push(q.shift());
      if (picked.length >= size) break;
    }
    if (picked.length === before) break; // toutes les catégories épuisées
  }
  return picked;
}

// Révision du jour : termes déjà vus dont l'échéance est passée,
// complétés par quelques termes jamais vus pour avancer chaque jour.
const DAILY_NEW_TERMS = 10;
const DAILY_REVIEW_MAX = 30;

function getDailyReviewItems() {
  const now = Date.now();
  const due = [];
  const unseen = [];
  DATA.forEach(item => {
    const p = progressCache.terms[item.fr];
    if (!p) unseen.push(item);
    else if (p.nextReview <= now) due.push(item);
  });
  return [...sortByWeakness(due), ...unseen.slice(0, DAILY_NEW_TERMS)].slice(0, DAILY_REVIEW_MAX);
}
