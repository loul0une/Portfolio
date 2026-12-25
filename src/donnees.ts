export type Logo = { nom: string; fichier: string }
const l = (nom: string, fichier: string): Logo => ({ nom, fichier: `./logos/${fichier}` })

export const T = {
  ts: l('TypeScript', 'typescript.svg'), js: l('JavaScript', 'javascript.svg'), php: l('PHP', 'php.svg'), python: l('Python', 'python.svg'),
  java: l('Java', 'java.svg'), c: l('C', 'c.svg'), symfony: l('Symfony', 'symfony.svg'), vue: l('Vue', 'vuejs.svg'), react: l('React', 'react.svg'),
  node: l('Node.js', 'nodejs.svg'), postgres: l('PostgreSQL', 'postgresql.svg'), mysql: l('MySQL', 'mysql.svg'), mongo: l('MongoDB', 'mongodb.svg'),
  docker: l('Docker', 'docker.svg'), linux: l('Linux', 'linux.svg'), git: l('Git', 'git.svg'), tailscale: l('Tailscale', 'tailscale.svg'),
  sqlite: l('SQLite', 'sqlite.svg'), three: l('three.js', 'threejs.svg'), express: l('Express', 'express.svg'), redis: l('Redis', 'redis.svg'),
}

export type Projet = { vue: string; nom: string; logo: string; intro: string; points: string[]; pile: Logo[]; capture: string; alt: string; arrets: number }
export const PROJETS: Projet[] = [
  {
    vue: 'coloquito', nom: 'Coloquito', logo: './logos/coloquito.svg', arrets: 3,
    intro: "L'app de la coloc, servie sur le wifi de la maison. Courses, recettes, frigo, tâches, comptes, et l'appart en 3D avec le vrai soleil et la vraie météo.",
    points: ['Un croquis photographié devient un plan 3D.', 'Un ticket de caisse est lu dans le téléphone, puis réparti au centime.', "Le serveur n'a aucune dépendance : Node.js suffit."],
    pile: [T.ts, T.node, T.sqlite, T.three], capture: './captures/coloquito-accueil.webp', alt: "Accueil de Coloquito avec l'appartement en 3D",
  },
  {
    vue: 'fluxy', nom: 'Fluxy', logo: './logos/fluxy.webp', arrets: 2,
    intro: 'Un agrégateur RSS pour lire toutes ses sources au même endroit, les classer, garder ses favoris et découvrir les flux suivis par les autres.',
    points: ['Les flux se mettent à jour toutes les trois heures.', 'Les URL ajoutées sont contrôlées contre les attaques SSRF, la connexion contre la force brute.', 'Tests Vitest, analyse SonarQube et tests de charge k6.'],
    pile: [T.vue, T.express, T.mongo, T.ts, T.docker], capture: './captures/fluxy-dashboard.webp', alt: 'Tableau de bord de Fluxy',
  },
  {
    vue: 'dungeons', nom: 'Dungeon Monitors', logo: './logos/dungeons.webp', arrets: 2,
    intro: 'Un compagnon de table pour Donjons et Dragons : le maître du jeu prépare ses campagnes et mène les combats, les joueurs suivent leur personnage. Projet mené en équipe.',
    points: ["J'ai développé la création et la fiche de personnage.", "J'ai aussi fait la connexion, l'inscription et la page de compte."],
    pile: [T.vue, T.express, T.mongo, T.redis, T.docker], capture: './captures/dungeons-accueil.webp', alt: 'Accueil de Dungeon Monitors',
  },
]

export type Gare = { nom: string; texte: string; logos: string[] }
export const LIGNES: { titre: string; teinte: string; gares: Gare[] }[] = [
  { titre: 'Regarder un film', teinte: '#ffd23f', gares: [
    { nom: 'Seerr', texte: 'Un ami demande un film ou une série.', logos: ['seerr.svg'] },
    { nom: 'Telegram', texte: 'Je reçois la demande sur mon téléphone.', logos: ['telegram.svg'] },
    { nom: 'Sonarr et Radarr', texte: "Ils s'occupent de la recherche et du rangement.", logos: ['sonarr.svg', 'radarr.svg'] },
    { nom: 'Jellyfin', texte: 'On regarde, chacun chez soi.', logos: ['jellyfin.svg'] },
  ] },
  { titre: 'Lancer une partie', teinte: '#ff9d8a', gares: [
    { nom: 'Bot Telegram', texte: 'Un joueur demande le démarrage, sans passer par moi.', logos: ['telegram.svg'] },
    { nom: 'Project Zomboid', texte: 'Le serveur de jeu se lance.', logos: ['project-zomboid.svg'] },
    { nom: 'Plus personne', texte: "Il s'arrête tout seul et rend la mémoire aux autres.", logos: [] },
  ] },
  { titre: 'Garder un œil dessus', teinte: '#7fd6cf', gares: [
    { nom: 'Homarr', texte: 'Le tableau de bord qui réunit tout.', logos: ['homarr.svg'] },
    { nom: 'Beszel', texte: 'La supervision de la machine.', logos: ['beszel.svg'] },
    { nom: 'WUD', texte: 'Il signale les nouvelles versions.', logos: ['wud.webp'] },
    { nom: 'Vaultwarden', texte: 'Mes mots de passe, chez moi.', logos: ['vaultwarden.svg'] },
  ] },
]

export const INGREDIENTS: [string, Logo[]][] = [
  ['Langages', [T.ts, T.js, T.php, T.python, T.java, T.c]],
  ['Frameworks', [T.symfony, T.vue, T.react, T.node]],
  ['Données', [T.postgres, T.mysql, T.mongo]],
  ['Infra et outils', [T.docker, T.linux, T.git, T.tailscale]],
]
export const SOCLE = [l('Debian', 'debian-linux.svg'), T.docker, l('Dokploy', 'dokploy.svg'), T.tailscale]
export const TRAVAUX = [l('Immich', 'immich.svg'), l('Nextcloud', 'nextcloud.svg'), l('Paperless-ngx', 'paperless-ngx.svg'), l('Pi-hole', 'pi-hole.svg')]
