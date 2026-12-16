// Sailin'glish - tableau de bord et graphiques

const MODE_LABELS = { quiz: 'Quiz', flashcard: 'Flashcards', match: 'Match', write: 'Écriture', oral: 'Oral', phrases: 'Phrases' };
const KNOWN_INTERVAL_DAYS = 21;

function showDashboard() {
  show('menu', false);
  show('dashboard');
  renderDashboard();
}

function closeDashboard() {
  show('dashboard', false);
  show('menu');
  updateMastery();
  updateDailyReviewCount();
}

function renderDashboard() {
  renderSyncSection();

  const now = Date.now();
  let mastered = 0, due = 0, learning = 0, known = 0;
  DATA.forEach(item => {
    const p = progressCache.terms[item.fr];
    if (!p) return; // jamais vu : ni à revoir, ni en cours
    if (isMastered(p)) mastered++;
    if (p.nextReview <= now) due++;
    else if (p.interval >= KNOWN_INTERVAL_DAYS) known++;
    else learning++;
  });

  $('dashMastered').textContent = mastered;
  $('dashStreak').textContent = progressCache.streak.current || 0;
  $('dashSessions').textContent = progressCache.sessions.length;
  $('srsDue').textContent = due;
  $('srsLearning').textContent = learning;
  $('srsKnown').textContent = known;

  const theme = chartTheme();
  drawRadarChart(theme);
  drawHeatmap();
  drawProgressCurve(theme);
  renderSessionList();
  $('userNotes').value = progressCache.notes || '';
}

function saveNotes() {
  progressCache.notes = $('userNotes').value;
  progressCache.notesUpdatedAt = Date.now();
  saveProgress();

  const btn = $('notesSaveBtn');
  btn.classList.add('saved');
  setTimeout(() => btn.classList.remove('saved'), 600);
}

// ===================== OUTILS CANVAS =====================
// Couleurs et police lues dans le CSS pour rester cohérent avec le thème
function chartTheme() {
  const css = getComputedStyle(document.documentElement);
  const v = name => css.getPropertyValue(name).trim();
  return {
    accent: v('--sunflower') || '#d4a373',
    muted: v('--text-muted') || '#8a8279',
    grid: 'rgba(138,130,121,0.2)',
    font: getComputedStyle(document.body).fontFamily,
  };
}

function withAlpha(hex, alpha) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// Prépare un canvas net sur écran haute densité ; dessine ensuite en unités CSS
function setupCanvas(canvas) {
  const w = Number(canvas.dataset.w || canvas.getAttribute('width'));
  const h = Number(canvas.dataset.h || canvas.getAttribute('height'));
  canvas.dataset.w = w;
  canvas.dataset.h = h;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.aspectRatio = `${w} / ${h}`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, W: w, H: h };
}

// ===================== RADAR =====================
function drawRadarChart(theme) {
  const { ctx, W, H } = setupCanvas($('radarCanvas'));
  const cx = W / 2, cy = H / 2;
  const R = Math.min(cx, cy) - 58; // marge pour les libellés
  const cats = Object.keys(CATEGORIES).filter(k => k !== 'all');
  const step = (2 * Math.PI) / cats.length;
  const angle = i => -Math.PI / 2 + i * step;
  const point = (i, r) => [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))];

  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 1;
  [0.25, 0.5, 0.75, 1].forEach(frac => {
    ctx.beginPath();
    ctx.arc(cx, cy, R * frac, 0, 2 * Math.PI);
    ctx.stroke();
  });

  ctx.fillStyle = theme.muted;
  ctx.font = `11px ${theme.font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  cats.forEach((cat, i) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(...point(i, R));
    ctx.stroke();
    ctx.fillText(CATEGORIES[cat].short || CATEGORIES[cat].label, ...point(i, R + 22));
  });

  const pts = cats.map((cat, i) => point(i, R * getMastery(cat) / 100));
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = withAlpha(theme.accent, 0.2);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.accent;
  pts.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 2 * Math.PI);
    ctx.fill();
  });
}

// ===================== HEATMAP (12 semaines) =====================
function drawHeatmap() {
  const dayCounts = {};
  progressCache.sessions.forEach(s => {
    const day = localDateKey(s.date);
    dayCounts[day] = (dayCounts[day] || 0) + 1;
  });

  const totalWeeks = 12;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // Lundi de la semaine d'il y a 12 semaines
  const start = new Date(today);
  start.setDate(start.getDate() - totalWeeks * 7 - ((today.getDay() + 6) % 7));

  const frag = document.createDocumentFragment();
  for (let w = 0; w <= totalWeeks; w++) {
    const week = document.createElement('div');
    week.className = 'heatmap-week';
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      const cell = document.createElement('div');
      cell.className = 'heatmap-cell';
      if (date > today) {
        cell.style.visibility = 'hidden';
      } else {
        const key = localDateKey(date);
        const count = dayCounts[key] || 0;
        if (count) cell.classList.add(`l${Math.min(count, 4)}`);
        cell.title = `${key} : ${count} session(s)`;
      }
      week.appendChild(cell);
    }
    frag.appendChild(week);
  }
  $('heatmapGrid').replaceChildren(frag);
}

// ===================== COURBE DE PROGRESSION =====================
// Nombre cumulé de termes maîtrisés, daté par leur dernière révision
function drawProgressCurve(theme) {
  const { ctx, W, H } = setupCanvas($('progressCanvas'));

  const stamps = Object.values(progressCache.terms)
    .filter(p => isMastered(p) && p.lastSeen)
    .map(p => p.lastSeen)
    .sort((a, b) => a - b);

  if (stamps.length === 0) {
    ctx.fillStyle = theme.muted;
    ctx.font = `14px ${theme.font}`;
    ctx.textAlign = 'center';
    ctx.fillText('Pas encore de données', W / 2, H / 2);
    return;
  }

  const byDay = new Map();
  stamps.forEach((ts, i) => byDay.set(localDateKey(ts), i + 1));
  const points = [...byDay].map(([date, count]) => ({ date, count }));

  const ml = 40, mr = 15, mt = 15, mb = 30;
  const cw = W - ml - mr, ch = H - mt - mb;
  const yMax = Math.ceil(points[points.length - 1].count / 5) * 5 || 5;
  const xOf = i => ml + (points.length > 1 ? (i * cw) / (points.length - 1) : cw / 2);
  const yOf = c => mt + ch - (c / yMax) * ch;

  ctx.lineWidth = 1;
  ctx.strokeStyle = theme.grid;
  ctx.fillStyle = theme.muted;
  ctx.font = `10px ${theme.font}`;
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const y = mt + ch - (i / 4) * ch;
    ctx.beginPath();
    ctx.moveTo(ml, y);
    ctx.lineTo(W - mr, y);
    ctx.stroke();
    ctx.fillText(Math.round((i / 4) * yMax), ml - 6, y + 3);
  }

  const line = new Path2D();
  points.forEach((p, i) => (i ? line.lineTo(xOf(i), yOf(p.count)) : line.moveTo(xOf(i), yOf(p.count))));

  const area = new Path2D(line);
  area.lineTo(xOf(points.length - 1), mt + ch);
  area.lineTo(xOf(0), mt + ch);
  area.closePath();
  ctx.fillStyle = withAlpha(theme.accent, 0.15);
  ctx.fill(area);

  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.stroke(line);

  ctx.fillStyle = theme.accent;
  points.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(xOf(i), yOf(p.count), 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Au plus ~6 dates en abscisse
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'center';
  const labelStep = Math.max(1, Math.floor(points.length / 6));
  points.forEach((p, i) => {
    if (i % labelStep && i !== points.length - 1) return;
    const label = new Date(`${p.date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    ctx.fillText(label, xOf(i), H - 8);
  });
}

// ===================== DERNIÈRES SESSIONS =====================
function categoryLabel(cat) {
  if (cat === 'review') return 'Révision';
  return (CATEGORIES[cat] || PHRASE_CATEGORIES[cat] || { label: cat }).label;
}

function renderSessionList() {
  const container = $('sessionList');
  const sessions = progressCache.sessions.slice(-10).reverse();

  if (sessions.length === 0) {
    container.innerHTML = '<p class="session-empty">Aucune session enregistrée</p>';
    return;
  }

  container.innerHTML = sessions.map(s => {
    const date = new Date(s.date);
    const when = `${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
    const duration = s.duration ? ` · ${Math.floor(s.duration / 60)}m${String(s.duration % 60).padStart(2, '0')}s` : '';
    const level = pct >= 70 ? 'good' : pct >= 40 ? 'mid' : 'bad';
    return `
      <div class="session-item">
        <div>
          <div>${MODE_LABELS[s.mode] || s.mode} · ${categoryLabel(s.cat)}</div>
          <div class="session-meta">${when}${duration}</div>
        </div>
        <div class="session-score ${level}">${pct}%</div>
      </div>`;
  }).join('');
}
