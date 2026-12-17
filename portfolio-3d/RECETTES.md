# Recettes techniques du pipeline 3D (vérifiées sur Blender 5.3.1)

## Dossiers (C:\Users\mariu\Documents\Perso\Projets perso\Portfolio\portfolio-3d)
- `blend/` : fichiers sources (.blend), un par bâtiment ou pièce
- `kits/` : kits CC0 téléchargés (un sous-dossier par kit, avec sa licence)
- `export/raw/` : GLB tels que sortis de Blender
- `export/web/` : GLB optimisés pour le site
- `refs/` : images de référence

## Matériaux partagés
Fichier `blend/00_palette_et_test.blend`, marqués comme assets (glisser depuis le navigateur d'assets) :
M_Teal, M_Teal_Clair, M_Orange, M_Bois_Clair, M_Bleu_Ciel, M_Blanc, M_Gris_Fonce, M_Gris,
M_Creme, M_Rouge_BD, M_Noir_Encre, M_Vert_Plante, M_Ecran_Emissif.
Blender est en français : dans les scripts, trouver les nœuds par type (`BSDF_PRINCIPLED`).

## Export GLB depuis Blender
```python
bpy.ops.export_scene.gltf(
    filepath=r"...\export\raw\<nom>.glb", export_format='GLB',
    use_selection=True,            # ou use_active_collection=True
    export_apply=True, export_yup=True,
    export_cameras=False, export_lights=False,
    export_extras=True,            # propriétés perso -> userData côté Three.js
)
```
Pas de compression ici : on compresse à l'étape suivante.

## Optimisation (gltf-transform 4.5, fait par Claude côté cloud)
```
gltf-transform optimize in.glb out.web.glb --compress meshopt --texture-compress webp \
  --join false --flatten false --instance false
```
Les trois `false` sont indispensables : sans eux, les objets sont fusionnés et les objets
cliquables (PC, post-its...) perdent leur nom. Côté Three.js : `loader.setMeshoptDecoder(MeshoptDecoder)`.

## Vérification
`outils/viewer.html` + `outils/shot.js` : charge le GLB avec GLTFLoader + MeshoptDecoder,
applique un MeshToonMaterial, liste les noms d'objets et fait une capture.

## Repris de la skill communautaire blender-web-pipeline (et corrigé)
- Décimation : modifier `DECIMATE`, `ratio` = part des faces gardée, `use_collapse_triangulate=True`.
- LOD : copies `_LOD1`, `_LOD2`... à ratio 0.5 / 0.25, à utiliser avec `THREE.LOD`.
- Smart UV Project : `angle_limit` est en radians (66° = 1.1519), la skill d'origine se trompait.
- Bake : pour du low poly à couleurs unies, pas de bake de texture ; lumière chaude simulée côté
  Three.js. Ne jamais faire un bake COMBINED pour du PBR.
- Animations : `AnimationMixer` + `mixer.update(delta)` à chaque frame.

## Scène d'accueil : export en 3 fichiers (vérifié séance 2)
- `accueil_batiments` : les 3 bâtiments cliquables, `--join false --flatten false --instance false` (noms gardés).
- `accueil_anime` : objets avec la propriété perso `anim` (nuage, oiseau, soleil, eau, jet_eau), mêmes options.
  Côté Three.js : `userData.anim` pour savoir quoi animer.
- `accueil_passants` : objets `anim=passant`, `--join false --flatten false` (instancing gardé, à animer via InstancedMesh).
- `accueil_decor` : tout le reste, en 2 temps pour garder la précision (sinon les décors au sol tremblent) :
  `optimize in tmp.glb --compress false --texture-compress webp` puis `meshopt tmp.glb out.web.glb --quantize-position 16`.
  Fusion + instancing : ~1100 -> ~120 draw calls. Avec 14 bits par défaut, une scène de 1 km a un pas de ~8 cm.
- Poids : 53 Ko + 27 Ko + 388 Ko (≈120 Ko en gzip), ~50k triangles affichés.
- Objets cachés par la caméra : déplacés dans la collection `Masques_Camera` (exclue), pas supprimés,
  pour pouvoir les remettre si la caméra change.
- Piège bmesh : après `create_cone`/`create_icosphere`, l'ordre de `bm.faces` n'est pas l'ordre de création.
  Attribuer les matériaux par position (centre de face), pas par index.
- Décalages des décors posés au sol ou sur une façade : au moins 4 à 6 cm, sinon z-fighting dans le navigateur.
