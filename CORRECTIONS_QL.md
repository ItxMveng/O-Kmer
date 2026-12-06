# Quartier Libre — correctif structurel indépendant

**Version de reprise : correctif de géométrie et d'intégration du relief.** Ce n'est pas une validation finale du Sprint 01 ni une refonte complète de la direction artistique.

## Installation

- La copie complète `quartier-libre-corrige.zip` conserve les données, ressources, documentation, outils et V1 de l'archive transmise. Les dossiers `.git` et `node_modules` ont été exclus pour ne pas transporter l'historique Git ou les dépendances installées. Décompresser dans un dossier séparé de l'original.
- Alternative : décompresser `quartier-libre-patch.zip` à la racine du projet original, après sauvegarde. Il contient uniquement les fichiers à ajouter/remplacer et ce rapport. Ne pas l'appliquer à une autre version sans comparer les fichiers.
- Depuis le dossier contenant `serve.cjs`, lancer `node serve.cjs` (Node.js 22 recommandé). Ouvrir http://localhost:8081/ ; si le port est occupé, arrêter l'ancien serveur ou configurer PORT. Forcer le rechargement du navigateur (`Ctrl+F5`). Aucun npm install n'est requis pour le jeu.
- Lancer `node --test` pour les tests. La suite de production utilise le fichier Three.js déjà livré dans `dist/vendor`, via un chargeur Node, sans dépendance supplémentaire.
- Dans le jeu, cliquer sur Explorer Yaoundé puis F9 pour atteindre la zone de référence. F10 active les repères et boîtes de diagnostic. La zone de référence est désormais une vue du monde principal et non une deuxième copie du quartier. Le repère de la carte utilise le même point de référence.
- La page http://localhost:8081/validation/scene-technique.html emploie le même constructeur de monde sur une scène synthétique (sans les véritables modèles ni textures). Elle ne remplace pas un test de jeu complet.
- Les fichiers du projet original n'ont pas été modifiés. Les sauvegardes localStorage de la V2 ne sont ni effacées ni migrées.

## Causes vérifiées et interventions

| Fichier | Cause ou correction |
|---|---|
| `dist/elevation.js` | L'interpolation bilinéaire ne correspondait pas au maillage triangulé du terrain. Le nouvel échantillonnage suit exactement les diagonales du maillage Three.js. |
| `dist/surface-geometry.js` (nouveau) | Découpage des triangles aux frontières du terrain ; bandes routières, raccords arrondis aux virages, partition polygonale et index spatial. La géométrie est produite dans un seul référentiel. |
| `dist/world-math.js` | 13 valeurs de largeur irréalistes (96,54 à 1581,58) étaient ramenées à 18 m. Repli documenté sur les voies, le sens et la catégorie, sans modifier les données OSM d'origine. Les autres fonctions historiques sont conservées pour compatibilité. |
| `dist/world.js` | Chaussées dessinées au-dessus du terrain réel, surfaces asphaltées prioritaires, intersections sans recouvrement de surface, trottoirs selon leurs attributs, accotements distincts, découpage aux empreintes bâties. Fondations extrudées dans le bon sens sous un plancher supérieur à l'altitude maximale réelle de l'empreinte. Une porte principale orientée vers la voirie et escaliers reliés au référentiel de marche si leur implantation est valide. Panneaux de fenêtres orientés vers l'extérieur avec moins de géométrie inutile. |
| `dist/v2.js` | Désactivation de la construction redondante `buildRefZone`. Zone F9 conservée dans le monde principal. Extension du terrain de support au-delà de la zone jouable : les hauteurs au-delà du DEM sont bornées, et ne constituent pas des altitudes mesurées. Déplacements et caméra utilisent les surfaces accessibles. Matériaux routiers distincts, réglage de la transparence du feuillage et lumière relative à l'altitude. |
| `dist/residents.js` | Normalisation des pivots et choix de hauteur sur la surface rendue ; inclinaison des véhicules par estimation du plan de support. Position des piétons sur la surface accessible. Les véritables points de contact des roues et pieds animés demandent encore une vérification par modèle. |
| `dist/landscape.js` | Polygones paysagers et cours adaptés au relief, éléments des parcelles repositionnés, toits des bâtiments reconstruits alignés sur les bases. |
| `dist/street-life.js` | Réseau de poteaux par chaînes de routes, contrôle spatial des positions, câbles attachés aux ancrages des poteaux, pas de poteau isolé volontairement créé. Suppression des longues bandes de béton génériques et restriction des façades commerciales aux bâtiments à usage documenté. |
| `dist/validation/scene-technique.html` | Remplacement de l'ancienne démonstration mathématique indépendante par une scène synthétique qui réutilise `buildWorld`. |
| `tests/surface-production.test.mjs` | Nouveaux tests de géométrie, raycasting sur le vrai pipeline, données OSM réelles, intersections, largeurs, contact des fondations, exclusion des bâtiments et escaliers. |
| `tests/three-vendor-loader.mjs` | Chargeur Node pour utiliser Three.js embarqué sans installer de package. |
| `tests/geometry.test.mjs` | Le cas ancien utilisant Math.random est rendu déterministe, sans changer son seuil de validation. |

## Résultats effectivement mesurés

Node.js 22.16, exécution locale dans l'environnement de travail, sans WebGL. Suite complète : **58 tests, 58 réussis, 0 échec**. Le jeu principal n'a pas été rendu dans Chromium : la navigation vers le serveur local a été bloquée par la politique du navigateur (`ERR_BLOCKED_BY_ADMINISTRATOR`). Il n'existe donc pas de capture après correction ni de mesure FPS validée dans cette intervention.

Comparaison du seul constructeur `buildWorld`, avec les mêmes 2 562 bâtiments et 1 661 segments issus des 239 voies OSM, hors infill, terrain séparé, paysages, véhicules, PNJ, effets et ombres. Matériaux de test identiques. Une mesure par version, temps indicatifs et non un benchmark matériel.

| Indicateur | Version initiale | Correctif |
|---|---:|---:|
| Sommets non indexés générés | 12 196 785 | 5 372 169 |
| Triangles géométriques | 4 065 595 | 1 790 723 |
| Meshes statiques regroupés | 668 | 838 |
| Temps de construction Node (ms) | 8351 | 5231 |

Environ 56 % de sommets en moins, surtout grâce aux fenêtres et éléments de façade moins coûteux. Le nombre de meshes augmente : les surfaces sont distribuées plus localement dans les chunks. Ces chiffres ne prédisent ni les draw calls visibles ni les FPS du jeu.

La nouvelle construction a aussi écarté environ 1 244 m² de surfaces routières estimées recoupant des empreintes bâties. Il ne s'agit pas d'une validation cartographique des routes réelles : en cas de conflit de ligne centrale avec un bâtiment OSM, la géographie source reste inchangée et un examen local est nécessaire.

## Limites et prochaine validation

- Vérifier en jeu les rues Joseph Ayissi, 4.024, 4.018 et Boulevard de l'OCAM : pas de routes enterrées ou suspendues, pas de béton en travers des voies, raccordement goudron/terre, roues/pieds, portes, escaliers, câbles et ombres.
- Le relief disponible est une grille 25 × 25 sur 1 300 m (espacement d'environ 54 m). Il ne permet pas de reproduire précisément chaque trottoir, remblai ou pente de parcelle. La chaussée suit désormais le relief triangulé, sans lissage divergent ; les véritables terrassements routiers et ponts ne sont pas modélisés. Les voies de pont cartographiées restent à examiner.
- Les escaliers sont des reconstructions procédurales conditionnelles, pas des relevés d'accès réels. Les intérieurs ne sont pas accessibles dans cette version.
- La présence et le dégagement de chaque câble, la posture exacte des modèles animés, les conflits entre objets sur terrain accidenté et les performances matérielles ne sont pas validés par les seuls tests de géométrie.
- Les modèles du dépôt restent un seul personnage de démonstration, une berline et une moto générique. Il n'a pas été ajouté de nouveaux modèles de personnes, de moto-taxi ou de bâtiments emblématiques sans ressources et références vérifiées. La diversité des véhicules, commerces, végétaux, activités humaines et l'authenticité graphique générale restent un chantier à part entière. Les petits ajustements de matériaux et de feuillage ne constituent pas une refonte artistique.
- L'ancienne `dist/ref-zone.js` reste archivée dans le dépôt, mais n'est plus importée par le jeu V2. Ne pas la réactiver en plus de `buildWorld`.
