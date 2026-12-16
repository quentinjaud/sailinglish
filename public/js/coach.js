// Sailin'glish - coach de prononciation IA
// Enregistre la voix, la convertit en WAV 16 kHz mono et l'envoie au serveur,
// qui la fait écouter par un modèle audio. Affiche aussi des fiches de prononciation.

const COACH_MAX_MS = { term: 6000, phrase: 15000 };
const VERDICT_LABELS = { good: 'Très bien', ok: 'Correct', needs_work: 'À retravailler', unclear: 'Inaudible' };
const tipsMemo = new Map();

let coachRecorder = null;   // { recorder, stream, timer, panel }
let coachRecordingUrl = null;

// ---------- Disponibilité ----------
async function coachAvailability() {
  const health = await getServerHealth();
  const hasToken = !!localStorage.getItem(SYNC_TOKEN_KEY);
  const ai = (health && health.ai) || {};
  const canRecord = !!(navigator.mediaDevices && window.MediaRecorder);
  return { assess: hasToken && !!ai.assess && canRecord, tips: hasToken && !!ai.tips };
}

// ---------- Panneau (une instance par zone de jeu) ----------
// getItem() renvoie l'élément en cours ({ fr, en }) ; kind = 'term' | 'phrase'
function createCoachPanel(getItem, kind = 'term') {
  const panel = document.createElement('div');
  panel.className = 'coach-panel hidden';
  panel.innerHTML = `
    <div class="coach-actions">
      <button class="coach-btn coach-record" type="button">&#127897;&#65039; <span>Analyse IA de ma prononciation</span></button>
      <button class="coach-btn coach-tips" type="button">&#128161; Comment prononcer ?</button>
    </div>
    <div class="coach-status hidden"></div>
    <div class="coach-tips-card hidden"></div>
    <div class="coach-result hidden"></div>`;
  panel._getItem = getItem;
  panel._kind = kind;
  panel.querySelector('.coach-record').onclick = () => toggleCoachRecording(panel);
  panel.querySelector('.coach-tips').onclick = () => showPronunciationTips(panel);
  return panel;
}

async function resetCoachPanel(panel, visible = true) {
  stopCoachRecording(true);
  panel.querySelectorAll('.coach-status, .coach-tips-card, .coach-result').forEach(el => {
    el.classList.add('hidden');
    el.innerHTML = '';
  });
  if (!visible) { show(panel, false); return; }
  const avail = await coachAvailability();
  show(panel.querySelector('.coach-record'), avail.assess);
  show(panel.querySelector('.coach-tips'), avail.tips);
  show(panel, avail.assess || avail.tips);
}

function setCoachStatus(panel, text, isError = false) {
  const el = panel.querySelector('.coach-status');
  el.textContent = text;
  el.classList.toggle('error', isError);
  show(el, !!text);
}

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Fiche de prononciation ----------
async function showPronunciationTips(panel) {
  const item = panel._getItem();
  if (!item) return;
  const card = panel.querySelector('.coach-tips-card');
  if (!card.classList.contains('hidden')) { show(card, false); return; }
  const key = `${voicePrefs.accent}|${item.en}`;
  try {
    if (!tipsMemo.has(key)) {
      setCoachStatus(panel, 'Préparation de la fiche…');
      tipsMemo.set(key, await apiFetch('ai/tips', { method: 'POST', body: { target: withoutParens(item.en), fr: item.fr, accent: voicePrefs.accent } }));
    }
    const t = tipsMemo.get(key);
    setCoachStatus(panel, '');
    card.innerHTML = `
      ${t.ipa ? `<div class="tips-ipa">/${escapeHtml(t.ipa.replace(/^\/|\/$/g, ''))}/</div>` : ''}
      ${t.stress ? `<div><span class="tips-label">Accent tonique</span> ${escapeHtml(t.stress)}</div>` : ''}
      ${t.respelling_fr ? `<div><span class="tips-label">À la française</span> ${escapeHtml(t.respelling_fr)}</div>` : ''}
      ${t.pitfalls_fr && t.pitfalls_fr.length ? `<ul>${t.pitfalls_fr.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>` : ''}
      <button class="speak-btn-wide" type="button">&#128266; Écouter le modèle</button>`;
    card.querySelector('button').onclick = () => speak(item.en, { manual: true });
    show(card);
  } catch (err) {
    setCoachStatus(panel, err.message, true);
  }
}

// ---------- Enregistrement ----------
async function toggleCoachRecording(panel) {
  if (coachRecorder) { stopCoachRecording(); return; }
  const item = panel._getItem();
  if (!item) return;
  stopAudio(); // coupe la synthèse vocale et la reconnaissance (même micro)

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch {
    setCoachStatus(panel, "Micro refusé : autoriser l'accès au micro dans le navigateur.", true);
    return;
  }

  const recorder = new MediaRecorder(stream);
  const chunks = [];
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => {
    stream.getTracks().forEach(t => t.stop());
    const cancelled = coachRecorder && coachRecorder.cancelled;
    setRecordButton(panel, false);
    coachRecorder = null;
    if (!cancelled && chunks.length) analyseRecording(panel, item, new Blob(chunks, { type: recorder.mimeType }));
  };

  const maxMs = COACH_MAX_MS[panel._kind] || COACH_MAX_MS.term;
  coachRecorder = { recorder, panel, cancelled: false, timer: setTimeout(() => stopCoachRecording(), maxMs) };
  recorder.start();
  setRecordButton(panel, true);
  show(panel.querySelector('.coach-result'), false);
  setCoachStatus(panel, `Parle maintenant (${Math.round(maxMs / 1000)} s max)…`);
}

function stopCoachRecording(cancel = false) {
  if (!coachRecorder) return;
  clearTimeout(coachRecorder.timer);
  coachRecorder.cancelled = cancel;
  if (coachRecorder.recorder.state !== 'inactive') coachRecorder.recorder.stop();
}

function setRecordButton(panel, recording) {
  const btn = panel.querySelector('.coach-record');
  btn.classList.toggle('recording', recording);
  btn.querySelector('span').textContent = recording ? "J'écoute… (toucher pour arrêter)" : 'Analyse IA de ma prononciation';
}

// ---------- Conversion audio : tout format navigateur -> WAV 16 kHz mono ----------
const TARGET_RATE = 16000;

async function blobToWav(blob) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  let decoded;
  try {
    decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
  } finally {
    ctx.close();
  }
  const frames = Math.max(1, Math.ceil(decoded.duration * TARGET_RATE));
  const offline = new OfflineAudioContext(1, frames, TARGET_RATE);
  const src = offline.createBufferSource();
  src.buffer = decoded;
  src.connect(offline.destination);
  src.start();
  const rendered = await offline.startRendering();
  return encodeWav(trimSilence(rendered.getChannelData(0)), TARGET_RATE);
}

// Retire les silences de début et de fin (garde 0,25 s de marge)
function trimSilence(samples, threshold = 0.02) {
  let start = 0, end = samples.length - 1;
  while (start < end && Math.abs(samples[start]) < threshold) start++;
  while (end > start && Math.abs(samples[end]) < threshold) end--;
  if (end - start < TARGET_RATE * 0.15) return samples; // trop court : on garde tout
  const pad = Math.round(TARGET_RATE * 0.25);
  return samples.subarray(Math.max(0, start - pad), Math.min(samples.length, end + pad));
}

function encodeWav(samples, rate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, s) => [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);          // PCM
  view.setUint16(22, 1, true);          // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);   // octets par seconde
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// ---------- Analyse ----------
async function analyseRecording(panel, item, blob) {
  setCoachStatus(panel, 'Analyse en cours…');
  try {
    const wav = await blobToWav(blob);
    // Relecture « Ma voix » : l'enregistrement d'origine (Opus/WebM pleine bande), pas le WAV 16 kHz mono
    if (coachRecordingUrl) URL.revokeObjectURL(coachRecordingUrl);
    coachRecordingUrl = URL.createObjectURL(blob);
    const result = await apiFetch('ai/assess', {
      method: 'POST',
      body: { target: withoutParens(item.en), fr: item.fr, accent: voicePrefs.accent, audio: await blobToBase64(wav) },
    });
    if (panel._getItem() !== item) return; // l'utilisateur est passé à la suite
    setCoachStatus(panel, '');
    renderAssessment(panel, item, result);
    recordCoachResult(item, result);
  } catch (err) {
    setCoachStatus(panel, err.message || "Impossible d'analyser l'enregistrement.", true);
  }
}

function renderAssessment(panel, item, r) {
  const el = panel.querySelector('.coach-result');
  const level = r.verdict === 'good' ? 'good' : r.verdict === 'ok' ? 'mid' : 'bad';
  el.innerHTML = `
    <div class="coach-score-row">
      <div class="coach-score ${level}">${r.verdict === 'unclear' ? '?' : r.score}</div>
      <div>
        <div class="coach-verdict">${VERDICT_LABELS[r.verdict] || ''}</div>
        ${r.heard ? `<div class="coach-heard">Entendu : « ${escapeHtml(r.heard)} »</div>` : ''}
      </div>
    </div>
    ${r.summary_fr ? `<p class="coach-summary">${escapeHtml(r.summary_fr)}</p>` : ''}
    ${r.issues.length ? `<ul class="coach-issues">${r.issues.map(i => `
      <li><strong>${escapeHtml(i.part)}</strong> : ${escapeHtml(i.problem_fr)}
        ${i.tip_fr ? `<div class="coach-tip">&#10140; ${escapeHtml(i.tip_fr)}</div>` : ''}</li>`).join('')}</ul>` : ''}
    ${r.ipa ? `<div class="tips-ipa">/${escapeHtml(r.ipa.replace(/^\/|\/$/g, ''))}/</div>` : ''}
    <div class="coach-actions">
      <button class="speak-btn-wide coach-play-me" type="button">&#9654; Ma voix</button>
      <button class="speak-btn-wide coach-play-model" type="button">&#128266; Modèle</button>
    </div>
    <p class="coach-disclaimer">Avis d'IA : indicatif, peut se tromper.</p>`;
  el.querySelector('.coach-play-me').onclick = () => { if (coachRecordingUrl) new Audio(coachRecordingUrl).play(); };
  el.querySelector('.coach-play-model').onclick = () => speak(item.en, { manual: true });
  show(el);
}

// Historique léger des analyses (dans la progression, donc synchronisé)
function recordCoachResult(item, r) {
  if (r.verdict === 'unclear') return;
  const log = progressCache.pronunciation || (progressCache.pronunciation = {});
  const entry = log[item.en] || (log[item.en] = { attempts: 0, best: 0, last: 0, lastAt: 0 });
  entry.attempts++;
  entry.best = Math.max(entry.best, r.score);
  entry.last = r.score;
  entry.lastAt = Date.now();
  saveProgress();
}
