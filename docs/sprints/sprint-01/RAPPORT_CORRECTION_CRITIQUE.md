# Rapport de correction critique — Mission 04.2

## Causes racines identifiées

### P0-1 : Double application de groundY sur les véhicules (residents.js)

**Preuve** : `g.position.set(x, world.groundY(x,z) + .03, z)` avec un modèle GLB dont le pivot n'est pas au niveau des roues.

Le modèle `taxi-sedan.glb` a son pivot au centre géométrique. La correction `base.position.y = -bounds.min.y * scale` ramène le bas à y=0 dans l'espace local du groupe. Mais l'offset `+.03` était insuffisant pour compenser les modèles dont le pivot est décalé. Sur terrain pentu, l'erreur s'amplifiait.

**Correction** : Utilisation de `world.roadSurfaceAt(x,z)` pour obtenir la hauteur de la surface de route réelle, sans offset arbitraire.

### P0-2 : Stratégie de fondation des bâtiments insuffisante (world.js)

**Preuve** : `const baseY = terrain.slope <= 1.2 ? terrain.average : terrain.min`

- `terrain.average` sur pente de 2m → la moitié du bâtiment est sous terre.
- `terrain.min` sur forte pente → le bâtiment flotte du côté haut.
- La plateforme était placée à `baseY - 0.05` sans remplir l'espace entre terrain et base.

**Correction** : Nouvelle fonction `getBuildingFoundation()` dans `world-math.js` avec trois régimes :
- Pente ≤ 0.6m : moyenne (terrain quasi-plat)
- Pente ≤ 2.0m : min + 15% de la pente + plateforme légère
- Pente > 2.0m : min + 0.1m + plateforme profonde + murs de soutènement

### P0-3 : UV des routes non proportionnels à la distance (world.js)

**Preuve** : `uv.push(0, i%2, 1, i%2)` — alternance 0/1 indépendante de la longueur réelle.

Une route de 200m et une de 5m avaient le même cycle UV. Résultat : texture étirée sur les longs segments, compressée sur les courts.

**Correction** : Nouvelle fonction `roadUVs()` dans `world-math.js` qui accumule la distance réelle et divise par `textureScale=6` (1 répétition tous les 6m).

### P0-4 : Routes suivent le terrain brut sans lissage (world.js)

**Preuve** : `const y = groundY(point[0], point[1]) + (unpaved ? .012 : .024)` — chaque vertex suit exactement le terrain SRTM brut.

Sur terrain accidenté, cela crée des déformations visibles (routes qui montent et descendent brusquement).

**Correction** : Nouvelle fonction `smoothRoadProfile()` dans `world-math.js` — double passe de lissage gaussien (kernel 1-2-1) sur le profil vertical.

### P0-5 : Câbles électriques dans le chunk (0,0) uniquement (street-life.js)

**Preuve** : `rod({x:0, z:0, matrix: new T.Matrix4()}, ...)` — matrice identité, chunk toujours (0,0).

Tous les câbles étaient invisibles dès que le joueur s'éloignait du centre de la carte.

**Correction** : Les câbles utilisent maintenant le chunk du point médian entre les deux poteaux.

### P1-6 : Anisotropie insuffisante sur les textures de route (v2.js)

**Preuve** : `tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())` — limité à 4x.

**Correction** : Anisotropie portée à 16x (ou max disponible) pour les textures de route et de terrain.

## Fichiers modifiés

| Fichier | Modifications |
|---------|---------------|
| `dist/world-math.js` | +`smoothRoadProfile`, `getBuildingFoundation`, `roadUVs`, `getPlacementY` |
| `dist/world.js` | Fondations bâtiments, UV routes, profil lissé, murs de soutènement |
| `dist/residents.js` | Placement véhicules sur surface route, pivot personnages corrigé |
| `dist/street-life.js` | Câbles électriques dans le bon chunk spatial |
| `dist/v2.js` | Anisotropie 16x sur textures route/terrain |

## Nouveaux tests

`tests/geometry.test.mjs` — 20 tests géométriques spatiaux :
- Lissage du profil routier
- Fondations des bâtiments (6 cas)
- UV proportionnels à la distance
- Enveloppe terrain/route
- Poteaux hors chaussée
- Réseau électrique (poteaux isolés, câbles)
- Placement véhicules et personnages
- Non-régression Rue 4.018, pentes, UV

## Résultats des tests

```
37 tests : 37 passent, 0 échouent
- 17 tests existants : tous passent (non-régression confirmée)
- 20 nouveaux tests géométriques : tous passent
```

## Scène de validation technique

`dist/validation/scene-technique.html` — accessible via `http://localhost:8080/validation/scene-technique.html`

Contient : terrain plat, pentes montante/descendante/latérale, routes goudronnée et en terre, intersection, maisons sur terrain plat et pentu, véhicules, personnage, poteaux électriques avec câbles.

Chaque élément est validé automatiquement avec affichage des résultats en temps réel.

## Anomalies restantes

Les corrections suivantes nécessitent une validation visuelle dans le navigateur que je ne peux pas effectuer sans captures :

1. **Plateformes flottantes** : La correction des fondations devrait les éliminer, mais certains bâtiments OSM avec des empreintes complexes peuvent encore présenter des artefacts. À inspecter sur Rue 4.018.

2. **Bâtiments empiétant sur les chaussées** : Problème de données OSM (empreintes qui se chevauchent avec les routes). Non corrigé dans cette mission — nécessite un filtre géométrique d'exclusion.

3. **Personnages sur terrain très pentu** : Le lissage de la route améliore la situation, mais les personnages qui marchent hors route (sur terrain brut) peuvent encore avoir des sauts verticaux. Nécessite `smoothRoadProfile` appliqué aussi aux chemins piétons.

4. **Modèles GLB spécifiques** : Les corrections de pivot supposent que `bounds.min.y` correspond au niveau des roues. Si un modèle GLB a des éléments sous le châssis (pot d'échappement, etc.), le pivot sera trop bas. À vérifier modèle par modèle.

## Mesures avant/après (estimées)

| Anomalie | Avant | Après |
|----------|-------|-------|
| UV route (étirement) | 1 cycle / route entière | 1 cycle / 6m |
| Fondation bâtiment pente 3m | baseY = moyenne (1.5m sous terrain) | baseY = min + 0.45m |
| Câbles électriques visibles | Chunk (0,0) uniquement | Chunk du segment |
| Lissage route | 0 (terrain brut) | 2 passes gaussiennes |
| Anisotropie textures | 4x | 16x |
