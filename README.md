# Portfolio V3 · Marius Durand

Une ville 3D low poly de Toulouse avec 3 bâtiments = 3 univers (IA & Data, Développeur, Créatif)
et le panda roux en guide.

| Dossier | Contenu |
|---|---|
| `site/` | le site web (Vite + Three.js), c'est lui qui est mis en ligne |
| `portfolio-3d/` | les sources 3D : fichiers Blender, exports GLB, kits, textures, références |

## Lancer le site en local

```bash
cd site
npm install
npm run dev      # http://localhost:5173
npm run build    # version de prod dans site/dist/
```

## Mise en ligne

Hébergé sur Vercel, projet relié à ce dépôt avec **Root Directory = `site`**.
Chaque push sur `main` redéploie la production, chaque autre branche donne une URL de prévisualisation.

## Mettre à jour un modèle 3D

1. Exporter depuis Blender dans `portfolio-3d/export/raw/`.
2. Optimiser en `.web.glb` (voir `portfolio-3d/RECETTES.md`).
3. Copier le `.web.glb` dans `site/public/models/` (même nom de fichier).
