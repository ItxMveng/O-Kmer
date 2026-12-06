# 02 — Architecture technique

## 1. Technologies et dépendances

Le jeu s'exécute sans étape de build ni bundler : il repose sur des **ES Modules natifs** et un `importmap` HTML pointant vers une copie locale de Three.js.

| Couche | Technologie / Version | Emplacement / Preuve |
|---|---|---|
| **Langage client** | JavaScript ES Modules (`type="module"`), HTML5, CSS3 | [dist/index.html](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/index.html), [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js) |
| **Moteur 3D** | Three.js `r170` (`REVISION = '170'`, licence MIT) + addons locaux (`GLTFLoader`, `RGBELoader`, `BufferGeometryUtils`, `SkeletonUtils`) | [dist/vendor/three.module.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/vendor/three.module.js), [dist/vendor/LICENSE.txt](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/vendor/LICENSE.txt) |
| **Rendu** | WebGL (`WebGLRenderer`, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `InstancedMesh`, fusion de géométries par chunks) | [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js), [dist/world.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/world.js) |
| **Audio** | Web Audio API native (synthèse procédurale sans fichiers audio) | [dist/ambience.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/ambience.js) |
| **Persistance** | `localStorage` navigateur (`quartier-libre-v2`) | [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js#L16-L21) |
| **Tests** | Node.js `v24.19.0` avec `node:test` et `node:assert/strict` (15 tests passants) | [tests/](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/tests/input.test.mjs) |
| **Pipeline de données (offline)** | Python 3 (extraction OSM paysage), PowerShell (extraction OSM routes/bâtiments/POI), Node.js (`geotiff`, `proj4`, `sharp`, `@gltf-transform/cli` dans `tools/`) | [scripts/](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/scripts/prepare-world.ps1), [tools/package.json](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/tools/package.json) |
| **Hébergement statique** | Config `.openai/hosting.json` (`dist`) + serveur Python recommandé (`README.md`) + `serve.cjs` (incomplet sur les types MIME) | [.openai/hosting.json](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/.openai/hosting.json), [serve.cjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/serve.cjs) |

---

## 2. Arborescence du projet

```text
quartier-libre/
├── README.md                       # Documentation d'origine (décrit la V1)
├── CONCEPTION-V2.md                # Cahier d'orientation V2 (antérieur à l'implémentation actuelle dans dist/)
├── serve.cjs                       # Mini serveur HTTP Node (port 8081, types MIME limités)
├── .openai/hosting.json            # Configuration de déploiement statique pointant sur dist/
├── archive/v1/                     # Sauvegarde du prototype V1 Bonamboa (index.html, game.js, style.css)
├── src/
│   └── input.mjs                   # Source du contrôleur d'entrées (dupliqué à l'identique dans dist/input.{js,mjs})
├── tests/
│   ├── infill.test.mjs             # 4 tests sur le placement procédural des bâtiments de remplissage
│   ├── input.test.mjs              # 7 tests sur InputController (clavier, tactile, manette)
│   └── localities.test.mjs         # 4 tests sur les secteurs, types de lieux et URL Google Maps
├── scripts/
│   ├── prepare-world.ps1           # Parse data/yaounde.osm -> dist/data/yaounde-world.json
│   └── prepare-landscape.py        # Parse data/yaounde.osm -> dist/data/landscape.json
├── tools/
│   ├── package.json                # Dépendances offline (@gltf-transform/cli, geotiff, proj4)
│   └── crop-satellite.mjs          # Découpe deux scènes Sentinel-2 -> dist/data/satellite-*.png + satellite-audit.json
├── data/                           # Sources brutes (yaounde.osm 7.8 Mo, catalogues Poly Haven/Sentinel-2, GLB/GLTF sources)
└── dist/                           # Application statique déployée (44.48 Mo au total, 75 fichiers)
    ├── index.html / v2.html        # Points d'entrée HTML identiques (SHA256 identique) -> charge v2.js
    ├── v2.js                       # Orchestrateur principal (init, boucle frame, caméra, HUD, missions, carte, sauvegarde)
    ├── v2.css                      # Feuille de style (base + surcharges V2)
    ├── world.js                    # Génération des bâtiments OSM/infill, routes, chunks 160 m, collisions bâtiments
    ├── infill-layout.js            # Algorithme déterministe de remplissage urbain le long des rues
    ├── landscape.js                # Zones ouvertes, cours d'eau, cours/auvents d'infill, arbustes instanciés
    ├── street-life.js              # Étals de rue, devantures, trottoirs/caniveaux, poteaux & câbles électriques
    ├── residents.js                # Véhicules garés (voitures, motos) et piétons animés (Walk/Idle)
    ├── ambience.js                 # Synthétiseur Web Audio (bruit de fond, moteur, pas, oiseaux, klaxons)
    ├── input.js / input.mjs        # Gestion unifiée clavier/tactile/manette (copie exacte de src/input.mjs)
    ├── localities.js / .mjs        # Calcul du secteur approximatif, traduction des tags OSM, lien Google Maps
    ├── model-review.html / .js     # Visionneuse isolée de 5 modèles 3D
    ├── game.js / style.css         # Fichiers orphelins de la V1 (non chargés par index.html)
    ├── vendor/                     # Three.js r170 + loaders + utils
    ├── data/                       # JSON consommés au runtime (yaounde-world.json, landscape.json) + métadonnées/PNG
    └── assets/                     # 42.07 Mo : textures PBR JPG, sky.hdr, modèles .glb/.gltf (dont ~13.6 Mo inutilisés)
```

---

## 3. Responsabilités des modules (V2)

| Module | Responsabilité principale | État de couplage / limites |
|---|---|---|
| [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js) | Chargement séquentiel/parallèle, initialisation scène/lumières/HDR, boucle `requestAnimationFrame`, contrôle joueur/caméra, missions/dialogues, minicarte & carte 2D, gestion qualité/cycle jour-nuit/sauvegarde. | Monolithe de ~121 lignes très denses ; mélange logique métier (missions), rendu 2D (canvas map), DOM/UI et boucle physique. |
| [dist/world.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/world.js) | Construction et fusion (`mergeGeometries`) des géométries des 2 562 bâtiments OSM + 97 bâtiments `infill` + 1 661 segments routiers en chunks de `160 m × 160 m` ; indexation spatiale des collisions (`colliders`). | `blocked(x, z, r)` ne consulte qu'une seule cellule `160×160` (risque de fuite aux bords de cellule). `nearestRoad` effectue un scan linéaire O(N) sur 1 661 segments. |
| [dist/infill-layout.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/infill-layout.js) | Génère 97 parcelles/bâtiments génériques le long des rues (width ≥ 4 m) en préservant routes, cours d'eau, zones ouvertes, arbres et bâtiments OSM. | Pur et déterministe, couvert par tests unitaires. |
| [dist/landscape.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/landscape.js) | Ajoute zones vertes/eau, rivières, toits à pignon/cours/auvents/murets/bidons pour les 97 parcelles d'infill (`barriers` collision), et jusqu'à 1 950 arbustes en `InstancedMesh` par chunks de 60 m. | `landscape.blocked()` parcourt linéairement tous les `barriers` (~776 segments) à chaque test de collision. |
| [dist/street-life.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/street-life.js) | Place jusqu'à 95 étals (avec chaises, parasols, pneus), 220 bordures/caniveaux, 150 devantures commerciales et 160 poteaux avec câbles électriques en chunks de 100 m. | `blocked()` fait un scan linéaire sur `obstacles`. Contient du code mort (`if(i%6===3)` dupliqué) et instancie un matériau par devanture `style===2`. |
| [dist/residents.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/residents.js) | Charge `taxi-sedan.glb`, `motorcycle.glb`, `person-animated.glb`. Place 85 voitures et 110 motos statiques, et 70 piétons patrouillant sur des segments rectilignes (seuls les 10 ou 22 plus proches sont actifs/visibles). | Aucune conduite ni circulation routière dynamique : les véhicules sont des obstacles immobiles. Tous les piétons partagent le même modèle « Old Man ». |
| [dist/input.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/input.js) | Agrège clavier (`e.code`), tactile (`setTouch`) et manette (`navigator.getGamepads()`, mapping `standard`) avec zone morte, normalisation diagonale et front montant `interactPressed`/`pausePressed`. | `throttle` et `brake` sont calculés et testés mais inutilisés dans `v2.js`. |
| [dist/ambience.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/ambience.js) | Génère en Web Audio : bruit de fond filtré, oscillateur moteur modulé par la distance à la voiture la plus proche, bruits de pas (terre vs asphalte), oiseaux et klaxons périodiques. | Entièrement synthétique ; pas de voix ni de sons enregistrés. |
| [dist/localities.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/localities.js) | Détermine le secteur approximatif par distance radiale à 5 points de référence avec hystérésis de 40 m, traduit les tags OSM en français, génère les URLs Google Maps sécurisées. | Couvert par tests unitaires. |

---

## 4. Diagramme d'architecture et flux de données

```mermaid
flowchart LR
    subgraph Offline["Pipeline de données (offline)"]
        OSM["data/yaounde.osm (7.8 Mo)"] -->|"scripts/prepare-world.ps1"| WJSON["dist/data/yaounde-world.json"]
        OSM -->|"scripts/prepare-landscape.py"| LJSON["dist/data/landscape.json"]
        SAT["Sentinel-2 + data/satellite-clear.json"] -->|"tools/crop-satellite.mjs"| SPNG["dist/data/satellite-*.png"]
    end

    subgraph Runtime["Application Web (dist/index.html -> dist/v2.js)"]
        WJSON --> V2["dist/v2.js (Orchestrateur & Loop)"]
        LJSON --> V2
        ASSETS["dist/assets/ (PBR JPG, HDR, GLB/GLTF)"] --> V2
        ASSETS --> SL["street-life.js"]
        ASSETS --> RES["residents.js"]
        ASSETS --> LS["landscape.js"]

        V2 --> INFILL["infill-layout.js"]
        INFILL --> WORLD["world.js (Chunks 160m + Colliders)"]
        INFILL --> LS
        WORLD --> SL
        WORLD --> RES
        V2 --> INPUT["input.js (Clavier / Tactile / Manette)"]
        V2 --> LOC["localities.js"]
        V2 --> AMB["ambience.js (Web Audio API)"]
        V2 <--> STORE[("localStorage 'quartier-libre-v2'")]
    end
```

---

## 5. Boucle temps réel (`frame(ms)` dans `dist/v2.js`)

```mermaid
sequenceDiagram
    participant RAF as requestAnimationFrame
    participant Input as InputController.sample()
    participant Player as Mouvement & Collisions
    participant World as Chunks & Entités
    participant Audio as Ambience
    participant UI as Minicarte / HUD / Render

    RAF->>Input: Échantillonne clavier, touch, gamepad
    alt Overlay actif
        Input->>UI: Navigation manette / fermeture Échap ou B
    else En jeu (playing && !overlay)
        Input->>Player: Rotation caméra (yaw/pitch) + vecteur vitesse (3.1 ou 6.2 m/s)
        Player->>World: Test séquentiel X puis Z sur world, streetLife, residents
        Player->>Audio: walk(distance, unpaved)
        Player->>UI: updateNear() + interact() si interactPressed
    end
    RAF->>World: Mise à jour visibilité chunks (landscape, groundCover, world, streetLife, props)
    RAF->>World: residents.update(dt) -> animation/patrouille des 10-22 piétons proches
    RAF->>Audio: update(active, phaseJour, nearestCar)
    RAF->>UI: Toutes les 180 ms : updateLocalContext() + drawMap()
    RAF->>UI: Toutes les 10 s : save() localStorage ; chaque 2 s : calcul FPS + auto-downgrade
    RAF->>UI: renderer.render(scene, camera)
```

---

## 6. Données et systèmes transverses

- **Système de coordonnées monde** : Projection locale plane centrée sur `(11.520° E, 3.851° N)` en mètres (`X` Est-Ouest, `Z` Nord-Sud inversé pour correspondre à la latitude, `Y` vertical à `0` partout).
- **Collisions** : Composite de 4 fonctions `blocked(x, z, r)` interrogées successivement pour `dx` puis `dz` (glissement le long des murs) :
  1. `world.blocked` : limites `±650 m` + grille `160 m` des polygones de bâtiments (`insidePolygon` + `segmentDistance`).
  2. `landscape.blocked` : distance aux segments de murets/poteaux des 97 parcelles d'infill.
  3. `streetLife.blocked` : distance aux cercles des étals (`r=1.55`) et poteaux (`r=0.19`).
  4. `residents.blocked` : distance aux motos (`r=1.05`) et OBB orientée des berlines (`2.35 × 1.17`).
- **Réseau** : Aucune communication réseau de gameplay (client 100 % autonome après chargement des fichiers statiques ; seuls les liens externes dans `#placePanel` et `#sourcesPanel` pointent vers Google Maps / OSM / Poly Haven).
