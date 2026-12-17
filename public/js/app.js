// Sailin'glish - modes de jeu, menu, raccourcis, démarrage
// ===================== STATE =====================
let selectedMode = null;   // choix dans le menu
let selectedCat = null;
let gameMode = null;       // partie en cours (peut différer du menu : révision du jour)
let gameCat = null;
let lastGame = null;       // { mode, cat } de la dernière partie, pour « Rejouer »
let currentData = [];
let currentIndex = 0;
let goodCount = 0;
let badCount = 0;
let answered = false;

// Flashcard state
let flashcardDeck = [];
let reviewDeck = [];
let cardFlipped = false;
let cardTransitioning = false;

// Match state
let matchItems = [];
let matchRound = 0;
let matchSelectedFr = null;
let matchSelectedEn = null;
let matchPairsLeft = 0;

// Write state
let writeAnswered = false;

// ===================== INIT =====================
function initCatChips(forPhrases) {
  const container = $('catChips');
  container.innerHTML = '';
  const cats = forPhrases ? PHRASE_CATEGORIES : CATEGORIES;
  const source = forPhrases ? PHRASES : DATA;
  Object.keys(cats).forEach(key => {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.dataset.cat = key;
    const count = key === 'all' ? source.length : source.filter(d => d.cat === key).length;
    btn.textContent = `${cats[key].label} (${count})`;
    btn.onclick = () => selectCategory(key);
    container.appendChild(btn);
  });
}

// ===================== MENU =====================
function selectMode(mode) {
  const wasPhrases = selectedMode === 'phrases';
  const isPhrases = mode === 'phrases';
  selectedMode = mode;
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  if (wasPhrases !== isPhrases) {
    selectedCat = null;
    initCatChips(isPhrases);
    updateMastery();
  }
  updateStartBtn();
}

function selectCategory(cat) {
  selectedCat = cat;
  document.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('active', b.dataset.cat === cat));
  updateStartBtn();
  updateMastery();
}

function updateStartBtn() {
  $('startBtn').disabled = !(selectedMode && selectedCat);
}

function updateMastery() {
  const section = $('masterySection');
  if (!selectedCat) { section.classList.add('hidden'); return; }
  const pct = getMastery(selectedCat, selectedMode === 'phrases' ? PHRASES : DATA);
  section.classList.remove('hidden');
  $('masteryLabel').textContent = `${pct} % maîtrisé`;
  $('masteryFill').style.width = `${pct}%`;
}

// ===================== GAME START =====================
function startGame() {
  const inCat = d => selectedCat === 'all' || d.cat === selectedCat;
  const items = selectedMode === 'phrases'
    ? shuffle(PHRASES.filter(inCat))
    : selectedCat === 'all'
      ? pickAcrossCategories(DATA, MAX_QUIZ_SIZE)
      : sortByWeakness(DATA.filter(inCat)).slice(0, MAX_QUIZ_SIZE);
  launchGame(items, selectedMode, selectedCat);
}

function startDailyReview() {
  const items = getDailyReviewItems();
  if (items.length === 0) {
    const msg = $('dailyReviewMsg');
    show(msg);
    setTimeout(() => show(msg, false), 3000);
    return;
  }
  launchGame(items, 'quiz', 'review');
}

function updateDailyReviewCount() {
  const count = getDailyReviewItems().length;
  $('dailyReviewCount').textContent = count > 0 ? count : '';
}

const MODE_AREAS = { quiz: 'quizArea', flashcard: 'flashcardArea', match: 'matchArea', write: 'writeArea', phrases: 'writeArea', oral: 'oralArea' };

function launchGame(items, mode, cat) {
  gameMode = mode;
  gameCat = cat;
  lastGame = { mode, cat };
  currentData = items;
  currentIndex = 0;
  goodCount = 0;
  badCount = 0;
  sessionStartTime = Date.now();

  show('menu', false);
  show('endScreen', false);
  show('game');
  new Set(Object.values(MODE_AREAS)).forEach(id => show(id, id === MODE_AREAS[mode]));
  updateScoreBar();

  if (mode === 'quiz') {
    showQuestion();
  } else if (mode === 'flashcard') {
    flashcardDeck = [...currentData];
    reviewDeck = [];
    showFlashcard();
  } else if (mode === 'match') {
    matchRound = 0;
    startMatchRound();
  } else if (mode === 'write' || mode === 'phrases') {
    $('writeLabel').textContent = mode === 'phrases' ? 'Traduis cette consigne :' : 'Comment dit-on en anglais :';
    showWriteQuestion();
  } else if (mode === 'oral') {
    showOralQuestion();
  }
}

// ===================== QUIZ =====================
function showQuestion() {
  if (currentIndex >= currentData.length) { endGame(); return; }

  answered = false;
  const item = currentData[currentIndex];

  $('questionText').textContent = item.fr;
  const hintEl = $('questionHint');
  if (item.hint) {
    hintEl.textContent = item.hint;
    hintEl.classList.remove('hidden');
  } else {
    hintEl.classList.add('hidden');
  }

  // Generate 4 options (1 correct + 3 distractors, preferring confusers)
  const distractors = [];
  if (item.confusers && item.confusers.length > 0) {
    const shuffledConfusers = [...item.confusers];
    shuffle(shuffledConfusers);
    shuffledConfusers.forEach(c => {
      if (distractors.length < 3 && c !== item.en) distractors.push(c);
    });
  }
  if (distractors.length < 3) {
    // Même catégorie d'abord : évite de mélanger « Lofer » (manœuvre) et « Lofe ! » (commande),
    // deux bonnes réponses possibles. Les autres catégories ne servent qu'en complément.
    const candidates = d => d.en !== item.en && !distractors.includes(d.en);
    const sameCat = shuffle(DATA.filter(d => d.cat === item.cat && candidates(d)));
    const others = shuffle(DATA.filter(d => d.cat !== item.cat && d.cat !== 'commands' && item.cat !== 'commands' && candidates(d)));
    [...sameCat, ...others].forEach(d => { if (distractors.length < 3) distractors.push(d.en); });
  }
  const options = [item.en, ...distractors];
  shuffle(options);

  const grid = $('optionsGrid');
  grid.innerHTML = '';
  options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.dataset.key = i + 1;
    btn.textContent = opt;
    btn.onclick = () => answered ? speak(opt, { manual: true }) : answerQuiz(btn, opt, item.en);
    grid.appendChild(btn);
  });

  $('nextBtn').classList.add('hidden');
  $('quizAudioHint').classList.add('hidden');
  const explain = $('quizExplain');
  explain.className = 'quiz-explain hidden';
  explain.textContent = '';
}

function answerQuiz(btn, selected, correct) {
  if (answered) return;
  answered = true;

  const item = currentData[currentIndex];
  const isCorrect = selected === correct;
  const explain = $('quizExplain');
  if (isCorrect) {
    goodCount++;
    btn.classList.add('correct');
    spawnConfetti(btn);
    explain.textContent = `Bonne réponse : ${correct}`;
    explain.className = 'quiz-explain correct';
  } else {
    badCount++;
    btn.classList.add('wrong');
    const qCard = document.querySelector('.question-card');
    qCard.classList.add('shake');
    setTimeout(() => qCard.classList.remove('shake'), 400);
    document.querySelectorAll('.option-btn').forEach(b => {
      if (b.textContent === correct) b.classList.add('correct');
    });
    const wrongItem = DATA.find(d => d.en === selected);
    explain.textContent = wrongItem
      ? `« ${selected} » = ${wrongItem.fr}. La bonne réponse était « ${correct} ».`
      : `La bonne réponse était « ${correct} ».`;
    explain.className = 'quiz-explain wrong';
  }
  recordAnswer(item.fr, isCorrect);

  document.querySelectorAll('.option-btn').forEach(b => b.classList.add('disabled'));
  currentIndex++;
  updateScoreBar();
  $('nextBtn').classList.remove('hidden');
  if (ttsSupported) {
    $('quizAudioHint').classList.remove('hidden');
    autoSpeak(correct);
  }
}

function nextQuestion() {
  showQuestion();
}

// Rejouer depuis l'écran de fin : relance la même config que la partie terminée
function replayLastGame() {
  if (!lastGame) return backToMenu();
  if (lastGame.cat === 'review') return startDailyReview();
  selectMode(lastGame.mode);
  selectCategory(lastGame.cat);
  startGame();
}

// CTA du tableau de bord quand aucune donnée : première session quiz sur tout le vocabulaire
function startFirstQuiz() {
  closeDashboard();
  selectMode('quiz');
  selectCategory('all');
  startGame();
}

// ===================== FLASHCARD =====================
function showFlashcard() {
  if (flashcardDeck.length === 0) {
    if (reviewDeck.length > 0) {
      flashcardDeck = [...reviewDeck];
      shuffle(flashcardDeck);
      reviewDeck = [];
    } else {
      endGame();
      return;
    }
  }

  const card = $('flashcard');
  const wasFlipped = cardFlipped;
  cardFlipped = false;
  cardTransitioning = true;

  function loadNextContent() {
    const item = flashcardDeck[0];
    $('cardFront').textContent = item.fr;
    $('cardBack').textContent = item.en;

    const hintEl = $('cardHint');
    if (item.hint) {
      hintEl.textContent = item.hint;
      hintEl.classList.remove('hidden');
    } else {
      hintEl.classList.add('hidden');
    }

    const remaining = flashcardDeck.length + reviewDeck.length;
    $('flashcardProgress').textContent =
      `${goodCount} maîtrisé(s) · ${remaining} restante(s) · ${reviewDeck.length} à revoir`;
    cardTransitioning = false;
  }

  if (wasFlipped) {
    card.classList.remove('flipped');
    setTimeout(loadNextContent, 520);
  } else {
    loadNextContent();
  }
}

function flipCard() {
  if (cardTransitioning) return;
  cardFlipped = !cardFlipped;
  $('flashcard').classList.toggle('flipped', cardFlipped);
  if (cardFlipped && flashcardDeck[0]) autoSpeak(flashcardDeck[0].en);
}

function speakCurrentCard() {
  if (flashcardDeck[0]) speak(flashcardDeck[0].en, { manual: true });
}

function flashcardAnswer(knew) {
  if (cardTransitioning) return;
  const item = flashcardDeck.shift();
  if (knew) {
    goodCount++;
  } else {
    badCount++;
    reviewDeck.push(item);
  }
  recordAnswer(item.fr, knew);
  currentIndex++;
  updateScoreBar();
  showFlashcard();
}

// ===================== MATCH =====================
const MATCH_SIZE = 6;

function startMatchRound() {
  const start = matchRound * MATCH_SIZE;
  if (start >= currentData.length) { endGame(); return; }

  matchItems = currentData.slice(start, start + MATCH_SIZE);
  matchPairsLeft = matchItems.length;
  matchSelectedFr = null;
  matchSelectedEn = null;

  const colFr = $('matchColFr');
  const colEn = $('matchColEn');
  colFr.innerHTML = '';
  colEn.innerHTML = '';

  // Shuffle EN column independently
  const shuffledEn = shuffle([...matchItems]);

  matchItems.forEach((item, i) => {
    const cardFr = document.createElement('div');
    cardFr.className = 'match-card';
    cardFr.textContent = item.fr;
    cardFr.dataset.fr = item.fr;
    cardFr.onclick = () => selectMatchFr(cardFr);
    colFr.appendChild(cardFr);
  });

  shuffledEn.forEach((item, i) => {
    const cardEn = document.createElement('div');
    cardEn.className = 'match-card';
    cardEn.textContent = item.en;
    cardEn.dataset.en = item.en;
    cardEn.dataset.fr = item.fr; // the correct FR match
    cardEn.onclick = () => selectMatchEn(cardEn);
    colEn.appendChild(cardEn);
  });

  $('matchInfo').textContent =
    `Paires ${start + 1} à ${Math.min(start + MATCH_SIZE, currentData.length)} sur ${currentData.length}`;
}

function selectMatchFr(card) {
  if (card.classList.contains('matched')) return;
  // Deselect previous
  document.querySelectorAll('#matchColFr .match-card.selected').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  matchSelectedFr = card;
  tryMatch();
}

function selectMatchEn(card) {
  if (card.classList.contains('matched')) return;
  document.querySelectorAll('#matchColEn .match-card.selected').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  matchSelectedEn = card;
  tryMatch();
}

function tryMatch() {
  if (!matchSelectedFr || !matchSelectedEn) return;

  const frText = matchSelectedFr.dataset.fr;
  const correctFr = matchSelectedEn.dataset.fr;

  if (frText === correctFr) {
    // Correct match
    matchSelectedFr.classList.remove('selected');
    matchSelectedEn.classList.remove('selected');
    matchSelectedFr.classList.add('matched');
    matchSelectedEn.classList.add('matched');
    goodCount++;
    recordAnswer(frText, true);
    autoSpeak(matchSelectedEn.dataset.en);
    currentIndex++;
    matchPairsLeft--;
    updateScoreBar();

    if (matchPairsLeft === 0) {
      matchRound++;
      setTimeout(() => startMatchRound(), 600);
    }
  } else {
    // Wrong match
    badCount++;
    recordAnswer(frText, false);
    currentIndex++;
    updateScoreBar();

    const fr = matchSelectedFr;
    const en = matchSelectedEn;
    fr.classList.add('wrong-flash');
    en.classList.add('wrong-flash');
    fr.classList.remove('selected');
    en.classList.remove('selected');

    setTimeout(() => {
      fr.classList.remove('wrong-flash');
      en.classList.remove('wrong-flash');
    }, 500);
  }

  matchSelectedFr = null;
  matchSelectedEn = null;
}

// ===================== SCORE & END =====================
function updateScoreBar() {
  $('goodScore').textContent = '✓ ' + goodCount;
  $('badScore').textContent = '✗ ' + badCount;
  $('totalScore').textContent = currentIndex + ' / ' + currentData.length;
}

function endGame() {
  stopRecognition();
  stopCoachRecording(true);
  $('game').classList.add('hidden');
  $('endScreen').classList.remove('hidden');

  recordSession(gameMode, gameCat, goodCount, badCount, currentData.length);

  const pct = currentData.length > 0 ? Math.round((goodCount / currentData.length) * 100) : 0;
  $('endStats').innerHTML =
    `<span class="good">✓ ${goodCount} bonne(s)</span><br>` +
    `<span class="bad">✗ ${badCount} erreur(s)</span><br>` +
    `Score : <strong>${pct}%</strong>`;
}

function backToMenu() {
  stopAudio();
  stopCoachRecording(true);
  $('game').classList.add('hidden');
  $('endScreen').classList.add('hidden');
  $('menu').classList.remove('hidden');
  updateMastery();
  updateDailyReviewCount();
}

// ===================== WRITE MODE =====================
function checkWriteAnswer(userInput, correctEn, item) {
  const userNorm = normalizeAnswer(userInput);
  const alternatives = answerVariants(correctEn);

  // Pass 1: exact match after normalization
  for (const alt of alternatives) {
    const altNorm = normalizeAnswer(alt);
    if (userNorm === altNorm) return { status: 'correct', accepted: alt };
  }

  // Pass 2: Levenshtein on full string (typos)
  for (const alt of alternatives) {
    const altNorm = normalizeAnswer(alt);
    const dist = levenshtein(userNorm, altNorm);
    const maxDist = altNorm.length <= 5 ? 1 : altNorm.length <= 20 ? 2 : Math.min(Math.floor(altNorm.length * 0.15), 6);
    if (dist <= maxDist) return { status: 'almost', accepted: alt };
  }

  // Pass 2b: même forme grammaticale (« to tack » == « tacking », « reef » == « reefing »)
  const userStem = stemAnswer(userInput);
  if (userStem) {
    for (const alt of alternatives) {
      if (userStem === stemAnswer(alt)) return { status: 'correct', accepted: alt };
    }
  }

  // Pass 3: keywords check (phrases with keywords field)
  if (item && item.keywords) {
    const userCompact = userNorm.replace(/\s+/g, '');
    const found = item.keywords.filter(kw => {
      const kwNorm = normalizeAnswer(kw);
      // Check both normal and compacted (lifejacket vs life jacket)
      if (userNorm.includes(kwNorm)) return true;
      if (userCompact.includes(kwNorm.replace(/\s+/g, ''))) return true;
      // Fuzzy: check each keyword word individually
      const kwWords = kwNorm.split(' ');
      return kwWords.every(w => userNorm.split(' ').some(uw => levenshtein(uw, w) <= 1));
    });
    if (found.length === item.keywords.length) return { status: 'almost', accepted: correctEn };
  }

  // Pass 4: word-by-word fuzzy matching (for longer texts)
  if (userNorm.length > 15) {
    const best = wordMatchScore(userNorm, alternatives);
    if (best.score >= 0.6) return { status: 'almost', accepted: best.accepted };
  }

  return { status: 'wrong' };
}

function wordMatchScore(userNorm, alternatives) {
  const STOP_WORDS = new Set(["a", "an", "the", "is", "are", "was", "were", "to", "of", "in", "on", "at", "it", "we", "you", "i", "do", "be", "and", "or", "but", "for", "not", "so", "if", "by", "up"]);
  const userWords = userNorm.replace(/[.,!?;:'"()]/g, '').split(' ').filter(w => w && !STOP_WORDS.has(w));

  let bestScore = 0;
  let bestAlt = alternatives[0];

  for (const alt of alternatives) {
    const altNorm = normalizeAnswer(alt);
    const altWords = altNorm.replace(/[.,!?;:'"()]/g, '').split(' ').filter(w => w && !STOP_WORDS.has(w));
    if (altWords.length === 0) continue;

    let matched = 0;
    const usedIndices = new Set();
    for (const aw of altWords) {
      let bestDist = Infinity;
      let bestIdx = -1;
      for (let i = 0; i < userWords.length; i++) {
        if (usedIndices.has(i)) continue;
        const d = levenshtein(aw, userWords[i]);
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      }
      const threshold = aw.length <= 4 ? 1 : 2;
      if (bestDist <= threshold && bestIdx >= 0) {
        matched++;
        usedIndices.add(bestIdx);
      }
    }
    const score = matched / altWords.length;
    if (score > bestScore) { bestScore = score; bestAlt = alt; }
  }

  return { score: bestScore, accepted: bestAlt };
}

function showWriteQuestion() {
  if (currentIndex >= currentData.length) { endGame(); return; }

  writeAnswered = false;
  const item = currentData[currentIndex];

  $('writeQuestionText').textContent = item.fr;
  const hintEl = $('writeQuestionHint');
  if (item.hint) {
    hintEl.textContent = item.hint;
    hintEl.classList.remove('hidden');
  } else {
    hintEl.classList.add('hidden');
  }

  const input = $('writeInput');
  input.value = '';
  input.disabled = false;
  input.className = 'write-input';
  input.focus();

  $('writeSubmitBtn').disabled = false;
  $('writeFeedback').classList.add('hidden');
  $('writeFeedback').className = 'write-feedback hidden';
  $('writeNextBtn').classList.add('hidden');
  $('writeSpeakBtn').classList.add('hidden');
  writeCoach._kind = gameMode === 'phrases' ? 'phrase' : 'term';
  resetCoachPanel(writeCoach, false);
  $('writeProgress').textContent =
    `${currentIndex + 1} / ${currentData.length}`;
}

function submitWriteAnswer() {
  if (writeAnswered) return;

  const input = $('writeInput');
  const userAnswer = input.value.trim();
  if (!userAnswer) return;

  writeAnswered = true;
  input.disabled = true;
  $('writeSubmitBtn').disabled = true;

  const item = currentData[currentIndex];
  const result = checkWriteAnswer(userAnswer, item.en, item);

  const feedback = $('writeFeedback');
  feedback.classList.remove('hidden');

  if (result.status === 'correct') {
    goodCount++;
    input.classList.add('correct');
    feedback.className = 'write-feedback correct';
    feedback.textContent = 'Correct !';
    spawnConfetti(input);
    recordAnswer(item.fr, true);
  } else if (result.status === 'almost') {
    goodCount++;
    input.classList.add('almost');
    feedback.className = 'write-feedback almost';
    feedback.textContent = `Presque ! Tu as écrit « ${userAnswer} », la réponse exacte est « ${result.accepted} »`;
    recordAnswer(item.fr, true);
  } else {
    badCount++;
    input.classList.add('wrong');
    feedback.className = 'write-feedback wrong';
    feedback.textContent = `La bonne réponse : ${item.en}`;
    const qCard = $('writeQuestionCard');
    qCard.classList.add('shake');
    setTimeout(() => qCard.classList.remove('shake'), 400);
    recordAnswer(item.fr, false);
  }

  currentIndex++;
  updateScoreBar();
  $('writeNextBtn').classList.remove('hidden');
  if (ttsSupported) {
    $('writeSpeakBtn').classList.remove('hidden');
    autoSpeak(item.en);
  }
  resetCoachPanel(writeCoach);
}

function speakWriteAnswer() {
  const item = currentData[currentIndex - 1];
  if (item) speak(item.en, { manual: true });
}

function nextWriteQuestion() {
  showWriteQuestion();
}

function handleWriteKeys(e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    if (!writeAnswered) {
      submitWriteAnswer();
    } else {
      nextWriteQuestion();
    }
  }
}

// ===================== CONFETTI =====================
function spawnConfetti(anchorEl) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = anchorEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = ['#f2c12e', '#6bbf59', '#e05a4f', '#4fc3f7', '#ab47bc'];
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-particle';
    el.style.left = cx + 'px';
    el.style.top = cy + 'px';
    el.style.background = colors[i % colors.length];
    el.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px');
    el.style.setProperty('--dy', (Math.random() - 0.5) * 160 + 'px');
    el.style.setProperty('--rot', Math.random() * 720 - 360 + 'deg');
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

// ===================== KEYBOARD SHORTCUTS =====================

function handleKeyboard(e) {
  // Only act when game screen is visible
  if ($('game').classList.contains('hidden')) return;

  // Quiz mode
  if (!$('quizArea').classList.contains('hidden')) {
    handleQuizKeys(e);
  }
  // Flashcard mode
  else if (!$('flashcardArea').classList.contains('hidden')) {
    handleFlashcardKeys(e);
  }
  // Write mode
  else if (!$('writeArea').classList.contains('hidden')) {
    handleWriteKeys(e);
  }
  // Oral mode
  else if (!$('oralArea').classList.contains('hidden')) {
    handleOralKeys(e);
  }
}

function handleQuizKeys(e) {
  const key = e.key;
  if (!answered && key >= '1' && key <= '4') {
    const btns = document.querySelectorAll('#optionsGrid .option-btn');
    const idx = parseInt(key) - 1;
    if (btns[idx]) btns[idx].click();
  } else if (answered && (key === 'Enter' || key === ' ')) {
    e.preventDefault();
    nextQuestion();
  }
}

function handleFlashcardKeys(e) {
  const key = e.key;
  if (key === ' ') {
    e.preventDefault();
    flipCard();
  } else if (cardFlipped && key === 'ArrowRight') {
    flashcardAnswer(true);
  } else if (cardFlipped && key === 'ArrowLeft') {
    flashcardAnswer(false);
  }
}


// ===================== DÉMARRAGE =====================
// Panneaux du coach IA (cachés si le serveur n'a pas l'IA configurée)
const oralCoach = createCoachPanel(() => currentData[currentIndex], 'term');
$('oralArea').insertBefore(oralCoach, $('oralNextBtn'));
const writeCoach = createCoachPanel(() => currentData[currentIndex - 1], 'term');
$('writeArea').insertBefore(writeCoach, $('writeNextBtn'));

initCatChips();
renderVoicePrefs();
$('loginInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') login();
});
document.addEventListener('keydown', handleKeyboard);
autoLogin();
