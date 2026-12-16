// Sailin'glish - utilitaires partagés
const $ = (id) => document.getElementById(id);

function show(el, visible = true) {
  (typeof el === 'string' ? $(el) : el).classList.toggle('hidden', !visible);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Date locale AAAA-MM-JJ (fuseau de l'appareil, pas UTC)
function localDateKey(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Retire les précisions entre parenthèses : "Fixed light (F)" -> "Fixed light"
function withoutParens(text) {
  return text.replace(/\s*\([^)]*\)/g, '').trim();
}

// Réponses acceptées : chaque alternative "A / B", avec et sans sa précision entre parenthèses
function answerVariants(en) {
  return en.split(' / ').map(s => s.trim()).flatMap(a => {
    const bare = withoutParens(a);
    return bare && bare !== a ? [a, bare] : [a];
  });
}

function normalizeAnswer(str) {
  return str
    .toLowerCase()
    .trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u02bc`]/g, "'")
    .replace(/\s+/g, ' ');
}

// Forme canonique approximative : « to tack » == « tacking », « reef » == « reefing ».
// Accepte les variantes infinitif / gérond / pluriel d'une traduction.
function stemAnswer(str) {
  return normalizeAnswer(str)
    .replace(/^to\s+/, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/).filter(Boolean)
    .map(w => {
      if (w.length > 4 && w.endsWith('ing')) {
        let s = w.slice(0, -3);
        if (s.length > 2 && /([b-df-hj-np-tv-z])\1$/.test(s)) s = s.slice(0, -1); // running -> run
        return s;
      }
      if (w.length > 3 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
      if (w.length > 3 && w.endsWith('ed')) return w.slice(0, -2);
      if (w.length > 2 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
      return w;
    })
    .map(w => (w.length > 3 && w.endsWith('e') ? w.slice(0, -1) : w))
    .join(' ');
}

// Distance d'édition, deux lignes seulement en mémoire
function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  let curr = new Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      curr[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1]
        : 1 + Math.min(prev[j], curr[j - 1], prev[j - 1]);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}
