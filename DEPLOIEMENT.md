# Déploiement de Sailin'glish sur un VPS

Document de passation pour l'installation sur le VPS (Hetzner). L'appli est une PWA servie par `server.js` (Node/Express), qui synchronise aussi la progression des utilisateurs sur disque.

## Ce qu'il faut obtenir
- L'appli accessible en **HTTPS** sur un sous-domaine (ex. `sailinglish.<domaine>`). HTTPS est obligatoire : sans lui, ni l'installation sur téléphone ni le micro (mode Oral) ne fonctionnent.
- La synchro activée par un jeton secret (`SYNC_TOKEN`).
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
echo "SYNC_TOKEN=$(openssl rand -hex 24)" > .env    # garder ce jeton : il sera saisi dans l'appli
mkdir -p data && sudo chown 1000:1000 data          # le conteneur tourne en utilisateur node (uid 1000)
docker compose up -d --build
curl -s http://127.0.0.1:3000/api/health            # attendu : {"ok":true,"sync":true}
```

## Reverse proxy
Caddy (`/etc/caddy/Caddyfile`) :
```
sailinglish.<domaine> {
    encode gzip
    reverse_proxy 127.0.0.1:3000
}
```
puis `sudo systemctl reload caddy`.

Nginx : un `server` HTTPS (certbot) avec `proxy_pass http://127.0.0.1:3000;` et `client_max_body_size 2m;`.

Si le port 3000 est déjà pris, changer `127.0.0.1:3000:3000` en `127.0.0.1:<autre>:3000` dans `docker-compose.yml` et dans le proxy.

## Vérifications
- `https://sailinglish.<domaine>/` affiche l'écran de pseudo.
- `https://sailinglish.<domaine>/api/health` renvoie `{"ok":true,"sync":true}`.
- `https://sailinglish.<domaine>/server.js` et `/data/...` renvoient 404 (seuls les fichiers de l'appli sont servis).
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
- Un seul jeton partagé protège toutes les données : pas de comptes. Suffisant pour un usage perso / petit groupe.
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
- La version GitHub Pages (si activée) fonctionne sans synchro : la section « Synchro serveur » n'apparaît que si l'appli est servie par ce serveur.
