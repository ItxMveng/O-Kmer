# Comparaison de performances — Sprint 01

## Mesures disponibles

- Baseline Jalon 1A.1 : 24–28 FPS dans la webview d'audit.
- Vérification headless Sprint 01 : valeur FPS disponible dans le menu diagnostic après chargement, non représentative d'un matériel réel.
- Aucun draw call, triangle count ou mémoire GPU n'est exposé dans l'environnement actuel.

## Décision

Les routes sont construites en géométries subdivisées et le monde reste mérié par chunks. Les nouvelles fonctions ne parcourent pas les 2562 bâtiments à chaque frame.

## Mesure Three.js confirmée

- Draw calls observés : `471`
- Triangles observés : `2 805 432`
- Poteaux générés : `164`
- Segments de câble annoncés : `213`
- Ces mesures proviennent d'une session headless Chromium et ne constituent pas une mesure matérielle PC/mobile.
