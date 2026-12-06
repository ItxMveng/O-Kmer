# 06 — Feuille de route de reprise (Roadmap)

Cette feuille de route est adaptée à l'état réel de la V2 (`dist/v2.js` et modules associés), tout en tenant compte de l'orientation définie dans [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md) et des éléments réussis de la V1 (`archive/v1/`).

---

## Phase 1 : Stabilisation, hygiène du dépôt et correction des erreurs bloquantes

**Objectif** : Rendre le dépôt sain, versionnable et dénué de défauts d'interface bloquants sans encore modifier le scope fonctionnel.

- **Tâches** :
  1. *(Priorité P0)* Clarifier et figer l'état Git actuel (état non commité V2 vs fichiers orphelins V1 `dist/game.js`, `dist/style.css`).
  2. *(Priorité P0)* Dédupliquer les fichiers identiques (`src/input.mjs` vs `dist/input.{js,mjs}`, `dist/localities.{js,mjs}`, `dist/index.html` vs `dist/v2.html`) pour établir une source de vérité unique.
  3. *(Priorité P0)* Corriger les 3 bugs UI majeurs :
     - Masquer le HUD sur `#welcome` (`body:not(.inGame)`).
     - Réafficher `#missionBody` (destination explicite) et `Respect` dans le HUD en jeu.
     - Rendre `#status` (FPS, vitesse, moment du jour, périphérique) consultable sans casser la mise en page.
  4. *(Priorité P1)* Corriger la gestion des overlays (pile de navigation pour `Échap` sur `#placePanel`/`#sourcesPanel`, bloquer `M` pendant un dialogue, corriger l'argument `dayMode` passé à `ambience.update()`, nettoyer `input.clear()`).
  5. *(Priorité P1)* Corriger `serve.cjs` (table MIME complète) et nettoyer `dist/model-review.html` (lien retour vers `index.html`).
- **Dépendances** : Validation des choix sur la structure `src/` vs `dist/`.
- **Critères de validation** : Zéro erreur console/réseau via `serve.cjs` et `python -m http.server` ; aucun chevauchement d'interface en `774×695` et mobile ; destination de mission et respect lisibles en permanence ; 15/15 tests passants.

---

## Phase 2 : Correction des fonctionnalités existantes

**Objectif** : Fiabiliser les mécaniques physiques, cartographiques et de persistance déjà présentes.

- **Tâches** :
  1. *(Priorité P0)* Corriger `world.blocked(x, z, r)` pour interroger toutes les cellules `160 m` recoupées par le rayon `r`.
  2. *(Priorité P1)* Ajouter les largeurs de voirie manquantes (`trunk`, `trunk_link`, `primary_link`) dans `roadWidth()`.
  3. *(Priorité P1)* Ajouter un bouton « Nouvelle partie / Réinitialiser la progression » dans `#pausePanel` (avec confirmation).
  4. *(Priorité P1)* Corriger le code mort dans `street-life.js` (`if(i%6===3)`), corriger les garde-corps de balcons dans `world.js` (uniquement côté extérieur) et améliorer les intersections routières.
  5. *(Priorité P2)* Valider manuellement les commandes tactiles (smartphone/tablette) et manette physique.
- **Dépendances** : Phase 1 terminée.
- **Critères de validation** : Tests unitaires ajoutés pour `world.blocked` aux limites de cellules et `roadWidth` ; réinitialisation fonctionnelle de `localStorage` ; zéro traversée de mur aux multiples de 160 m.

---

## Phase 3 : Finalisation des fonctionnalités incomplètes (cœur de jeu)

**Objectif** : Redonner au jeu la richesse de boucle prévue (conduite, personnages incarnés, missions variées, économie).

- **Tâches** :
  1. *(Priorité P0)* Implémenter la **conduite de véhicules** (taxis jaunes / motos) en réutilisant `throttle`/`brake` déjà présents dans `InputController`, avec entrée/sortie sécurisée et collisions.
  2. *(Priorité P0)* Associer de vrais modèles 3D animés (avec variation visuelle) aux 6 personnages de hubs au lieu d'anneaux vides au sol.
  3. *(Priorité P1)* Remplacer la boucle de livraison unique par un **système de missions structurées et rejouables** (missions multi-étapes comme en V1, courses chronométrées ou passagers en taxi, variantes de destinations et conséquences).
  4. *(Priorité P1)* Donner une utilité à l'argent (`FCFA`) et au `Respect` (achats auprès des commerces, tarifs/accès, réparations ou services).
  5. *(Priorité P2)* Introduire de la circulation automobile dynamique sur les axes principaux.
- **Dépendances** : Phase 2 (collisions fiables et largeurs de routes corrigées).
- **Risques** : Collisions dynamiques véhicule/piéton/bâtiment ; adaptation des contrôles tactiles à la conduite.
- **Critères de validation** : Possibilité d'entrer/conduire/sortir d'un taxi au clavier, tactile et manette ; au moins 3 missions scénarisées complètes + courses dynamiques ; économie fermée avec dépenses possibles.

---

## Phase 4 : Amélioration du gameplay, du réalisme et des interfaces

**Objectif** : Élever la fidélité visuelle de Yaoundé et le plaisir de jeu selon [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md).

- **Tâches** :
  1. *(Priorité P1)* Intégrer des données d'élévation (DEM / relief de Yaoundé) et adapter routes, bâtiments et caméra à la pente.
  2. *(Priorité P1)* Diversifier les personnages (tenues, silhouettes locales) et les devantures/enseignes à partir de références photographiques autorisées.
  3. *(Priorité P2)* Enrichir le feedback joueur : indicateur directionnel ou fil d'Ariane vers la destination, icônes sur minicarte, sons d'interactions et de dialogue.
  4. *(Priorité P2)* Revoir l'accessibilité (taille de police, contraste, remappage clavier comme évoqué dans `CONCEPTION-V2.md`).
- **Dépendances** : Phase 3.
- **Critères de validation** : Comparaison visuelle validée face à `visual-references.json` ; navigation lisible sans consulter la grande carte à chaque carrefour.

---

## Phase 5 : Optimisation et refactorisation structurelle

**Objectif** : Réduire drastiquement le temps de chargement (~21 s → < 5 s) et stabiliser 30 FPS mobile / 60 FPS PC.

- **Tâches** :
  1. *(Priorité P0)* Supprimer les ~13,6 Mo d'assets inutilisés de `dist/assets/` (`tree.glb`, `shrub_01/`, `red_plaster_weathered-*`).
  2. *(Priorité P0)* Mutualiser le matériau `style===2` dans `street-life.js`, supprimer `DoubleSide` inutile sur les façades fermées, simplifier la géométrie des câbles électriques.
  3. *(Priorité P1)* Mettre en cache le fond statique de la minicarte / carte complète (`OffscreenCanvas` ou canvas tampon) au lieu de redessiner 239 routes / 2 562 bâtiments toutes les 180 ms.
  4. *(Priorité P1)* Indexer spatialement `roadSegments`, `barriers`, `obstacles` et `parked` ; pré-calculer `infill` et `groundCover` hors ligne ou en Web Worker.
  5. *(Priorité P1)* Découper [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js) en modules lisibles et formatés sous `src/` (`missions.js`, `map-ui.js`, `player.js`, `save.js`, `hud.js`), avec pipeline de copie/build clair vers `dist/`.
- **Dépendances** : Phases 1 à 3 stabilisées.
- **Critères de validation** : Poids `dist/` réduit d'au moins 30 % ; temps de chargement initial mesuré < 5–8 s en local ; 60 FPS stables sur PC de référence sans rétrogradation `auto`.

---

## Phase 6 : Tests, validation et finalisation

**Objectif** : Garantir la non-régression avant toute publication de remplacement.

- **Tâches** :
  1. *(Priorité P0)* Étendre la suite `node:test` aux modules géométriques, de collision, d'économie/missions et de sauvegarde.
  2. *(Priorité P0)* Mettre en place des tests E2E automatisés (Playwright) vérifiant chargement, déplacement, dialogue, mission complète, sauvegarde/rechargement et zéro erreur console.
  3. *(Priorité P1)* Campagne de tests sur appareils réels (PC clavier/souris, smartphone tactile, manette standard) + mesure mémoire/chauffe sur sessions longues (≥ 20 min).
  4. *(Priorité P1)* Mettre à jour [README.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/README.md) et la documentation finale.
- **Critères de validation** : 100 % des tests unitaires et E2E verts ; validation sur 1 PC + 1 mobile + 1 manette réelle ; conformité des attributions légales (OSM ODbL, Poly Haven, Mint, Bake3D CC BY 4.0).
