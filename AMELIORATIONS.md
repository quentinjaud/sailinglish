# Sailinglish — Pistes d'amélioration

## 1. Enrichir les données trackées
- [x] **Historique des sessions** : stocker date, mode, catégorie, score de chaque session
- [x] **Streak** (série de jours consécutifs) : encourager la régularité
- [x] **Intervalles de spaced repetition** : stocker nextReview, interval, ease par terme

## 2. Spaced Repetition (SRS)
- [x] **Algorithme SM-2 simplifié** : intervalles croissants pour les termes maîtrisés, révision rapprochée pour les erreurs
- [x] **Mode "Révision du jour"** : session automatique avec uniquement les termes à revoir aujourd'hui
- [ ] **Notification de rappel** : rappeler à l'utilisateur qu'il a des termes à revoir

## 3. Dashboard utilisateur
- [x] **Vue d'ensemble** : total de termes appris, score global, streak
- [x] **Radar chart par catégorie** : visualiser forces/faiblesses d'un coup d'œil (canvas)
- [x] **Historique des sessions** : liste des dernières sessions avec score et mode
- [x] **Heatmap calendrier** (style GitHub) : visualiser la régularité d'entraînement
- [x] **Courbe de progression** : graphique temporel montrant l'évolution du nombre de termes maîtrisés

## 4. Gamification
- [ ] **Badges / jalons** : 10 termes maîtrisés, 1ère catégorie à 100%, streak de 7 jours, etc.
- [ ] **Niveaux** : système de niveaux basé sur l'XP accumulée
- [ ] **Classement** : leaderboard entre utilisateurs

## 5. Amélioration des modes de jeu
- [x] **Mode écriture** : taper la réponse au clavier (pas de QCM)
- [x] **Mode audio** : écouter la prononciation anglaise (synthèse vocale, accent UK/US, 2e clic = lent) dans tous les modes
- [x] **Mode oral** : dire le terme anglais, vérifié par reconnaissance vocale (Chrome/Safari), 3 essais puis « écoute et répète »
- [ ] **Oral sur les phrases** : prononcer les consignes complètes
- [x] **Coach IA de prononciation** : analyse audio et fiches de prononciation (OpenRouter)
- [ ] **Coach IA en mode Oral sur les phrases** : enchaîner les consignes complètes à l'oral
- [ ] **Suivi des sons difficiles** : agréger les erreurs relevées par l'IA (ex. « th », « h ») dans le tableau de bord
- [ ] **Difficulté adaptative** : ajuster le nombre de distracteurs selon le niveau
- [ ] **Timer** : mode chronométré pour augmenter le challenge

## 5b. Lexique et lecture des stats
- [x] **Lexique consultable** : recherche FR/EN, filtre par catégorie, écoute de chaque terme
- [x] **Maîtrise par catégorie en barres** : remplace le radar illisible sur mobile
- [x] **Prononciation dans le tableau de bord** : mots les plus faibles d'après le coach IA

## 6. UX / UI
- [x] **Animations de feedback** : confettis sur bonne réponse, shake sur erreur
- [ ] **Mode sombre / clair** : toggle de thème
- [x] **PWA** : installation sur mobile, fonctionnement offline, progression locale + export/import
- [x] **Synchro entre appareils** : serveur perso (VPS), jeton, fusion, sauvegarde quotidienne 30 j
- [x] **Déploiement sur le VPS** : conteneur Docker + Traefik (voir DEPLOIEMENT.md)
- [x] **Raccourcis clavier** : 1-4 pour les réponses quiz, espace pour retourner la carte

## 7. Contenu
- [ ] **Import/export de vocabulaire** : permettre d'ajouter ses propres termes
- [x] **Phrases en contexte** : 31 consignes de mono à traduire, matching intelligent (mots-clés + fuzzy mot-à-mot)
- [x] **Balisage & feux, météo marine BBC** : 83 termes + 8 phrases de bulletin
- [ ] **Écoute de vrais bulletins** : extraits audio du shipping forecast pour l'entraînement à la compréhension
- [ ] **Images illustratives** : schéma du bateau avec les termes annotés
