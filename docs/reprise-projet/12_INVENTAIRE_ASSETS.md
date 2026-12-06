# 12 — Inventaire des assets

## Mesure locale

Au 5 décembre 2026, `dist/assets/` contient 43 fichiers pour 42,07 Mo au total.

Les plus lourds comprennent :

- `shrub_01/shrub_01.bin` : 5,00 Mo
- `tree.glb` : 4,75 Mo
- `person-animated.glb` : 2,52 Mo
- `patio-umbrella.glb` : 1,98 Mo
- `motorcycle.glb` : 1,93 Mo
- `taxi-sedan.glb` : 1,93 Mo
- `shrub-lod.glb` : 1,73 Mo
- `plastic-stacking-chair.glb` : 1,50 Mo
- `sky.hdr` : 1,37 Mo

## Décision

Aucune suppression n'a été réalisée. Les actifs potentiellement inutilisés doivent être conservés pendant les parcours Lycéen et Chauffeur, puis archivés seulement après vérification dynamique, documents de conception et licences.

## Vérifications requises avant suppression

- Recherche statique de tous les noms de fichiers.
- Suivi des chargements réseau dynamiques.
- Consultation du catalogue `dist/data/model-credits.json`.
- Vérification des licences dans `docs/ASSET_AUDIT.md` et les pages des fournisseurs.
