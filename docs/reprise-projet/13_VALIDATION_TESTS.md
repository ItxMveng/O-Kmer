# 13 — Validation des tests et vérifications

## Tests unitaires

```text
node --test tests/*.test.mjs
19 tests réussis
0 échec
durée : 285.598 ms
```

Couvertures principales : infill, saisies, localités, collisions, largeurs de voirie et index spatial des routes.

## Serveur

`node serve.cjs` a été vérifié sur le port 8081 :

- `/` : HTTP 200
- `/v2.js` : HTTP 200, JavaScript
- `/assets/tree.glb` : HTTP 200, `model/gltf-binary`
- `/data/yaounde-world.json` : HTTP 200, JSON
- `/model-review.html` : HTTP 200

## Vérifications non réalisées

- Browser headless automatisé avec résolutions exactes : les mesures précédentes existent dans cette baseline, mais aucune nouvelle capture n'a été créée dans cette passe.
- FPS réel sur PC : non mesuré sur matériel graphique dédié.
- Comportement tactile/manette physique : non vérifié avec des périphériques réels.
- Audio audible : non vérifié auditivement.
