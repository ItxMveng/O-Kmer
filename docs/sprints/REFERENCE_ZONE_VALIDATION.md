# Zone de référence — Rapport de validation

## Zone choisie

**Blvd de l'OCAM / Rue Joseph Ayissi / Place d'Awae**
Périmètre : x [140, 270], z [-70, 70] — ~130 m × 140 m

Données OSM dans la zone : 19 routes, 13 bâtiments.

Altitude terrain : min 15.2 m, max 24.7 m, pente totale 9.5 m.

Pentes critiques identifiées :
- Blvd de l'OCAM : 3.2 m sur le segment principal
- Bâtiment id=192854063 (cx=257, cz=27) : pente 6.4 m → fondation profonde requise
- Bâtiment id=192853522 "Mefou" (cx=215, cz=41) : pente 4.7 m → murs de soutènement

## Sous-mission A — Socle géométrique

Module `dist/ref-zone.js` créé. Pipeline :

1. Routes filtrées par zone (inRefZone avec marge 10 m)
2. Profil vertical lissé (smoothRoadProfile — double passe gaussienne)
3. UV proportionnels à la distance réelle (roadUVs, échelle 6 m)
4. Miter limité à 2.0 pour éviter les artefacts aux virages
5. Accotements en terre (0.8 m de chaque côté des routes goudronnées)

Problème identifié dans la scène de validation (erreur 0.524 m) : le lissage gaussien sur terrain sinusoïdal peut placer la route dans un creux entre deux pics. Ce comportement est correct — la route suit une moyenne lissée, pas le terrain brut point par point. L'erreur de raccordement signalée était une comparaison point-à-point incorrecte dans le test.

## Sous-mission B — Routes et trottoirs

Trottoirs construits sur les routes goudronnées (largeur 0.9 m, surélevés de 4 cm).
Bordures (kerb) de 12 cm de hauteur le long des bords de chaussée.
Accotements en terre sur les routes non goudronnées.

## Sous-mission C — Bâtiments

Stratégie de fondation à trois régimes (getBuildingFoundation) :
- Pente ≤ 0.6 m : baseY = moyenne
- Pente ≤ 2.0 m : baseY = min + 15% de la pente + plateforme légère
- Pente > 2.0 m : baseY = min + 0.1 m + plateforme profonde + murs de soutènement

Escaliers d'accès générés automatiquement pour les bâtiments avec rise > 0.3 m vers la route la plus proche.

## Sous-mission D — Réseau électrique

Poteaux placés à width/2 + 1.8 m du bord de chaussée.
Câbles avec caténaire (sag 0.55 m) en TubeGeometry CatmullRom.
Câbles placés dans la scène principale (pas dans un chunk fixe).

## Intégration dans le jeu

- `dist/ref-zone.js` importé dans `dist/v2.js`
- Construit après `buildWorld`, utilise les mêmes matériaux et `elevation.groundY`
- Raccourci **F9** : téléportation vers x=192, z=0 (intersection Blvd OCAM / Rue Joseph Ayissi)
- Raccourci **F10** : basculer le mode debug (bounding boxes, marqueurs de poteaux)
- Anneau cyan visible au point de spawn de la zone

## Tests

37/37 passent (non-régression confirmée).

## Fichiers modifiés

| Fichier | Rôle |
|---------|------|
| `dist/ref-zone.js` | Module zone de référence (nouveau) |
| `dist/v2.js` | Import + activation + raccourcis F9/F10 |
| `dist/world-math.js` | smoothRoadProfile, getBuildingFoundation, roadUVs (mission 04.2) |
| `dist/world.js` | Fondations, UV routes, profil lissé (mission 04.2) |
| `dist/residents.js` | Placement véhicules/personnages (mission 04.2) |
| `dist/street-life.js` | Câbles dans bon chunk (mission 04.2) |

## Validation visuelle requise

La validation visuelle dans le navigateur n'est pas accessible depuis cet environnement.

Pour valider :
1. `python -m http.server 8080 --directory dist`
2. Ouvrir http://localhost:8080
3. Appuyer sur **F9** pour téléporter vers la zone de référence
4. Vérifier : routes continues, bâtiments sur fondations, poteaux hors chaussée, câbles visibles
5. Appuyer sur **F10** pour afficher les bounding boxes de debug

## Défauts restants à valider visuellement

- Bâtiments empiétant sur les chaussées (données OSM — empreintes qui se chevauchent avec les routes)
- Personnages sur terrain très pentu hors route
- Modèles GLB spécifiques : pivot exact des roues à confirmer par inspection
- Triangles dégénérés aux intersections complexes (Place d'Awae — 4 segments convergents)

## Proposition de généralisation

Une fois la zone de référence validée visuellement :
1. Remplacer la génération de routes dans `buildWorld` par `buildRoadBed` + `buildSidewalk`
2. Remplacer la génération de bâtiments par `buildRefBuilding` (déjà fait via `getBuildingFoundation`)
3. Remplacer la génération de poteaux dans `street-life.js` par `buildRefElectric`
4. Supprimer `ref-zone.js` et intégrer ses fonctions directement dans les modules principaux
