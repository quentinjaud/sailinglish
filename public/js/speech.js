// Sailin'glish - audio : synthèse vocale et mode Oral
// ===================== AUDIO : SYNTHÈSE VOCALE =====================
const VOICE_PREFS_KEY = 'sailinglish_voice';
const ttsSupported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
let voicePrefs = { accent: 'en-GB', auto: true };
try { Object.assign(voicePrefs, JSON.parse(localStorage.getItem(VOICE_PREFS_KEY) || '{}')); } catch { /* prefs invalides */ }
let ttsVoices = [];
let lastManualSpeak = { text: null, time: 0 };

function loadVoices() { ttsVoices = speechSynthesis.getVoices(); }
if (ttsSupported) {
  loadVoices();
  speechSynthesis.addEventListener('voiceschanged', loadVoices);
}

function normLang(l) { return (l || '').replace('_', '-').toLowerCase(); }

function pickVoice(lang) {
  const en = ttsVoices.filter(v => normLang(v.lang).startsWith('en'));
  const exact = en.filter(v => normLang(v.lang) === lang.toLowerCase());
  const pool = exact.length ? exact : en;
  // Privilégie les voix de meilleure qualité quand elles existent
  return pool.find(v => /natural|neural|premium|enhanced|siri/i.test(v.name))
    || pool.find(v => /google/i.test(v.name))
    || pool[0] || null;
}

// "Helm / Tiller" -> "Helm. Tiller." pour marquer une pause entre les alternatives
function toSpeechText(en) {
  return withoutParens(en).split(' / ').map(s => s.trim()).join('. ');
}

// Clé du fichier audio précâblé (FNV-1a 32 bits sur UTF-8, identique à scripts/generate-audio.mjs)
function audioKey(text) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(text)) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

let currentAudio = null;

// Synthèse du navigateur : seulement en secours si le mp3 précâblé est absent
function speakFallback(spoken, slow) {
  if (!ttsSupported) return;
  const u = new SpeechSynthesisUtterance(spoken);
  u.lang = voicePrefs.accent;
  const voice = pickVoice(voicePrefs.accent);
  if (voice) u.voice = voice;
  u.rate = slow ? 0.6 : 0.95;
  // Petit délai : certains navigateurs ignorent un speak() juste après cancel()
  setTimeout(() => speechSynthesis.speak(u), 50);
}

// manual: clic volontaire ; un 2e clic sur le même texte en moins de 4 s lit plus lentement
function speak(text, opts = {}) {
  if (!text) return;
  let slow = !!opts.slow;
  if (opts.manual) {
    const now = Date.now();
    if (lastManualSpeak.text === text && now - lastManualSpeak.time < 4000) slow = true;
    lastManualSpeak = { text: slow ? null : text, time: now };
  }
  if (ttsSupported) speechSynthesis.cancel();
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }

  const spoken = toSpeechText(text);
  if (!spoken) return;
  const audio = new Audio(`audio/${voicePrefs.accent}/${audioKey(spoken)}.mp3`);
  currentAudio = audio;
  audio.playbackRate = slow ? 0.6 : 1;
  audio.play().catch(() => {
    if (currentAudio === audio) currentAudio = null;
    speakFallback(spoken, slow);
  });
}

function autoSpeak(text) {
  if (voicePrefs.auto) speak(text);
}

function stopAudio() {
  if (ttsSupported) speechSynthesis.cancel();
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  stopRecognition();
}

function saveVoicePrefs() {
  localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(voicePrefs));
  renderVoicePrefs();
}

function setAccent(accent) {
  voicePrefs.accent = accent;
  saveVoicePrefs();
  speak('Starboard tack');
}

function toggleAutoSpeak() {
  voicePrefs.auto = !voicePrefs.auto;
  saveVoicePrefs();
}

function renderVoicePrefs() {
  // Les audios précâblés marchent sans synthèse du navigateur : la section reste visible
  $('voiceSection').classList.remove('hidden');
  document.querySelectorAll('[data-accent]').forEach(b => b.classList.toggle('active', b.dataset.accent === voicePrefs.accent));
  const autoBtn = $('autoSpeakBtn');
  autoBtn.classList.toggle('active', voicePrefs.auto);
  autoBtn.title = voicePrefs.auto ? 'Lecture automatique activée' : 'Lecture automatique désactivée';
}


// ===================== ORAL MODE (reconnaissance vocale) =====================
const ORAL_MAX_TRIES = 3;
// Homophones fréquents que la reconnaissance renvoie à la place du terme nautique
const HOMOPHONES = {
  bow: ['bough'],
  sheet: ['sheets'],
  cleat: ['cleet'],
  luff: ['love', 'laugh'],
  leech: ['leach'],
  sail: ['sale'],
  mast: ['massed'],
  hull: ['hole', 'hall'],
  bilge: ['bulge'],
  boom: ['bloom'],
  reef: ['wreath'],
  tack: ['tuck', 'tag'],
  knot: ['not'],
  buoy: ['boy', 'booey'],
  helm: ['helm\'s'],
};

let recognition = null;
let isListening = false;
let oralTries = 0;
let oralScored = false;      // le résultat compté pour la session est fixé
let oralRepeatMode = false;  // modèle entendu : on répète pour la prononciation
let oralSucceeded = false;
let oralMode = 'selfeval';   // 'browser' (SpeechRecognition) | 'record' (STT serveur) | 'selfeval'
let oralRecorder = null;     // { recorder, cancelled, timer }
const ORAL_RECORD_MAX_MS = 4000;

// Clé phonétique simplifiée : rapproche des graphies qui sonnent pareil en anglais
function phoneticKey(str) {
  return normalizeAnswer(str)
    .replace(/[^a-z ]/g, '')
    .replace(/ough/g, 'o')
    .replace(/gh/g, '')
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/[cq]/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/z/g, 's')
    .replace(/v/g, 'f')
    .replace(/w(?=[^aeiouy]|\b)/g, '')
    .replace(/e\b/g, '')
    .replace(/[aeiouy]+/g, 'a')
    .replace(/(.)\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function compact(str) {
  return normalizeAnswer(str).replace(/[^a-z0-9]/g, '');
}

// Évalue une transcription. Retourne { status: 'correct' | 'almost' | 'wrong', accepted }
function checkSpokenAnswer(transcript, item) {
  const alternatives = answerVariants(item.en);
  const heard = compact(transcript);

  for (const alt of alternatives) {
    if (heard === compact(alt)) return { status: 'correct', accepted: alt };
    const homos = HOMOPHONES[normalizeAnswer(alt)] || [];
    if (homos.some(h => compact(h) === heard)) return { status: 'correct', accepted: alt };
  }

  const written = checkWriteAnswer(transcript, item.en, item);
  if (written.status !== 'wrong') return written;

  // Proximité phonétique : accepté, mais signalé comme à comparer avec le modèle
  const heardKey = phoneticKey(transcript);
  for (const alt of alternatives) {
    const altKey = phoneticKey(alt);
    if (!altKey) continue;
    if (heardKey === altKey) return { status: 'almost', accepted: alt };
    if (altKey.length >= 6 && levenshtein(heardKey, altKey) <= 1) return { status: 'almost', accepted: alt };
  }
  return { status: 'wrong' };
}

function showOralQuestion() {
  if (currentIndex >= currentData.length) { endGame(); return; }
  stopRecognition();
  if (oralRecorder) stopOralRecording(true);

  const item = currentData[currentIndex];
  oralTries = 0;
  oralScored = false;
  oralRepeatMode = false;
  oralSucceeded = false;
  oralMode = SpeechRecognitionAPI ? 'browser' : 'selfeval';

  $('oralLabel').textContent = 'Dis en anglais :';
  $('oralQuestionText').textContent = item.fr;
  const hintEl = $('oralQuestionHint');
  hintEl.textContent = item.hint || '';
  hintEl.classList.toggle('hidden', !item.hint);
  $('oralAnswer').classList.add('hidden');
  resetCoachPanel(oralCoach, false);

  setMicState(false);
  $('oralHeard').classList.add('hidden');
  const feedback = $('oralFeedback');
  feedback.className = 'write-feedback hidden';
  $('oralActions').classList.remove('hidden');
  $('oralListenBtn').classList.toggle('hidden', !ttsSupported && !!SpeechRecognitionAPI);
  $('oralSelfEval').classList.add('hidden');
  $('oralNextBtn').classList.add('hidden');
  $('oralProgress').textContent = `${currentIndex + 1} / ${currentData.length}`;
  applyOralModeUi();

  if (!SpeechRecognitionAPI) {
    // Repli : transcription côté serveur (Mistral Voxtral) si le jeton de synchro est renseigné
    checkServerStt().then(ok => {
      if (ok && oralMode === 'selfeval') {
        oralMode = 'record';
        applyOralModeUi();
      }
    });
  }
}

function applyOralModeUi() {
  const canMic = oralMode !== 'selfeval';
  $('oralUnsupported').classList.toggle('hidden', canMic);
  $('micBtn').classList.toggle('hidden', !canMic);
  $('micBtn').disabled = false;
  $('oralSkipBtn').classList.toggle('hidden', !canMic);
  $('oralSelfEval').classList.add('hidden');
  if (oralMode !== 'record' || !oralRecorder) setMicState(false);
}

async function checkServerStt() {
  if (!localStorage.getItem(SYNC_TOKEN_KEY)) return false;
  const health = await getServerHealth();
  return !!(health && health.stt);
}

function revealOralAnswer() {
  const item = currentData[currentIndex];
  const ans = $('oralAnswer');
  if (!ans.classList.contains('hidden')) return;
  ans.textContent = item.en;
  show(ans);
  resetCoachPanel(oralCoach); // le coach IA devient utile une fois la réponse connue
}

function scoreOral(correct) {
  if (oralScored) return;
  oralScored = true;
  const item = currentData[currentIndex];
  if (correct) goodCount++; else badCount++;
  recordAnswer(item.fr, correct);
  updateScoreBar();
  $('totalScore').textContent = (currentIndex + 1) + ' / ' + currentData.length;
  $('oralNextBtn').classList.remove('hidden');
}

// Bouton "Écouter la réponse" : avant d'avoir réussi, ça compte comme un oubli
function oralListen() {
  const item = currentData[currentIndex];
  if (oralMode === 'selfeval') {
    // Auto-évaluation : révéler, lire, puis demander
    revealOralAnswer();
    speak(item.en, { manual: true });
    if (!oralScored) {
      $('oralSelfEval').classList.remove('hidden');
      $('oralSkipBtn').classList.add('hidden');
    }
    return;
  }
  if (!oralScored) enterRepeatMode();
  speak(item.en, { manual: true });
}

function oralGiveUp() {
  if (!oralScored) enterRepeatMode();
  autoSpeak(currentData[currentIndex].en);
}

function enterRepeatMode() {
  scoreOral(false);
  oralRepeatMode = true;
  revealOralAnswer();
  $('oralLabel').textContent = 'Écoute puis répète :';
  $('oralSkipBtn').classList.add('hidden');
  const feedback = $('oralFeedback');
  feedback.className = 'write-feedback almost';
  feedback.textContent = 'Répète après le modèle pour travailler la prononciation.';
}

function oralSelfEval(knew) {
  scoreOral(knew);
  $('oralSelfEval').classList.add('hidden');
}

function setMicState(listening) {
  isListening = listening;
  const btn = $('micBtn');
  btn.classList.toggle('listening', listening);
  $('micLabel').textContent = listening ? 'J\'écoute… (re-cliquer pour arrêter)' : (oralTries > 0 || oralRepeatMode ? 'Réessayer' : 'Parler');
}

function stopRecognition() {
  if (recognition) {
    try { recognition.abort(); } catch { /* déjà arrêtée */ }
    recognition = null;
  }
  if (isListening) setMicState(false);
}

function stopOralRecording(cancel = false) {
  if (!oralRecorder) return;
  clearTimeout(oralRecorder.timer);
  if (oralRecorder.cleanup) oralRecorder.cleanup();
  oralRecorder.cancelled = cancel;
  if (oralRecorder.recorder.state !== 'inactive') oralRecorder.recorder.stop();
}

// Repli sans SpeechRecognition (Firefox) : on enregistre le mot et le serveur le transcrit.
// Un seul clic : détection de voix (VAD simple) -> arrêt auto ~0,7 s après la fin du mot,
// 4 s maxi. Un 2e clic arrête tout de suite.
async function startOralRecording() {
  stopAudio();
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch {
    const feedback = $('oralFeedback');
    feedback.className = 'write-feedback wrong';
    feedback.textContent = "Micro refusé : autoriser l'accès au micro dans le navigateur.";
    return;
  }
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => {
    stream.getTracks().forEach(t => t.stop());
    const state = oralRecorder;
    oralRecorder = null;
    setMicState(false);
    if (state && !state.cancelled && chunks.length) submitOralRecording(new Blob(chunks, { type: recorder.mimeType }));
  };

  // VAD : niveau RMS via Web Audio ; coupe dès que la voix s'arrête
  const VAD_RMS = 0.02;
  const SILENCE_STOP_MS = 700;
  let cleanup = null;
  let vadActive = false, sawVoice = false, lastLoud = 0;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AC();
    audioCtx.resume().catch(() => {});
    const src = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    const vadTimer = setInterval(() => {
      if (!oralRecorder) return;
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const now = Date.now();
      if (rms > VAD_RMS) { sawVoice = true; lastLoud = now; }
      else if (sawVoice && now - lastLoud > SILENCE_STOP_MS) stopOralRecording();
    }, 50);
    vadActive = true;
    cleanup = () => { clearInterval(vadTimer); audioCtx.close().catch(() => {}); };
  } catch { /* pas de VAD : arrêt manuel ou au bout des 4 s */ }

  oralRecorder = {
    recorder, cancelled: false, cleanup,
    timer: setTimeout(() => {
      if (vadActive && !sawVoice) {
        stopOralRecording(true);
        const feedback = $('oralFeedback');
        feedback.className = 'write-feedback wrong';
        feedback.textContent = 'Rien entendu, réessaie en parlant plus près du micro.';
      } else {
        stopOralRecording();
      }
    }, ORAL_RECORD_MAX_MS),
  };
  recorder.start();
  setMicState(true);
  const feedback = $('oralFeedback');
  feedback.className = 'write-feedback hidden';
  feedback.textContent = '';
}

async function submitOralRecording(blob) {
  const item = currentData[currentIndex];
  if (!item) return;
  const feedback = $('oralFeedback');
  const heardEl = $('oralHeard');
  feedback.className = 'write-feedback almost';
  feedback.textContent = 'Analyse…';
  try {
    const wav = await blobToWav(blob);
    const res = await apiFetch('stt', { method: 'POST', body: { audio: await blobToBase64(wav) } });
    if (currentData[currentIndex] !== item) return;
    const text = ((res && res.text) || '').trim();
    if (!text) {
      feedback.className = 'write-feedback wrong';
      feedback.textContent = 'Rien entendu, réessaie en parlant plus près du micro.';
      return;
    }
    heardEl.classList.add('hidden');
    feedback.className = 'write-feedback hidden';
    handleOralResult([text], true);
  } catch (err) {
    if (currentData[currentIndex] !== item) return;
    feedback.className = 'write-feedback wrong';
    feedback.textContent = err.message || 'Transcription impossible.';
  }
}

function toggleListening() {
  if (oralMode === 'record') {
    if (oralRecorder) stopOralRecording();
    else startOralRecording();
    return;
  }
  if (!SpeechRecognitionAPI) return;
  if (isListening) { stopRecognition(); return; }
  if (oralSucceeded && !oralRepeatMode) return;
  if (ttsSupported) speechSynthesis.cancel();

  const rec = new SpeechRecognitionAPI();
  recognition = rec;
  rec.lang = voicePrefs.accent;
  rec.interimResults = true;
  rec.maxAlternatives = 5;
  rec.continuous = false;

  const heardEl = $('oralHeard');
  let gotFinal = false;

  rec.onresult = (event) => {
    const result = event.results[event.results.length - 1];
    heardEl.classList.remove('hidden');
    heardEl.textContent = `Entendu : « ${result[0].transcript} »`;
    if (result.isFinal) {
      gotFinal = true;
      const transcripts = Array.from(result).map(r => r.transcript);
      handleOralResult(transcripts);
    }
  };

  rec.onerror = (event) => {
    const messages = {
      'not-allowed': 'Micro refusé : autoriser l\'accès au micro dans le navigateur.',
      'service-not-allowed': 'Reconnaissance vocale bloquée par le navigateur.',
      'no-speech': 'Rien entendu, réessaie en parlant plus près du micro.',
      'audio-capture': 'Aucun micro détecté.',
      'network': 'Reconnaissance vocale indisponible (connexion requise).',
    };
    if (event.error === 'aborted') return;
    const feedback = $('oralFeedback');
    feedback.className = 'write-feedback wrong';
    feedback.textContent = messages[event.error] || `Erreur de reconnaissance (${event.error}).`;
  };

  rec.onend = () => {
    if (recognition === rec) recognition = null;
    setMicState(false);
    if (!gotFinal) heardEl.classList.toggle('hidden', !heardEl.textContent);
  };

  heardEl.textContent = '';
  heardEl.classList.add('hidden');
  try {
    rec.start();
    setMicState(true);
  } catch {
    setMicState(false);
  }
}

function handleOralResult(transcripts, inlineHeard = false) {
  const item = currentData[currentIndex];
  const rank = { correct: 2, almost: 1, wrong: 0 };
  let best = { status: 'wrong' };
  let bestTranscript = transcripts[0];
  for (const t of transcripts) {
    const r = checkSpokenAnswer(t, item);
    if (rank[r.status] > rank[best.status]) { best = r; bestTranscript = t; }
  }

  const heardEl = $('oralHeard');
  if (inlineHeard) {
    heardEl.classList.add('hidden');
  } else {
    heardEl.classList.remove('hidden');
    heardEl.textContent = `Entendu : « ${bestTranscript} »`;
  }
  // En mode repli (pas de transcription en direct), le mot entendu est intégré au verdict
  const shownHeard = bestTranscript ? bestTranscript.charAt(0).toUpperCase() + bestTranscript.slice(1) : '';
  const prefix = inlineHeard ? `« ${shownHeard} » — ` : '';
  const feedback = $('oralFeedback');
  const card = $('oralQuestionCard');

  if (best.status !== 'wrong') {
    oralSucceeded = true;
    if (oralRepeatMode) {
      feedback.className = 'write-feedback correct';
      feedback.textContent = `${prefix}Bien répété !`;
    } else {
      scoreOral(true);
      revealOralAnswer();
      feedback.className = `write-feedback ${best.status}`;
      feedback.textContent = best.status === 'correct'
        ? `${prefix}${oralTries === 0 ? 'Parfait, compris du premier coup !' : 'Compris !'}`
        : `${prefix}Compris, mais de justesse : compare avec le modèle (« ${best.accepted} »).`;
      $('oralSkipBtn').classList.add('hidden');
      spawnConfetti(card);
      autoSpeak(item.en);
    }
    return;
  }

  oralTries++;
  card.classList.add('shake');
  setTimeout(() => card.classList.remove('shake'), 400);

  if (oralRepeatMode) {
    feedback.className = 'write-feedback wrong';
    feedback.textContent = `${prefix}Pas encore reconnu. Réécoute (2 clics = plus lent) et réessaie.`;
  } else if (oralTries >= ORAL_MAX_TRIES) {
    enterRepeatMode();
    const fb = $('oralFeedback');
    fb.className = 'write-feedback wrong';
    fb.textContent = `${prefix}Pas reconnu après ${ORAL_MAX_TRIES} essais. Écoute le modèle et répète.`;
    autoSpeak(item.en);
  } else {
    feedback.className = 'write-feedback wrong';
    feedback.textContent = `${prefix}Pas reconnu (essai ${oralTries}/${ORAL_MAX_TRIES}). Réessaie.`;
  }
  setMicState(false);
}

function nextOralQuestion() {
  if (!oralScored) return;
  currentIndex++;
  updateScoreBar();
  showOralQuestion();
}

function handleOralKeys(e) {
  if (e.key === 'Enter' && oralScored) {
    e.preventDefault();
    nextOralQuestion();
  } else if (e.key === ' ') {
    e.preventDefault();
    if (SpeechRecognitionAPI) toggleListening();
  }
}
