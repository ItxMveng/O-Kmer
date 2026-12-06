# 1A.09 — Performances et tests

## Tests unitaires

`node --test tests/*.test.mjs`

Résultat attendu après correction : 21 tests, dont 2 tests de l'échantillonneur d'altitude.

## Mesures visuelles

- Baseline Jalon 0 : `24–28 FPS` à `1280 × 720`, dans une webview de référence.
- Vérification Jalon 1A.1 : accueil et vue jouable chargés dans Chromium intégré.
- Menu : `7 FPS` sous qualité Économe dans l'environnement headless de test.
- Les FPS headless ne sont pas déclarés comme performance finale PC/mobile.

## Vérifications impossibles

Matériel PC dédié, smartphone physique, manette physique et mesure GPU mémoire/triangles restent non disponibles dans cette session.
