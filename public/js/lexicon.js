// Sailin'glish - lexique consultable : recherche FR/EN, filtre catégorie, écoute
let lexCat = 'all';
let lexQuery = '';

function showLexicon() {
  show('menu', false);
  show('lexicon');
  lexCat = 'all';
  lexQuery = '';
  $('lexSearch').value = '';
  renderLexCats();
  renderLexList();
}

function closeLexicon() {
  show('lexicon', false);
  show('menu');
  updateMastery();
  updateDailyReviewCount();
}

function renderLexCats() {
  const wrap = $('lexCats');
  wrap.innerHTML = '';
  const cats = [{ key: 'all', label: 'Tout', count: DATA.length }]
    .concat(Object.keys(CATEGORIES).filter(k => k !== 'all').map(k => ({
      key: k,
      label: CATEGORIES[k].label,
      count: DATA.filter(d => d.cat === k).length,
    })));
  cats.forEach(c => {
    const b = document.createElement('button');
    b.className = 'btn' + (lexCat === c.key ? ' active' : '');
    b.type = 'button';
    b.textContent = `${c.label} (${c.count})`;
    b.onclick = () => { lexCat = c.key; renderLexCats(); renderLexList(); };
    wrap.appendChild(b);
  });
}

function renderLexList() {
  const q = normalizeAnswer(lexQuery || '');
  const items = DATA.filter(d => {
    if (lexCat !== 'all' && d.cat !== lexCat) return false;
    if (!q) return true;
    return normalizeAnswer(d.fr).includes(q)
      || normalizeAnswer(d.en).includes(q)
      || normalizeAnswer(d.hint || '').includes(q);
  });

  $('lexCount').textContent = `${items.length} terme${items.length > 1 ? 's' : ''}`;
  const list = $('lexList');
  if (!items.length) {
    list.innerHTML = '<p class="session-empty">Aucun terme trouvé.</p>';
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach(d => {
    const row = document.createElement('div');
    row.className = 'lex-row';

    const info = document.createElement('div');
    info.className = 'lex-info';
    const fr = document.createElement('div');
    fr.className = 'lex-fr';
    fr.textContent = d.fr;
    const en = document.createElement('div');
    en.className = 'lex-en';
    en.textContent = d.en;
    info.append(fr, en);
    if (d.hint) {
      const hint = document.createElement('div');
      hint.className = 'lex-hint';
      hint.textContent = d.hint;
      info.appendChild(hint);
    }

    const btn = document.createElement('button');
    btn.className = 'lex-speak';
    btn.type = 'button';
    btn.textContent = '🔊';
    btn.title = 'Écouter';
    btn.setAttribute('aria-label', `Écouter ${d.en}`);
    btn.onclick = () => speak(d.en, { manual: true });

    row.append(info, btn);
    frag.appendChild(row);
  });
  list.replaceChildren(frag);
}

if ($('lexSearch')) {
  $('lexSearch').addEventListener('input', e => {
    lexQuery = e.target.value;
    renderLexList();
  });
}
