# 04 — Audit technique et identification des problèmes

Ce document distingue les **problèmes confirmés** (observés dans le code ou à l'exécution) des **risques potentiels** (déduits de l'architecture sans défaillance observée durant la session de test).

---

## 1. Problèmes confirmés

### Critique / Bloquant (UX ou gameplay majeur)

1. **Disparition de l'instruction de destination en mission (`v2.css`)**
   - **Localisation** : [dist/v2.css](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.css#L3) (`body.inGame #mission p,body.inGame #missionType{display:none}`), [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js#L25).
   - **Cause** : Règle CSS V2 masquant `#missionType` et `#missionBody` dès que le joueur entre en jeu.
   - **Impact** : Lorsqu'une course est acceptée, le joueur ne voit plus le nom du hub de destination dans le HUD (seulement un titre générique comme *"Un colis pour le voisinage"* et une distance).
   - **Résolution** : Afficher `#missionBody` (ou intégrer le nom de la destination dans `#missionTitle` / `#distance`).

2. **Compteur `Respect` et bloc `#status` (FPS, vitesse, moment du jour) invisibles en jeu**
   - **Localisation** : [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js#L64), [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js#L89), [dist/v2.css](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.css#L3).
   - **Cause** : `preparePlaces()` déplace `#status` dans `#pausePanel`, qui est caché en jeu ; `updateNear()` écrit `'Respect · ' + state.respect` dans `#distance` uniquement quand `#mission` est caché (`!state.active && !waypoint`).
   - **Impact** : Le joueur ne voit jamais sa réputation ni sa vitesse pendant l'exploration.
   - **Résolution** : Afficher `Respect` dans le header (`.topright`) et conserver `#status` visible (ou configurable) hors du menu pause.

3. **Chevauchement visuel sur l'écran d'accueil (`#welcome`)**
   - **Localisation** : [dist/v2.css](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.css#L1), [dist/index.html](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/index.html#L3-L8).
   - **Cause** : `body` ne reçoit `.inGame` qu'au clic sur `#play`. Avant ce clic, `header` et `#mapPanel` restent visibles et superposés au contenu de `#welcome` à `774×695` px.
   - **Impact** : Chevauchement net entre le wordmark / minicarte et le texte d'accueil sur fenêtres moyennes ou petites.
   - **Résolution** : Masquer le HUD (`header`, `#mapPanel`, `#mission`) tant que `body:not(.inGame)`.

4. **Serveur Node `serve.cjs` incompatible avec les modules `.mjs` et les médias binaires**
   - **Localisation** : [serve.cjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/serve.cjs#L3).
   - **Cause** : La table de types MIME ne connaît que `.html`, `.js`, `.css` et renvoie `text/plain` pour `.json`, `.glb`, `.gltf`, `.hdr`, `.jpg`, `.png`, `.mjs`.
   - **Impact** : Échec potentiel du chargement de modules `.mjs` (`strict MIME type checking`) et traitement incorrect des assets binaires via `serve.cjs`.
   - **Résolution** : Compléter la map MIME dans `serve.cjs` ou standardiser un script de lancement unique.

### Gravité moyenne (Bugs fonctionnels, code mort, cohérence)

5. **Failles de gestion des overlays et raccourcis (`v2.js`)**
   - **Localisation** : [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js#L23), [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js#L92), [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js#L112).
   - **Détails** :
     - Appuyer sur `M` depuis `dialogPanel`, `pausePanel` ou `placePanel` force l'ouverture de `fullMap` et interrompt le dialogue en cours.
     - Appuyer sur `Échap` depuis `sourcesPanel` ou `placePanel` ferme tous les overlays (`setOverlay(null)`) au lieu de revenir au menu parent (`pausePanel` ou `fullMap`).
     - `setOverlay()` appelle `document.exitPointerLock?.()` alors que `requestPointerLock` n'est jamais utilisé, et ne réinitialise pas `input.previous` (contrairement à `input.clear()`).
     - `setOverlay()` passe `dayMode` (pouvant valoir `'cycle'`) à `ambience.update()`, au lieu de `'morning' | 'afternoon' | 'evening'`.

6. **Collision bâtiment incomplète aux frontières de grille (`world.js`)**
   - **Localisation** : [dist/world.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/world.js#L53).
   - **Cause** : `blocked(x, z, r)` ne consulte que la cellule `colliders.get('${Math.floor(x/size)},${Math.floor(z/size)}')` sans tenir compte du rayon `r` pour interroger les cellules voisines.
   - **Impact** : Un joueur ou un véhicule/étal testé à moins de `r` mètres d'une ligne multiple de `160 m` peut ignorer un mur situé dans la cellule adjacente.
   - **Résolution** : Itérer de `Math.floor((x-r)/size)` à `Math.floor((x+r)/size)` (idem pour `z`).

7. **Largeur erronée pour les routes `trunk`, `trunk_link` et `primary_link`**
   - **Localisation** : [dist/world.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/world.js#L5).
   - **Cause** : `roadWidth()` ne mappe pas `trunk`, `trunk_link`, `primary_link` (23 voies dans `yaounde-world.json`), qui tombent sur le défaut `4 m` (plus étroit qu'une rue résidentielle de `5 m`).
   - **Impact** : Les grands axes de Yaoundé sont rendus étroits et peuvent recevoir des poteaux/étals trop proches de la chaussée réelle.

8. **Code dupliqué et fichiers orphelins / redondants dans le dépôt**
   - **Localisation & Preuves** (vérifiés par SHA-256) :
     - [src/input.mjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/src/input.mjs), [dist/input.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/input.js) et [dist/input.mjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/input.mjs) sont 3 copies strictement identiques.
     - [dist/localities.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/localities.js) et [dist/localities.mjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/localities.mjs) sont 2 copies strictement identiques.
     - [dist/index.html](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/index.html) et [dist/v2.html](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.html) sont 2 copies strictement identiques.
     - [dist/game.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/game.js) et [dist/style.css](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/style.css) sont des reliquats V1 non utilisés par `index.html` (identiques à `archive/v1/`).
   - **Impact** : Risque élevé de modifier une copie sans mettre à jour l'autre (les tests importent `src/input.mjs` et `dist/localities.mjs`, alors que le jeu charge `dist/input.js` et `dist/localities.js`).

9. **Assets inutilisés alourdissant `dist/assets/` (~13,6 Mo)**
   - **Localisation** : `dist/assets/tree.glb` (~4,98 Mo), `dist/assets/shrub_01/` (~6,7 Mo), `dist/assets/red_plaster_weathered-*.jpg` (~1,9 Mo).
   - **Cause** : Remplacés par `tree-lod.glb` et `shrub-lod.glb`, ou jamais chargés dans `v2.js`.
   - **Impact** : Surpoids inutile du dossier de distribution (44,48 Mo au total).

10. **Code mort et perte de batching GPU dans `street-life.js`**
    - **Localisation** : [dist/street-life.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/street-life.js#L22-L36), [dist/street-life.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/street-life.js#L66).
    - **Cause** :
      - La branche `if(i%6===3)` à la ligne 22 fait `return;` ligne 28, rendant `if(i%6===3)` à la ligne 36 inaccessible (code mort).
      - À la ligne 66, `style===2 ? mat('#a54e78') : ...` crée un nouveau `MeshStandardMaterial` à chaque itération (~25 fois) au lieu de réutiliser un matériau partagé, cassant le batching `mergeGeometries`.

11. **Anomalies géométriques mineures (`world.js`)**
    - **Localisation** : [dist/world.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/world.js#L10-L40), [dist/world.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/world.js#L46-L48).
    - **Cause** :
      - Les balcons (`world.js:34-35`) créent une rambarde des deux côtés (`side of [-1, 1]`), donc également collée dans la façade.
      - Tous les murs utilisent `side: T.DoubleSide` (doublage du coût fragment).
      - Les caps de jonction routière (`CircleGeometry`) et segments coplanaires à `y=0.024` ou `y=0.012` se superposent sur la même hauteur.

12. **Donnée cassée dans `data/yaounde-osm.json`**
    - **Localisation** : [data/yaounde-osm.json](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/data/yaounde-osm.json).
    - **Cause** : Contient une page HTML d'erreur du serveur Overpass (`open64: 2 No such file or directory /opt/osm/db//osm3s_osm_base`). Non utilisé par le jeu (qui utilise `data/yaounde.osm`), mais présent dans `data/`.

---

## 2. Problèmes de performance confirmés et risques potentiels

| Problème / Risque | Localisation | Cause | Impact observé / potentiel | Piste de résolution |
|---|---|---|---|---|
| **Temps de chargement long (~21,4 s en local)** *(confirmé)* | `v2.js`, `landscape.js`, `infill-layout.js`, `street-life.js` | Téléchargement de ~26 Mo d'assets + `planInfill` (~643 ms) + 19 600 tests polygonaux dans `addGroundCover` + scans linéaires `nearestRoad` (1 661 segments). | Risque d'abandon utilisateur sur mobile/réseau lent, freeze du thread principal pendant l'initialisation. | Index spatial pour `nearestRoad`, pré-calcul offline de `infill` et `groundCover`, compression KTX2/WebP, chargement progressif par secteur. |
| **Framerate modéré (~29-30 FPS en navigateur)** *(confirmé)* | `v2.js`, `world.js`, `street-life.js`, `residents.js` | `drawMap` redessine 239 routes (+2 562 bâtiments si `fullMap` ouvert) toutes les 180 ms sur CPU ; 69k triangles pour les câbles électriques ; `nearestRoad` O(1661) toutes les 180 ms ; `DoubleSide` sur tous les bâtiments ; `shadowMap` 2048×2048. | Risque de passage en qualité `low` (après 6 s < 25 FPS) et chauffe sur mobile. | Mettre en cache le fond statique de carte sur un canvas offscreen, grille spatiale pour routes et obstacles, réduire segments câbles et `DoubleSide`. |
| **Scans linéaires de collision par frame** *(risque potentiel)* | `landscape.js:47`, `street-life.js:81`, `residents.js:30` | Test O(N) sur ~776 barrières, ~255 obstacles et 195 véhicules à chaque frame de mouvement (×2 pour X et Z). | Croissance quadratique si le quartier s'agrandit multi-secteurs. | Unifier dans une grille spatiale partagée (`160 m` ou `50 m`). |
| **Code minifié / non formaté sur une ligne** *(confirmé)* | `dist/*.js`, `dist/*.css`, `dist/index.html` | Plusieurs fichiers (ex. `v2.css`, `index.html`, `residents.js`, `ambience.js`) sont écrits en lignes uniques compactées sans source map ni build. | Maintenabilité difficile, diffs Git illisibles, revue de code pénible. | Mettre en place un outillage propre (`src/` formaté + tests + script de build vers `dist/`). |
| **Couverture de tests très insuffisante** *(confirmé)* | `tests/` | Seuls 3 utilitaires (`infill-layout`, `input`, `localities` — 15 tests) sont testés. Aucun test sur `world.js`, `landscape.js`, `street-life.js`, `residents.js`, `v2.js`, ni test E2E navigateur. | Risque élevé de régression lors de la refactorisation ou de l'ajout de la conduite/missions. | Ajouter tests unitaires sur `world.js` (collisions) et tests E2E Playwright sur la boucle principale. |
| **Contradiction documentaire `README.md` / `CONCEPTION-V2.md`** *(confirmé)* | `README.md`, `CONCEPTION-V2.md` | `README.md` décrit encore la V1 (3 missions, conduite) et `CONCEPTION-V2.md` affirme que `dist/` contient l'ancien prototype rejeté et que `src/input.mjs` n'est pas intégré. | Confusion forte pour tout nouvel arrivant sur le dépôt. | Mettre à jour `README.md` et archiver/aligner `CONCEPTION-V2.md` après validation des choix produit. |
