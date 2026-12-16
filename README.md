# Sailinglish

Apprends le vocabulaire de la voile en anglais.

Hébergée sur un VPS personnel (voir `DEPLOIEMENT.md`). Installable sur téléphone (PWA) : ouvrir l'adresse dans Chrome (Android) puis menu > « Installer l'application », ou dans Safari (iPhone) > Partager > « Sur l'écran d'accueil ».

## Le projet

Sailinglish est une app web d'apprentissage du vocabulaire nautique anglais, pensée pour les francophones qui naviguent en équipage international ou préparent des certifications (RYA, ASA...).

277 termes couvrent 13 catégories : parties du bateau, gréement, allures, manoeuvres, noeuds, météo, port & mouillage, sécurité, vie à bord, navigation, balisage & feux (IALA région A), météo marine (vocabulaire du bulletin BBC / Met Office), commandes d'encadrement.

## Fonctionnalités

### Modes de jeu
- **Quiz** : QCM à 4 choix avec distracteurs intelligents (faux-amis sémantiques)
- **Flashcards** : retourne la carte, auto-révision des termes non maîtrisés
- **Match** : associe les paires français-anglais par groupes de 6
- **Écriture** : tape la traduction anglaise de mémoire (fuzzy matching, tolérance typos)
- **Oral** : dis le terme en anglais, vérifié par reconnaissance vocale (Chrome/Safari ; auto-évaluation ailleurs)
- **Phrases** : traduis des consignes de mono complètes (39 phrases dont des extraits de bulletin météo BBC, matching par mots-clés + fuzzy mot-à-mot)
- **Révision du jour** : session automatique avec les termes à revoir (SRS)

### Apprentissage
- **Coach IA de prononciation** : un modèle audio (OpenRouter) écoute l'enregistrement et donne une note, ce qu'il a entendu et des conseils d'articulation en français ; fiches « Comment prononcer ? » (API, accent tonique, pièges pour francophone), le tout via OpenRouter
- **Prononciation** : écoute de chaque terme (voix UK ou US, lecture auto optionnelle, 2e clic = lecture lente)
- **Spaced Repetition (SM-2)** : intervalles croissants pour les termes maîtrisés, révision rapprochée pour les erreurs
- **Confusers** : les distracteurs du quiz sont choisis parmi les termes proches (Bow/Stern, Luff/Leech/Foot, Tacking/Jibing...) pour un apprentissage plus exigeant
- **Hints** : indices contextuels optionnels sur ~60% des termes

### Dashboard
- Stats globales : termes maîtrisés, streak, sessions jouées
- Radar chart de maîtrise par catégorie
- Heatmap d'activité (12 semaines, style GitHub)
- Courbe de progression temporelle
- Historique des 10 dernières sessions

### UX
- Raccourcis clavier : 1-4 (quiz), espace/flèches (flashcards)
- Animations : confetti (bonne réponse), shake (erreur), pulse, fade
- Multi-pseudo sur un même appareil, progression enregistrée localement
- Export / import de la progression (fichier JSON) depuis le tableau de bord
- PWA : installable, fonctionne hors ligne (sauf le mode Oral, qui a besoin du réseau)
- Thème sombre, responsive, police accessible (Atkinson Hyperlegible)

## Stack technique

- **Frontend** : HTML + CSS + vanilla JS sans build, dans `public/` (`js/` découpé par thème : données, stockage, voix, coach IA, tableau de bord, jeu)
- **Backend** : `server.js` (Express) sert la PWA et synchronise la progression sur disque (optionnel, jeton `SYNC_TOKEN`). Déploiement VPS : voir `DEPLOIEMENT.md`
- **Persistence** : `localStorage` du navigateur (hors ligne), synchro serveur avec fusion (`progress-merge.js`), export/import JSON
- **Hors ligne** : service worker (`sw.js`) + `manifest.webmanifest`
- **Audio** : Web Speech API (synthèse + reconnaissance vocale), MediaRecorder + conversion WAV 16 kHz pour le coach IA
- **IA** : `lib/ai.js` côté serveur, 100 % OpenRouter
- **Graphiques** : Canvas HTML5 natif
- **Déploiement** : VPS (recommandé, avec synchro) ou GitHub Pages (sans synchro)

## Lancer en local

```bash
npm install
SYNC_TOKEN=dev npm start   # sans SYNC_TOKEN : ni synchro ni IA
# IA : ajouter OPENROUTER_API_KEY=...
# -> http://localhost:3000
```

## Audios de prononciation

Les audios précâblés (voix neurales `en-GB-SoniaNeural` et `en-US-GuyNeural`) sont dans `public/audio/<accent>/` et nommés par un hash du texte parlé. Pour les régénérer après modification de `data.js` :

```bash
node scripts/generate-audio.mjs            # génère les fichiers manquants
node scripts/generate-audio.mjs --force    # tout régénérer
```

Le script nécessite `edge-tts` dans le PATH. L'appli utilise ces mp3 en priorité et ne retombe sur la synthèse du navigateur que si un fichier manque.

## Licence

Projet personnel.
