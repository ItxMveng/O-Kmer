# TECHNICAL_EVOLUTION — Architecture technique cible et migration depuis la V2

## 1. Principes d'évolution

L'objectif est de faire évoluer la base V2 (`dist/v2.js` + modules Three.js `r170` + données OSM) vers une architecture modulaire capable de supporter un simulateur de vie, **sans réécriture complète ni complexité prématurée (pas d'ECS sur-ingéniéré)**.

### Stratégie de séparation `src/` vs `dist/`
- **Aujourd'hui** : `src/` ne contient que `input.mjs`, tandis que le vrai code du jeu vit dans `dist/` avec des copies dupliquées et des fichiers compactés sur une ligne.
- **Évolution recommandée** : placer l'ensemble des sources propres et lisibles sous `src/` (avec sous-dossiers `core/`, `world/`, `simulation/`, `entities/`, `ui/`, `audio/`) et soit servir directement avec importmap propre, soit utiliser un script léger de bundling/copie vers `dist/` (ex. Vite ou esbuild en build statique) tout en conservant les tests `node:test` sur les modules purs de logique métier.

---

## 2. Cartographie des systèmes : Réutilisation vs Création

| Système cible | État actuel dans le dépôt | Stratégie d'évolution |
|---|---|---|
| **World & Asset Management** | `world.js`, `landscape.js`, `infill-layout.js`, `street-life.js` | **Conserver et optimiser** : corriger `world.blocked()` inter-cellules, élargir `roadWidth()` (`trunk`), intégrer une grille de hauteur terrain (DEM), pré-calculer l'infill/ground-cover, supprimer les ~13,6 Mo d'assets inutilisés, découper par secteurs chargeables progressivement. |
| **Input System** | `src/input.mjs` / `dist/input.js` | **Réutiliser tel quel et étendre** : déjà prêt (`throttle`, `brake`, clavier physique, tactile, manette standard). Ajouter l'état véhicule et un remappage clavier optionnel. |
| **Time & Calendar System** | `dayHour` / `dayMode` basiques dans `v2.js` | **Extraire et étendre** : créer `TimeSystem` (minute, heure, jour de la semaine, période scolaire/ouvrable, émission d'événements horaires et journaliers). |
| **Weather System** | Absent (ciel HDR fixe + teinte jour/soir) | **Créer** : états météo (`clair`, `couvert`, `pluie`, `orage`), particules/gouttes légères, éclairage dynamique, impact sur audio et NPCs. |
| **Character System** | Absent (état anonyme dans `v2.js`) | **Créer** : définition déclarative des profils (Lycéen, Étudiant, Jeune actif, Chauffeur, Commerçant), identité, apparence, tenue active, stats. |
| **Life Simulation (Needs, Housing, Economy, Inventory)** | `state = { money, respect, ... }` dans `v2.js` | **Extraire et étendre** : modules purs testables sous Node (`NeedsSystem`, `EconomySystem`, `InventorySystem`, `HousingSystem`). |
| **Education & Career Systems** | Absents | **Créer (data-driven)** : progression scolaire (présence, notes, examens) et parcours pro/commerce/taxi alimentés par des définitions JSON. |
| **Activity & Routine / Schedule** | Boucle de livraison unique dans `v2.js` | **Remplacer** : moteur d'activités contextualisées (cours, service client, conduite taxi, tâches maison) déclenchées sur des zones/horaires. |
| **Relationship & Dialogue Systems** | `dialog()` basique dans `v2.js` | **Étendre** : graphe de dialogues JSON à conditions (heure, profil, relation, météo, besoins) + registre relationnel par PNJ. |
| **Event System** | Absent | **Créer** : gestionnaire d'événements/imprévus dynamiques basé sur des règles d'éligibilité et des cooldowns (coupure courant, pluie, panne, invitation). |
| **NPC Simulation System** | `residents.js` (70 clones aller-retour) | **Refondre progressivement** : séparation données PNJ / rendu 3D ; LOD comportemental (LOD 0/1/2) ; navigation sur graphe issu des segments routiers OSM. |
| **Traffic & Vehicle System** | Absent en V2 (véhicules statiques ; prototype conduite en V1) | **Réhabiliter V1 + étendre** : état `onFoot` / `inVehicle`, physique arcade réaliste (accélération, freinage, braquage, collisions), véhicules autonomes simples sur axes principaux. |
| **Spatial Audio System** | `ambience.js` (synthèse Web Audio) | **Conserver comme socle et étendre** : ajout de `PannerNode` 3D, banque d'ambiances/SFX libres avec culling de distance et ducking pendant dialogues. |
| **Save & Progression System** | `localStorage` (`quartier-libre-v2`) | **Étendre avec versionnement** : sérialisation structurée (`schemaVersion: 3`), migrations automatiques, gestion de slots (Nouvelle partie / Continuer / Réinitialiser). |

---

## 3. Diagramme d'architecture modulaire cible

```mermaid
flowchart TB
    subgraph Core["Noyau & Plateforme"]
        LOOP["GameLoop / StateManager"]
        BUS["EventBus léger"]
        INPUT["InputController (src/input.mjs)"]
        SAVE["SaveSystem (localStorage versionné)"]
    end

    subgraph Sim["Couche Simulation (Pure JS, testable Node.js)"]
        TIME["Time & Calendar"]
        WEATH["Weather"]
        CHAR["Character & Archetypes"]
        NEEDS["Needs (Énergie, Faim, Hygiène, Moral)"]
        ECO["Economy, Housing & Inventory"]
        PROG["Education & Career"]
        REL["Relationships & Dialogues"]
        EVT["Event System"]
        ACT["Activity & Routine Engine"]
    end

    subgraph World3D["Couche Monde 3D (Three.js r170)"]
        WLOAD["World & Sector Streaming (OSM + DEM Relief)"]
        BUILD["Procedural Buildings & Authentic Street Life"]
        VEH["Vehicle & Traffic System"]
        NPC3D["NPC Renderer & LOD (0/1/2)"]
        AUDIO["Spatial Audio (Ambience + PannerNode)"]
        UI["HUD, Carte Secteur, Dialogues, Mobile UI"]
    end

    LOOP --> INPUT
    LOOP --> TIME
    TIME --> BUS
    BUS --> NEEDS & WEATH & EVT & ACT & NPC3D & AUDIO
    CHAR --> ACT & PROG & ECO
    ACT --> ECO & PROG & REL & NEEDS
    Sim <--> SAVE
    Sim --> World3D
    INPUT --> VEH & UI
```

---

## 4. Garde-fous techniques pour éviter la sur-ingénierie

1. **Logique pure découplée de Three.js** : toute la simulation (`Time`, `Needs`, `Economy`, `Education`, `Career`, `Relationships`, `Events`) doit être écrite en JavaScript pur sans dépendance au DOM ni à Three.js, afin d'être testée en quelques millisecondes avec `node --test`.
2. **Data-driven sans moteur de scripts lourd** : décrire profils, dialogues, lieux d'activités, recettes de stands et événements dans des fichiers JSON structurés plutôt que dans du code impératif dispersé.
3. **Budget de performance mesuré** : aucune étape d'ajout visuel (relief, circulation, PNJ, pluie) ne doit être validée sans vérifier le budget mémoire, les draw calls et le maintien de ~30 FPS mobile / ~60 FPS PC.
