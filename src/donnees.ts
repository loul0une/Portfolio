export type Logo = { nom: string; fichier: string; url: string }
const l = (nom: string, fichier: string, url: string): Logo => ({ nom, fichier: `./logos/${fichier}`, url: `https://${url}` })

export const T = {
  ts: l('TypeScript', 'typescript.svg', 'www.typescriptlang.org'), js: l('JavaScript', 'javascript.svg', 'developer.mozilla.org/fr/docs/Web/JavaScript'), php: l('PHP', 'php.svg', 'www.php.net'), python: l('Python', 'python.svg', 'www.python.org'),
  java: l('Java', 'java.svg', 'dev.java'), c: l('C', 'c.svg', 'fr.wikipedia.org/wiki/C_(langage)'), symfony: l('Symfony', 'symfony.svg', 'symfony.com'), vue: l('Vue', 'vuejs.svg', 'fr.vuejs.org'), react: l('React', 'react.svg', 'fr.react.dev'),
  node: l('Node.js', 'nodejs.svg', 'nodejs.org/fr'), postgres: l('PostgreSQL', 'postgresql.svg', 'www.postgresql.org'), mysql: l('MySQL', 'mysql.svg', 'www.mysql.com/fr/'), mongo: l('MongoDB', 'mongodb.svg', 'www.mongodb.com'),
  docker: l('Docker', 'docker.svg', 'www.docker.com'), linux: l('Linux', 'linux.svg', 'www.kernel.org'), git: l('Git', 'git.svg', 'git-scm.com'), tailscale: l('Tailscale', 'tailscale.svg', 'tailscale.com'),
  sqlite: l('SQLite', 'sqlite.svg', 'sqlite.org'), three: l('three.js', 'threejs.svg', 'threejs.org'), express: l('Express', 'express.svg', 'expressjs.com'), redis: l('Redis', 'redis.svg', 'redis.io'),
}

export type Projet = { vue: string; nom: string; logo: string; intro: string; points: string[]; pile: Logo[]; capture: string; alt: string; arrets: number; depot?: string }
/** Ajouter `depot: 'https://…'` à un projet dès que son dépôt est public : le lien « Voir le code » apparaît. */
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

export type Gare = { nom: string; texte: string; logos: Logo[] }
export const LIGNES: { titre: string; teinte: string; gares: Gare[] }[] = [
  { titre: 'Regarder un film', teinte: '#ffd23f', gares: [
    { nom: 'Seerr', texte: 'Un ami demande un film ou une série.', logos: [l('Seerr', 'seerr.svg', 'seerr.dev')] },
    { nom: 'Telegram', texte: 'Je reçois la demande sur mon téléphone.', logos: [l('Telegram', 'telegram.svg', 'telegram.org')] },
    { nom: 'Sonarr et Radarr', texte: "Ils s'occupent de la recherche et du rangement.", logos: [l('Sonarr', 'sonarr.svg', 'sonarr.tv'), l('Radarr', 'radarr.svg', 'radarr.video')] },
    { nom: 'Jellyfin', texte: 'On regarde, chacun chez soi.', logos: [l('Jellyfin', 'jellyfin.svg', 'jellyfin.org')] },
  ] },
  { titre: 'Lancer une partie', teinte: '#ff9d8a', gares: [
    { nom: 'Bot Telegram', texte: 'Un joueur demande le démarrage, sans passer par moi.', logos: [l('Telegram', 'telegram.svg', 'telegram.org')] },
    { nom: 'Project Zomboid', texte: 'Le serveur de jeu se lance.', logos: [l('Project Zomboid', 'project-zomboid.svg', 'projectzomboid.com')] },
    { nom: 'Plus personne', texte: "Il s'arrête tout seul et rend la mémoire aux autres.", logos: [] },
  ] },
  { titre: 'Garder un œil dessus', teinte: '#7fd6cf', gares: [
    { nom: 'Homarr', texte: 'Le tableau de bord qui réunit tout.', logos: [l('Homarr', 'homarr.svg', 'homarr.dev')] },
    { nom: 'Beszel', texte: 'La supervision de la machine.', logos: [l('Beszel', 'beszel.svg', 'beszel.dev')] },
    { nom: 'WUD', texte: 'Il signale les nouvelles versions.', logos: [l('WUD', 'wud.webp', 'github.com/getwud/wud')] },
    { nom: 'Vaultwarden', texte: 'Mes mots de passe, chez moi.', logos: [l('Vaultwarden', 'vaultwarden.svg', 'github.com/dani-garcia/vaultwarden')] },
  ] },
]

export const INGREDIENTS: [string, Logo[]][] = [
  ['Langages', [T.ts, T.js, T.php, T.python, T.java, T.c]],
  ['Frameworks', [T.symfony, T.vue, T.react, T.node]],
  ['Données', [T.postgres, T.mysql, T.mongo]],
  ['Infra et outils', [T.docker, T.linux, T.git, T.tailscale]],
]
export const SOCLE = [l('Debian', 'debian-linux.svg', 'www.debian.org'), T.docker, l('Dokploy', 'dokploy.svg', 'dokploy.com'), T.tailscale]
export const TRAVAUX = [l('Immich', 'immich.svg', 'immich.app'), l('Nextcloud', 'nextcloud.svg', 'nextcloud.com/fr/'), l('Paperless-ngx', 'paperless-ngx.svg', 'docs.paperless-ngx.com'), l('Pi-hole', 'pi-hole.svg', 'pi-hole.net')]

/** Ce qui se clique dans la scène 3D. */
export const OBJETS: Record<string, { texte: string; url?: string }> = {
  portable: { texte: 'Jouer à Sable chaud' },
  clavier: { texte: 'MCHOSE Ace 60, voir la fiche', url: 'https://www.mchose.store/products/mchose-ace-60-hall-effect-magnetic-switch-gaming-keyboard' },
  souris: { texte: 'Razer Basilisk V3 X HyperSpeed, voir la fiche', url: 'https://www.razer.com/fr-fr/gaming-mice/razer-basilisk-v3-x-hyperspeed' },
  casque: { texte: 'SteelSeries Arctis 1, voir la fiche', url: 'https://www.fnac.com/Casque-Gaming-SteelSeries-Arctis-1-Noir/a13500088/w-4' },
  serveur: { texte: 'Dell OptiPlex 3080, voir la fiche', url: 'https://www.afbshop.fr/dell-optiplex-3080/fr-50573-b' },
  phare: { texte: 'Phare de Mean Ruz, voir sur la carte', url: "https://www.google.com/maps/search/?api=1&query=Phare+de+Mean+Ruz%2C+Ploumanac%27h" },
}
export const FICHE_PORTABLE = 'https://www.materiel.net/produit/202307100029.html'
export const ouvrirJeu = () => dispatchEvent(new Event('ouvrir-jeu'))
