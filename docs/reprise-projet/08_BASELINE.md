# 08 — Baseline technique et fonctionnelle (Lot 0.1 — Pré-Jalon 0)

Ce document fige l'état exact du projet **avant toute modification du Jalon 0**, afin de garantir la traçabilité, la reproductibilité et la comparaison objective avant/après.

---

## 1. État Git et sauvegarde de référence

- **Branche active** : `main`
- **Dernier commit** : `dfae1714e7a7a16fe724f1f9fa81643922ca55d0` (*"Update Site source"*, `2026-12-03 17:34:28 +0100`), correspondant à la V1 « Bonamboa ».
- **Fichiers modifiés non indexés (V1 → V2)** :
  - `dist/index.html` (remplacé par la copie de `dist/v2.html`)
  - `dist/game.js` (diff d'une ligne de génération de grille + saut de ligne final, par rapport au commit V1)
- **Fichiers non suivis principaux** :
  - `CONCEPTION-V2.md`, `.gitignore`, `archive/v1/*`, `src/input.mjs`, `tests/*.test.mjs`, `scripts/*`, `tools/*`, `data/*`, `docs/*`, et tous les modules V2 dans `dist/` (`v2.html`, `v2.js`, `v2.css`, `world.js`, `landscape.js`, `street-life.js`, `residents.js`, `ambience.js`, `infill-layout.js`, `input.js`, `input.mjs`, `localities.js`, `localities.mjs`, `model-review.html`, `model-review.js`, `assets/*`, `data/*`, `vendor/loaders/*`, `vendor/utils/*`).
- **Instantané restaurable créé** :
  - Copie intégrale des 20 fichiers source/serveur pré-Jalon 0 sauvegardée hors dépôt dans `C:\Users\Mveng\.gemini\antigravity\brain\191a4b15-0b51-4435-a272-bdc7dd0dc28c\scratch\pre-jalon0-snapshot\`.
  - Aucune commande Git destructive (`reset --hard`, `clean -fd`, `push`) exécutée.

---

## 2. Identification V1 vs V2 et doublons initiaux

| Groupe | Fichiers | Rôle / Statut initial |
|---|---|---|
| **V1 archivée** | `archive/v1/{index.html,game.js,style.css}` | Prototype Bonamboa conservé comme référence. |
| **V1 orpheline dans `dist/`** | `dist/game.js`, `dist/style.css` | Non chargés par `dist/index.html` (identiques à `archive/v1/`). |
| **Doublons HTML** | `dist/index.html` ≡ `dist/v2.html` | SHA256 identique (`8EEA2BF9...`). |
| **Doublons Input** | `src/input.mjs` ≡ `dist/input.js` ≡ `dist/input.mjs` | SHA256 identique (`C504319C...`). |
| **Doublons Localities** | `dist/localities.js` ≡ `dist/localities.mjs` | SHA256 identique (`39BE5DA3...`). |
| **Tests** | `tests/{infill,input,localities}.test.mjs` | 15 tests existants. |

---

## 3. Résultats des tests unitaires avant intervention

- **Commande initialement documentée** : `node --test tests/*.test.mjs` (baseline antérieure : 15 tests).
- **Revalidation du 5 décembre 2026** : `node --test tests/*.test.mjs` (Node.js disponible dans l'environnement).
- **Résultat confirmé** : **19 / 19 tests réussis**, 0 échec, durée après correction `285.598 ms` :
  - `tests/infill.test.mjs` : 4/4
  - `tests/input.test.mjs` : 7/7
  - `tests/localities.test.mjs` : 4/4
  - `tests/world.test.mjs` : 4/4
- **Serveur local** : `node serve.cjs` répond sur `http://localhost:8081/` avec HTTP 200.

---

## 4. Conditions et limites de mesure navigateur

- **Serveur HTTP** : `python -m http.server 8080 --directory dist` (`Python 3.13.15`) sur Windows (`localhost:8080`).
- **Navigateur observateur** : Webview automatisée Chromium intégrée à l'environnement de test (sans accélération matérielle dédiée garantie ni périphérique tactile/manette physique branché).
- **Limites connues de l'outil de mesure** :
  - Les `console.warn` non-erreurs et les métriques internes WebGL (`renderer.info`) ne sont pas remontés automatiquement dans la console HUD (seules les erreurs console et requêtes réseau HTTP sont relevées).
  - La session étant desktop non tactile, `#touchControls` reste masqué par la media query `@media(pointer:coarse)` même à `390×844`.
  - L'audio Web Audio API n'est pas vérifiable auditivement dans cet environnement automatisé.

---

## 5. Mesures navigateur de référence (`http://localhost:8080/`)

### 5.1 Chargement et réseau (`1280×720`)
- **Statut HTTP** : `200`, **50 requêtes réseau au total, 0 échec** (`22` fetch, `15` images JPG PBR, `13` scripts JS).
- **Doublon réseau observé** : `assets/shrub-lod.glb` est téléchargé **2 fois** (une fois par `addProps()` dans `v2.js`, une fois par `addGroundCover()` dans `landscape.js`).
- **Temps de chargement** :
  - `domcontentloaded` : **781 ms**
  - `#welcome` visible (fin d'initialisation 3D) : **24 838 ms** (~24,84 s)
  - Événement `load` : **25 351 ms** (~25,35 s)
- **Erreurs console** : **0** erreur non gérée relevée.

### 5.2 Framerate et population (`1280×720`)
- **FPS relevé dans `#fps` (via `#pausePanel`)** : **24 à 28 FPS** (`24`, `27`, `28 FPS` selon les fenêtres de 2 s).
- **Population instanciée (`data-population`)** : `{"cars":85,"motorcycles":110,"pedestrians":70}` ; `data-infill="97"`, `data-mapped-trees="2145"`, `data-ground-cover="1950"`.

### 5.3 État des interfaces et résolutions mesurées

| Résolution | Chevauchements sur `#welcome` | Anomalies HUD en jeu |
|---|---|---|
| **1280 × 720** | `.welcomeCopy` chevauche `header .wordmark` (`92.85 × 41.05 px`) **et** `#mapPanel` (`334.66 × 170 px`) ; `#play` est **100 % à l'intérieur de `#mapPanel`**. | `#mission` caché / `#missionBody` masqué en CSS ; `Respect` absent ; `#status` (`#fps`, `#speed`, etc.) caché dans `#pausePanel`. |
| **774 × 695** | `.welcomeCopy` chevauche `header .wordmark` (`133.30 × 18.78 px`) **et** `#mapPanel` (`366.50 × 158.78 px`) ; `#play` est **100 % dans `#mapPanel`**. | Mêmes défauts HUD + barre de défilement dans `#pausePanel`. |
| **1920 × 1080** | Bas de `.welcomeCopy` chevauche le haut de `#mapPanel` (`283.46 × 11.25 px`). | Mêmes défauts HUD. |
| **390 × 844 (mobile)** | Bas de `.welcomeCopy` chevauche le haut de `#mapPanel` (`266.96 × 2.89 px`). | 0 chevauchement entre éléments HUD visibles (`header`, `#mapPanel`, `#helpToggle`), mais `#touchControls` non actif sur navigateur desktop non tactile. |

### 5.4 Navigation des overlays et captures
- **`#placePanel` + `Échap`** : ferme `#placePanel` et revient directement en jeu au lieu de revenir à `#fullMap` (2e `Échap` ouvre `#pausePanel`).
- **`#sourcesPanel` + `Échap`** : ferme `#sourcesPanel` et revient directement en jeu au lieu de revenir à `#pausePanel`.
- **Bouton Nouvelle partie** : inexistant en V2.
- **Capture visuelle initiale** : enregistrée dans `C:/Users/Mveng/.gemini/antigravity/brain/191a4b15-0b51-4435-a272-bdc7dd0dc28c/browser_evidence/00db9fdd-1f2b-46ee-baf6-bc9d61c1252f/final_step_16.png` (HUD en jeu sur `Rue 4.018` / `Mvog-Atangana-Mballa`).
