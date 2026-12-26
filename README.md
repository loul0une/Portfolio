# Portfolio d'Elouan Gachet

En ligne : https://loul0une.github.io/Portfolio/

Site d'une page en React et TypeScript, en français. Une scène three.js reste derrière le texte et la caméra suit le défilement.

## Lancer

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # site prêt à héberger dans dist/
npm run preview  # vérifier dist/ en local
npm run publier  # met en ligne sur GitHub Pages (branche gh-pages)
```

`dist/` ne contient que des fichiers statiques aux chemins relatifs : il marche à la racine d'un domaine comme dans un sous-dossier. Ouvrir `dist/index.html` par double-clic ne marche pas, il faut un serveur.

## Modifier

| Quoi | Où |
| --- | --- |
| Textes | `src/App.tsx`, `src/sections/`, `src/donnees.ts` |
| Logos | `public/logos/` |
| Liens des logos et des objets 3D, dépôts des projets | `src/donnees.ts` |
| Mini-jeu « Sable chaud » | `src/jeu.ts` (partie), `src/sections/Jeu.tsx` (affichage) |
| Couleurs, tailles | `src/style.css` |
| Points de vue de la caméra, heure du ciel, capture affichée | `VUES` dans `src/moteur.ts` |
| Ajouter une capture | un WebP de 1280 x 800 dans `public/captures/`, puis `CAPTURES` dans `src/moteur.ts` |
| PC, clavier, casque, serveur | `src/objets/materiel.ts` |
| Galette-saucisse, kouign-amann, phare, mer | `src/objets/bretagne.ts` |
| Carte | `tools/carte.mjs`, puis `npm run carte` |

React écrit la page, `src/moteur.ts` l'anime hors de React pour ne rien recalculer au scroll. Au build, `tools/prerendu.mjs` écrit le HTML dans `dist/index.html`.

Sans WebGL, les captures s'affichent dans les textes. Si le système demande moins d'animations, la mer, le drapeau et les mouvements automatiques s'arrêtent.

## Crédits

three.js (MIT). Polices Caprasimo, Hanken Grotesk et Climate Crisis (SIL OFL 1.1). Côte : Natural Earth, domaine public. Les objets 3D et le logo du site sont originaux. Photos de handball : Kilian David, Nat Picture. Icônes : Devicon (MIT), Simple Icons (CC0), Dashboard Icons (Apache 2.0). Les logos appartiennent à leurs propriétaires.
