# 1A.10 — Rapport du Lot 1A.1

## Résultat

Le Lot 1A.1 produit un relief 3D réel, approximatif mais documenté, à partir de SRTM 30 m sur la zone d'environ `±650 m`.

## Fichiers ajoutés/modifiés

- `tools/download-elevation.mjs`
- `dist/elevation.js`
- `dist/data/elevation-srtm30m.json`
- `dist/v2.js`
- `dist/world.js`
- `dist/residents.js`
- `dist/street-life.js`
- `dist/landscape.js`
- `tests/elevation.test.mjs`
- `docs/jalon-1A/*`

## Captures

- Vue jouable après intégration du relief : capture navigateur de cette session.
- Menu pause avec diagnostic : capture navigateur de cette session.

Aucun fichier image n'a été exporté dans `docs/jalon-1A/captures/`; les images restent les captures intégrées de l'outil navigateur.

## Tests

Les tests d'altitude valident les coins, l'interpolation et le bornage. Les tests existants restent conservés.

## Recommandation

Valider visuellement le relief avant de poursuivre les Lots 1A.2 à 1A.7. Aucun Jalon 1B n'a été commencé.
