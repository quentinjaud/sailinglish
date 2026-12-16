// Fusion de deux progressions Sailinglish (navigateur + serveur).
// Utilisé côté client (window.mergeProgress) et côté serveur (require).
// Règles :
// - terme : on garde la version vue le plus récemment (lastSeen)
// - sessions : union, dédoublonnée par date + mode, triée, 100 max
// - streak : celle dont lastDate est la plus récente, best = max
// - notes : la plus récemment modifiée (notesUpdatedAt)
// - pronunciation (historique du coach IA) : par terme, l'entrée la plus récente (lastAt)
(function (root) {
  // Fusion clé par clé : garde l'entrée dont le champ date est le plus récent
  function mergeByDate(a, b, dateField) {
    const out = Object.assign({}, a);
    Object.keys(b || {}).forEach((k) => {
      const ea = out[k];
      const eb = b[k];
      if (!ea || ((eb && eb[dateField]) || 0) > ((ea && ea[dateField]) || 0)) out[k] = eb;
    });
    return out;
  }

  function mergeSessions(a, b) {
    const seen = new Map();
    [].concat(a || [], b || []).forEach((s) => {
      if (s && s.date) seen.set(s.date + '|' + s.mode, s);
    });
    return Array.from(seen.values())
      .sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0))
      .slice(-100);
  }

  function mergeStreak(a, b) {
    a = a || { current: 0, best: 0, lastDate: null };
    b = b || { current: 0, best: 0, lastDate: null };
    const newer = (b.lastDate || '') > (a.lastDate || '') ? b : a;
    return {
      current: newer.current || 0,
      best: Math.max(a.best || 0, b.best || 0),
      lastDate: newer.lastDate || null,
    };
  }

  function mergeProgress(a, b) {
    a = a || {};
    b = b || {};
    const notesFromB = (b.notesUpdatedAt || 0) > (a.notesUpdatedAt || 0);
    return {
      terms: mergeByDate(a.terms, b.terms, 'lastSeen'),
      pronunciation: mergeByDate(a.pronunciation, b.pronunciation, 'lastAt'),
      sessions: mergeSessions(a.sessions, b.sessions),
      streak: mergeStreak(a.streak, b.streak),
      notes: notesFromB ? (b.notes || '') : (a.notes || b.notes || ''),
      notesUpdatedAt: Math.max(a.notesUpdatedAt || 0, b.notesUpdatedAt || 0),
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { mergeProgress };
  else root.mergeProgress = mergeProgress;
})(typeof self !== 'undefined' ? self : this);
