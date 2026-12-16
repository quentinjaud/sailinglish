# Déploiement de Sailin'glish sur un VPS

Document de passation pour l'installation sur le VPS (Hetzner). L'appli est une PWA servie par `server.js` (Node/Express), qui synchronise aussi la progression des utilisateurs sur disque.

## Architecture
- `public/` : l'appli (PWA), seul dossier servi au navigateur.
- `server.js` : sert `public/`, API de synchro (`/api/progress`) et du coach IA (`/api/ai/*`).
- `lib/ai.js` : appels OpenRouter (analyse audio et fiches de prononciation). La clé reste sur le serveur.
- `data/` : progressions, sauvegardes quotidiennes, cache des fiches (`pronunciation-tips.json`).

## Ce qu'il faut obtenir
- L'appli accessible en **HTTPS** sur un sous-domaine (ex. `sailinglish.<domaine>`). HTTPS est obligatoire : sans lui, ni l'installation sur téléphone ni le micro (mode Oral) ne fonctionnent.
- La synchro activée par un jeton secret (`SYNC_TOKEN`), qui protège aussi les routes IA.
- Le coach IA activé avec la clé OpenRouter (voir ci-dessous).
- Le dossier `data/` sauvegardé avec le reste des sauvegardes du VPS.

## Choix de la méthode
- Docker déjà utilisé sur le VPS : méthode Docker (cohérence avec l'existant).
- Pas de Docker : préférer le service systemd + Node (plus léger, voir « Alternative sans Docker »).
- État des tests : synchro et serveur testés en local (Node 22). L'image Docker n'a **pas** pu être construite lors du développement (pas de démon Docker disponible) : vérifier le build au premier déploiement.

## Prérequis
- Docker + Docker Compose (ou, à défaut, Node.js 20+ et un service systemd, voir plus bas).
- Un reverse proxy HTTPS déjà en place ou à installer (Caddy recommandé : certificat automatique).
- Un enregistrement DNS `A` (et `AAAA` si IPv6) du sous-domaine vers l'IP du VPS.

## Installation (Docker)
```bash
git clone https://github.com/quentinjaud/sailinglish.git
cd sailinglish
cat > .env <<EOT
SYNC_TOKEN=$(openssl rand -hex 24)
OPENROUTER_API_KEY=sk-or-...
EOT
# garder SYNC_TOKEN : il sera saisi dans l'appli (Tableau de bord > Synchro serveur)
mkdir -p data && sudo chown 1000:1000 data          # le conteneur tourne en utilisateur node (uid 1000)
docker compose up -d --build
curl -s http://127.0.0.1:3000/api/health
# attendu : {"ok":true,"sync":true,"ai":{"assess":true,"tips":true}}
```

## Coach IA de prononciation
Fournisseur unique : **OpenRouter** (choisi car il documente l'envoi d'audio avec une consigne dans le chat ; côté Ollama, seule la transcription audio est documentée, pas l'analyse sur consigne, et rien n'indique qu'un modèle cloud accepte l'audio).

| Variable | Rôle | Défaut |
|---|---|---|
| `OPENROUTER_API_KEY` | Active le coach (analyse audio + fiches « Comment prononcer ? ») | - |
| `OPENROUTER_AUDIO_MODEL` | Modèle **acceptant l'audio en entrée** | `google/gemini-2.5-flash` |
| `OPENROUTER_TEXT_MODEL` | Modèle des fiches (texte) | = modèle audio |

Points à vérifier au déploiement :
- **Le modèle par défaut est une supposition** : vérifier sur openrouter.ai/models (filtre « audio input ») qu'il existe toujours, sinon en choisir un autre acceptant l'audio. Il doit accepter un contenu `input_audio` au format `wav`.
- Format d'appel : `POST https://openrouter.ai/api/v1/chat/completions`, message `[{type:"text"}, {type:"input_audio", input_audio:{data:<base64>, format:"wav"}}]`. Le serveur extrait le JSON de la réponse texte (pas de dépendance aux sorties structurées).
- Test rapide d'une fiche :
  ```bash
  curl -s -X POST http://127.0.0.1:3000/api/ai/tips -H "Authorization: Bearer $SYNC_TOKEN" \
       -H 'Content-Type: application/json' -d '{"target":"Starboard","accent":"en-GB"}'
  ```
  Une erreur 502 renvoie le détail de l'erreur du fournisseur dans les logs (`docker compose logs`).
- Coût : l'audio envoyé est un WAV 16 kHz mono sans silences (environ 30 à 60 Ko pour un mot, quelques centaines de Ko pour une phrase). Les fiches sont mises en cache dans `data/pronunciation-tips.json` : un seul appel par terme et par accent. Garde-fou : 20 appels IA par minute maximum.
- Taille des requêtes : prévoir au moins 3 Mo côté proxy (`client_max_body_size 3m;` sous Nginx).

## Transcription du mode Oral (repli sans SpeechRecognition)

Quand le navigateur n'expose pas la reconnaissance vocale (Firefox desktop), le mode Oral enregistre le mot dans le navigateur, l'envoie à `POST /api/stt` (jeton `SYNC_TOKEN` requis) et le serveur le transcrit. Priorité à **OpenRouter** (modèle multimodal avec contexte vocabulaire nautique, plus fiable sur un accent français), repli **Mistral Voxtral** si pas de clé OpenRouter.

| Variable | Rôle | Défaut |
|---|---|---|
| `OPENROUTER_API_KEY` | Active la transcription via OpenRouter (prioritaire) | - |
| `OPENROUTER_STT_MODEL` | Modèle multimodal | `google/gemini-3.1-flash-lite` |
| `MISTRAL_API_KEY` | Repli transcription Mistral | - |
| `MISTRAL_STT_MODEL` | Modèle de transcription Mistral | `voxtral-mini-latest` |

## Reverse proxy
Caddy (`/etc/caddy/Caddyfile`) :
```
sailinglish.<domaine> {
    encode gzip
    reverse_proxy 127.0.0.1:3000
}
```
puis `sudo systemctl reload caddy`.

Nginx : un `server` HTTPS (certbot) avec `proxy_pass http://127.0.0.1:3000;` et `client_max_body_size 3m;`.

Si le port 3000 est déjà pris, changer `127.0.0.1:3000:3000` en `127.0.0.1:<autre>:3000` dans `docker-compose.yml` et dans le proxy.

## Vérifications
- `https://sailinglish.<domaine>/` affiche l'écran de pseudo.
- `https://sailinglish.<domaine>/api/health` renvoie `{"ok":true,"sync":true,"ai":{"assess":true,"tips":true}}`.
- `https://sailinglish.<domaine>/server.js` renvoie 404 (seul `public/` est servi).
- Mode Oral : après une réponse, le panneau « Analyse IA » apparaît ; un enregistrement renvoie une note et des conseils.
- Dans l'appli : Tableau de bord > « Synchro serveur » > saisir le jeton > « Dernière synchro : … » s'affiche, et un fichier `data/<pseudo>.json` apparaît.

## Mise à jour
```bash
cd sailinglish && git pull && docker compose up -d --build
```
Le service worker récupère la nouvelle version au lancement suivant de l'appli.

## Données
- `data/<pseudo>.json` : progression courante (fusionnée à chaque synchro, écriture atomique).
- `data/backups/<pseudo>-AAAA-MM-JJ.json` : une copie par jour, 30 jours gardés.
- Restaurer : arrêter le conteneur, copier une sauvegarde sur `data/<pseudo>.json`, relancer.

## Sécurité
- Un seul jeton partagé protège les données et les routes IA (qui coûtent de l'argent) : pas de comptes. Une protection d'accès en amont (ex. Authelia) s'ajoute sans modification de l'appli.
- Si un proxy d'authentification est placé devant : laisser passer `manifest.webmanifest`, `sw.js` et `icons/` ou vérifier que l'installation de la PWA fonctionne toujours (certains navigateurs chargent le manifest sans cookies).
- Ne pas commiter `.env`.
- Le conteneur n'écoute que sur `127.0.0.1` ; seul le proxy est exposé.

## Alternative sans Docker (systemd)
```ini
# /etc/systemd/system/sailinglish.service
[Service]
WorkingDirectory=/opt/sailinglish
ExecStart=/usr/bin/node server.js
Environment=PORT=3000
Environment=DATA_DIR=/opt/sailinglish/data
EnvironmentFile=/opt/sailinglish/.env
Restart=on-failure
User=www-data

[Install]
WantedBy=multi-user.target
```
Après `npm ci --omit=dev` dans `/opt/sailinglish`, puis `systemctl enable --now sailinglish`.

## Fonctionnement de la synchro (pour info)
- Le navigateur garde toujours sa copie locale (hors ligne possible).
- `PUT /api/progress/:pseudo` (en-tête `Authorization: Bearer <SYNC_TOKEN>`) : le serveur fusionne la copie reçue avec la sienne et renvoie le résultat. Règles de fusion dans `progress-merge.js` (terme le plus récemment vu, union des sessions, etc.).
- Déclenchement : connexion, fin de session, 4 s après une réponse, retour du réseau, retour sur l'appli.
- Sans serveur (fichiers de `public/` servis en statique), l'appli fonctionne sans synchro ni IA : ces sections n'apparaissent que si l'appli est servie par `server.js`.
