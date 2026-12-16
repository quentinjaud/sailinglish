# Sailinglish — Notes techniques

## Mise à jour déc. 2026 (2) : nettoyage et coach IA
- Front déplacé dans `public/`, `app.js` (2 200 lignes) découpé en `js/utils.js`, `data.js`, `storage.js`, `speech.js`, `coach.js`, `dashboard.js`, `app.js` (scripts classiques, ordre de chargement dans `index.html`).
- Corrections : radar faux quand le mode Phrases était sélectionné, révision du jour qui écrasait le mode/la catégorie du menu, dates (streak, heatmap) en UTC au lieu de l'heure locale, normalisation des apostrophes typographiques inopérante, code mort dans la heatmap, couleurs/police des graphiques hors thème, graphiques flous sur écrans haute densité.
- Révision du jour : termes vus arrivés à échéance + 10 nouveaux termes max (avant : les 187 termes jamais vus comptaient comme « à revoir »).
- Relecture du lexique (source : lexique Glénans Irish Sailing Club, anglais britannique) : erreurs corrigées (nœud de laguis, safran, bordé/œuvres mortes, état de mer, doublons « Head », « Homme à la mer », chavirer/dessaler), termes ajoutés (aide à la flottabilité, sangles de rappel, barres de flèche, nœud d'écoute, pousse/tire la barre), distracteurs du quiz pris dans la même catégorie. Les fiches renommées repartent à zéro dans la progression (clé = libellé français).
- Coach IA : voir `lib/ai.js` et `public/js/coach.js`. L'enregistrement est converti en WAV 16 kHz mono côté navigateur (format accepté par OpenRouter, pas de ffmpeg côté serveur). Historique des notes dans `progress.pronunciation` (synchronisé).

## Mise à jour déc. 2026 : passage en PWA statique
Railway abandonné. L'appli est désormais un site statique hébergé sur GitHub Pages :
- progression dans `localStorage` (clé `sailinglish_progress_<pseudo>`), export/import JSON dans le tableau de bord ;
- `sw.js` : cache réseau d'abord pour les fichiers de l'appli, cache d'abord pour les polices Google ;
- `manifest.webmanifest` + `icons/` : installation sur l'écran d'accueil ;
- `server.js` réduit à un serveur statique de dev ; les routes `/api/*` décrites plus bas n'existent plus.
Les sections suivantes décrivent l'ancienne architecture serveur, conservées pour l'historique.

## Architecture (historique, avant PWA)

### Vanilla JS monofichier
Tout le code client est dans `app.js` (~1200 lignes). Pas de framework, pas de build step, pas de bundler. Le fichier est chargé directement par le navigateur.

**Pourquoi ?** L'app est simple — une SPA avec quelques écrans, pas de routing complexe, pas de composants réutilisables. Un framework ajouterait de la complexité sans bénéfice. Le code reste lisible et modifiable rapidement.

**Limite identifiée** : à ~1200 lignes, le fichier commence à être long. Si on ajoute beaucoup de features (badges, niveaux, mode écriture...), il faudra peut-être découper en modules ES6. Mais pas avant que ça devienne un vrai problème.

### Express minimal
Le serveur fait 3 choses :
1. Servir les fichiers statiques
2. `GET /api/progress/:user` — lire le JSON d'un utilisateur
3. `POST /api/progress/:user` — écrire le JSON d'un utilisateur
4. `GET /api/users` — lister les utilisateurs existants

Pas d'authentification, pas de base de données, pas de session. Les fichiers JSON dans `/data/` sont la "base de données".

**Limite** : pas de protection contre les écritures concurrentes, pas de validation des données, pas d'auth. Acceptable pour un usage personnel/petit groupe. Insuffisant si l'app devait scaler.

### Canvas natif pour les graphiques
Radar chart, heatmap, courbe de progression — tout est dessiné en Canvas 2D natif. Pas de Chart.js, pas de D3.

**Pourquoi ?** Les graphiques sont simples et statiques (pas d'interaction, pas de tooltips). Le code Canvas est plus léger qu'une librairie, et on contrôle exactement le rendu. Le style (couleurs, fonts) est cohérent avec le reste de l'app.

**Limite** : pas de responsive natif sur le canvas (le `max-width: 100%` CSS scale l'image mais pas la résolution). Sur écrans haute densité, le texte peut être un peu flou. Solution possible : multiplier les dimensions canvas par `devicePixelRatio`.

## Persistence

### Client
- `localStorage.sailinglish_user` : pseudo du dernier utilisateur connecté (auto-login)
- `progressCache` en mémoire : objet progress complet pendant la session

### Serveur
- `/data/{username}.json` : un fichier par utilisateur
- Structure : `{ terms: {}, sessions: [], streak: {} }`
- Chaque terme stocke : `correct`, `wrong`, `lastSeen`, `interval`, `ease`, `nextReview`

### Flux de sauvegarde
Le client envoie `progressCache` complet au serveur via `POST /api/progress/:user` après chaque session. C'est du "last write wins" — pas de merge, pas de diff. Simple mais potentiellement destructif en cas d'onglets multiples.

## Points d'attention

### Le fichier `app.js` contient les données
Les termes sont dans `public/js/data.js` sous forme de tableau `DATA`. C'est simple mais ça signifie que :
- Modifier le vocabulaire = modifier le code
- Pas d'import/export possible sans extraire les données
- Si on veut du contenu dynamique (API, fichier externe), il faut refactorer

Pour un import/export, il faudrait au minimum extraire `DATA` dans un `vocabulary.json` chargé au démarrage.

### SRS côté client uniquement
Tout le calcul SRS se fait côté client. Le serveur ne fait que stocker/restituer du JSON brut. Ça signifie que :
- Pas de notifications push possibles (le serveur ne sait pas quand revoir)
- Pas de "révision du jour" sans ouvrir l'app
- Le streak est calculé côté client — un utilisateur pourrait le falsifier

Pour des notifications, il faudrait un cron côté serveur + un système de notification (email, push API, ou intégration externe).

### Pas de PWA
L'app ne fonctionne pas offline. Pas de service worker, pas de manifest. Sur mobile, l'utilisateur doit ouvrir le navigateur à chaque fois.

Pour en faire une PWA :
1. Ajouter `manifest.json` (nom, icônes, couleurs)
2. Ajouter un service worker qui cache les assets statiques
3. La persistence JSON côté serveur complique l'offline — il faudrait un mode localStorage-first avec sync au retour en ligne

### Déploiement
Railway connecté au repo GitHub `quentinjaud/sailinglish`. Chaque push sur `master` déclenche un auto-deploy. Le dossier `/data/` est sur le filesystem Railway — **les données utilisateur sont perdues à chaque redéploiement** si Railway ne persiste pas le volume.

**Action possible** : vérifier si Railway persiste `/data/` entre les deploys. Sinon, migrer vers une vraie base (SQLite fichier, ou un service externe type Supabase/Firebase).

## Évolutions techniques possibles

### Court terme (peu d'effort)
- Extraire `DATA` dans `vocabulary.json`
- Ajouter `devicePixelRatio` aux canvas pour le rendu haute densité
- Ajouter un `.gitignore` pour `/data/` (les données utilisateur ne devraient pas être versionnées)

### Moyen terme
- PWA basique (manifest + service worker pour le cache)
- Mode écriture : input texte + Levenshtein pour la tolérance
- Découper `app.js` en modules si le fichier dépasse ~2000 lignes

### Long terme (si l'app grandit)
- Base de données réelle (SQLite ou Postgres via Railway)
- Auth basique (pour protéger les données et permettre le leaderboard)
- API pour les notifications de rappel
