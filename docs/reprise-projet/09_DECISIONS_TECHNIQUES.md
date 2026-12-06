# 09 — Décisions techniques du Jalon 0

## Décisions conservées

- La V2 reste la base officielle du jeu ; la V1 reste archivée dans `archive/v1/`.
- Three.js et JavaScript natif restent le socle. Aucun React ni TypeScript n'est introduit.
- `src/` accueillera la simulation pure ; `dist/` reste temporairement la distribution exécutée.
- Vite est préparé progressivement, sans réorganisation massive au Jalon 0.
- PC reste la plateforme principale de validation, avec maintien du clavier, tactile et manette.
- Les données OSM ne sont pas remplacées arbitrairement.

## Sources de vérité provisoires

- HTML du jeu : `dist/index.html` est équivalent à `dist/v2.html` et charge `dist/v2.js`.
- Entrées : `src/input.mjs` est la source logique testée ; `dist/input.js` et `dist/input.mjs` sont temporaires pour le navigateur.
- Localités : `dist/localities.js` est chargé par V2 ; `dist/localities.mjs` et `src/localities.mjs` restent des doublons à migrer.
- Monde : `dist/world.js` est le module 3D actif ; `dist/world-math.js` contient les helpers testables indépendants.

## Largeurs de voirie

Les valeurs par catégorie OSM sont centralisées dans `DEFAULT_ROAD_WIDTHS`, avec support des valeurs `width` explicites. Elles sont configurables via l'option `roadWidths` de `buildWorld()`.
