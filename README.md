# Quartier Libre — Yaoundé

Prototype de simulation de vie 3D dans le navigateur, fondé sur les données OpenStreetMap et le relief SRTM. Les façades et les activités sont des reconstitutions, pas un relevé photographique exhaustif. Three.js r170 est fourni localement.

## Démarrer

Depuis la racine du dossier : `node serve.cjs`, puis ouvrir http://localhost:8081. Si le port est occupé, arrêter l'ancien serveur ou configurer PORT. Aucun npm install n'est requis.

## Commandes

- ZQSD / WASD : se déplacer ; Maj : courir ; glisser la souris : regarder.
- V : vue première/troisième personne ; E (A sur manette) : parler, interagir, acheter, entrer dans une voiture disponible et en descendre à l'arrêt.
- En conduite : ZQSD / WASD ; stick et gâchettes sur manette standard ; tactile : stick. Conduite cinématique prototype, pas encore simulation complète du taxi.
- M : carte ; Échap : pause ; F9 : zone de référence (à pied) ; F10 : diagnostic.

## Parcours prototype

À l'accueil, choisir un parcours et une apparence. Les profils Lycéen, Étudiant, Jeune actif, Chauffeur et Commerçant ont des objectifs quotidiens distincts, mais ne sont pas encore des métiers complets. Le parcours scolaire utilise des activités extérieures simplifiées : maison familiale fictive, toilette, tâches, tenue, cours, devoirs, repas, repos et sommeil. Le journal de vie dans le menu permet d'indiquer les destinations. Les commerces ont des interactions et achats à tarifs fictifs. L'horloge avance en jeu et le sommeil débloque la journée suivante. Les profils conservent leurs données de simulation ; les FCFA, services et repères historiques restent communs à ce stade. La conduite n'est pas persistée : recharger ramène le joueur à un point sûr s'il conduisait.

## Validation

`node --test` — 83 tests réussis dans l'environnement de développement. Le test d'intégration utilise les véritables données OSM, les géométries Three.js et des substituts pour les GLB dépendant du navigateur. Les vérifications de rendu et de performances sur PC/mobile restent nécessaires. Le serveur HTTP a été vérifié ; Chromium a refusé la navigation locale (ERR_BLOCKED_BY_ADMINISTRATOR).

Voir `docs/EXTENSION_YAOUNDE.md` et `docs/EVOLUTION_SIMULATION.md` pour les changements, références et limites. Les fichiers `archive/v1/` sont conservés.

## Extension à Yaoundé (V4)

La carte embarquée est toujours limitée à environ 1,3 km × 1,3 km. Tous ses secteurs bénéficient de la distribution géographique améliorée. Pour ajouter des secteurs réels, lancer `node tools/city-import.mjs --next 4` depuis un second terminal, puis actualiser le jeu. `node tools/city-import.mjs --status` affiche la progression. Le plan de 80 secteurs supplémentaires est inclus, mais les données extérieures ne sont pas embarquées ; elles nécessitent Internet ou des fichiers locaux. Le changement de secteur recharge le jeu en conservant la progression globale. Voir le guide complet `docs/EXTENSION_YAOUNDE.md`.

## V5 — Vie urbaine autonome

Circulation de voitures et motos, chemins piétons connectés, horaires de commerces, dialogues selon l’activité et contacts sauvegardés. Voir `docs/V5_VIE_URBAINE.md` pour les résultats et limites.
