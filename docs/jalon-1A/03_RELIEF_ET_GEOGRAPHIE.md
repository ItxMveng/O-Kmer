# 1A.03 — Relief et géographie

## Implémentation

- Nouvelle grille servie dans `dist/data/elevation-srtm30m.json`.
- Élévations extrêmes mesurées : `701–751 m`.
- Module testable : `dist/elevation.js`.
- Interpolation bilinéaire dans les limites de la grille.
- Valeur locale relative calculée par rapport à `minElevation`.
- Terrain 3D maillé sur `25 × 25` points.

## Adaptations réalisées

- Terrain de base remplacé par un maillage suivant la grille SRTM.
- `groundY(x, z)` devient la source commune exposée par `world.groundY()`.
- `buildWorld()` reçoit `elevationAt` et place les bâtiments à l'altitude locale de leur centre.
- Routes subdivisées en tronçons courts pour suivre les variations du terrain.
- Caméra et point d'apparition utilisent l'altitude du terrain.
- Hubs, accessoires, arbres, couvre-sol, véhicules, piétons et objets de rue utilisent ou préparent l'altitude locale.

## Limites

- SRTM 30 m ne restitue pas les micro-pentes ou les murs de soutènement.
- Les fondations des bâtiments restent une approximation à niveau unique par parcelle.
- Une sortie hors grille est bornée à son bord.
- Aucun moteur de drainage ou érosion n'a été ajouté.
