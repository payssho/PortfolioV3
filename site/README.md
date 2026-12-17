# Portfolio 3D · prototype

Prototype web du portfolio de Marius Durand : une ville low poly de Toulouse avec 3 bâtiments = 3 univers
(IA & Data, Développeur, Créatif), une interface 2D par-dessus (d'après les maquettes Figma) et le panda roux
mascotte en guide.

Stack : **Vite + Three.js** (JavaScript, sans framework). Le module 3D (`src/three/`) ne dépend pas de l'interface :
il pourra être repris tel quel dans Nuxt au moment de la version finale.

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # version de prod dans dist/
npm run preview    # sert dist/ sur http://localhost:4173
```

## Ce qui marche

- **Accueil** : ville 3D animée (nuages, oiseaux, passants, fontaine). Survol d'un univers (souris, flèches ↑ ↓,
  ou survol d'un bâtiment) : l'ambiance change (IA = matin clair, Dev = nuit, Créatif = fin d'après-midi),
  la caméra glisse vers le bâtiment, il brille, le panda pointe. Clic / Entrée = vol jusqu'à la porte puis fondu.
- **Intérieurs** (chargés au survol, donc quasi instantanés) avec points de vue en onglets et rotation à la souris :
  - Dev : hall, open space, salle de formation, salle de pause (aussi par la bibliothèque secrète), plan de l'étage ;
  - Créatif : façade, boutique, scène DJ, mezzanine, atelier du sous-sol, plan ;
  - IA : salle de contrôle (écrans projets qui défilent derrière la vitre, boutons précédent / suivant / ouvrir,
    interrupteurs de filtres), pupitre, parcours data, plan.
- **Objets cliquables** : ils s'éclairent au survol avec une étiquette, et ouvrent une fiche projet ou un panneau
  d'info (PC de démo, écran long, post-its, tableau des études, collections, platines, étapes de l'atelier…).
- **Panda 3D** toujours présent (rendu dans un petit cadre), 5 animations : Idle, Salut, Parle, Pointe, Marche.
- **Chat** du panda : réponses par mots-clés qui emmènent dans le bon univers (pas encore de modèle IA).
- **Contact** accessible partout, **fiche projet** en panneau latéral, **FR / EN**, **mobile** (feuille du bas,
  pastille « Bonjour, je suis Marius » repliable), `Échap` pour revenir en arrière, `prefers-reduced-motion` respecté.

Tous les textes et projets sont des **placeholders** (`src/i18n.js`) : ils seront remplis à la fin.

## Structure

```
index.html            squelette de l'interface 2D
src/main.js           orchestration : accueil, transitions, clics 3D, chat, contact, fiche
src/chat.js           réponses du panda (mots-clés)
src/i18n.js           textes FR/EN, infos et projets (placeholders)
src/style.css         style cartoon (contours encre, ombres dures), desktop + mobile
src/three/engine.js   renderer, boucle, vols de caméra, chargement GLB + conversion toon
src/three/city.js     ville d'accueil, ambiances, bâtiments
src/three/interiors.js intérieurs : points de vue, objets interactifs, galerie du data center
src/three/panda.js    mascotte rendue par-dessus la scène
src/three/anims.js    animations pilotées par la propriété Blender `anim`
public/models/        GLB optimisés exportés depuis Blender (≈ 3,1 Mo en tout)
tools/                inspection des GLB et captures automatiques (Playwright)
```

## Perf

Accueil ≈ 64 000 triangles, ≈ 320 appels de dessin, 1 Mo de GLB. Les intérieurs se chargent à la demande.
JS : 184 Ko gzip (Three.js compris).

## Suite

- Contenus réels (textes, projets, CV PDF derrière le logo).
- Démos live dans les fiches, lecteur audio de la scène DJ, mini-jeu de la salle de pause.
- Chat : embeddings dans le navigateur + petit modèle gratuit.
- Portage Nuxt, puis déploiement Vercel.
