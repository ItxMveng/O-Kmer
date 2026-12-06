# 05 — Guide d'exécution et de test

## 1. Prérequis observés dans l'environnement

- **Navigateur moderne avec WebGL activé** (WebGL2 recommandé pour le rendu Three.js `r170`).
- **Python 3** (vérifié : `Python 3.13.15`) pour servir les fichiers statiques avec les bons types MIME, **ou** tout serveur HTTP statique gérant `.js`, `.mjs`, `.json`, `.glb`, `.gltf`, `.hdr`, `.jpg`, `.png`.
- **Node.js** (vérifié : `v24.19.0`) pour exécuter la suite de tests unitaires et les outils d'audit.
- **Outils optionnels de préparation de données (`scripts/` et `tools/`)** :
  - PowerShell (Windows) pour [scripts/prepare-world.ps1](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/scripts/prepare-world.ps1).
  - Python 3 pour [scripts/prepare-landscape.py](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/scripts/prepare-landscape.py).
  - Node.js + paquets `tools/node_modules` (`@gltf-transform/cli`, `geotiff`, `proj4` ; attention : `tools/crop-satellite.mjs` importe aussi `sharp` qui n'est pas listé dans [tools/package.json](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/tools/package.json)).

---

## 2. Lancement du jeu (sans build requis)

Aucune compilation n'est nécessaire pour lancer la version actuelle : le dossier `dist/` contient directement les sources prêtes à être servies.

### Procédure recommandée (vérifiée)

Depuis la racine du dépôt `quartier-libre/` :

```powershell
python -m http.server 8080 --directory dist
```

Puis ouvrir dans le navigateur :
- Jeu principal (V2 Yaoundé) : `http://localhost:8080/` (équivalent à `http://localhost:8080/v2.html`)
- Visionneuse de modèles 3D : `http://localhost:8080/model-review.html`
- Prototype V1 archivé (si souhaité en ouvrant directement le dossier ou via un serveur sur `archive/v1`) : `archive/v1/index.html`

> **Attention concernant `serve.cjs`** : La commande `node serve.cjs` lance un serveur sur `http://localhost:8081`, mais `serve.cjs` renvoie `Content-Type: text/plain` pour les fichiers `.json`, `.glb`, `.gltf`, `.hdr`, `.jpg`, `.png` et `.mjs`. Privilégier `python -m http.server` en attendant la correction de `serve.cjs`.

---

## 3. Commandes en jeu (V2 actuelle)

- **Marcher** : `Z / Q / S / D` (AZERTY) ou `W / A / S / D` (QWERTY) ou `Flèches Haut / Bas`
- **Courir** : `Maj` (maintenu)
- **Regarder / Tourner la caméra** : Cliquer-glisser sur la scène 3D ou `Flèches Gauche / Droite`
- **Interagir (hub / dialogue)** : `E`
- **Ouvrir / Fermer la carte complète** : `M`
- **Afficher le rappel des commandes** : `H` ou bouton `? Aide`
- **Menu Pause** : `Échap` ou bouton `Menu`
- **Manette standard** : Stick gauche (déplacement), stick droit (caméra), `A`/croix (agir / valider), `L3` (courir), `Start` (pause), `B`/rond (retour/reprendre).
- **Tactile (`pointer: coarse`)** : Stick virtuel gauche, glisser sur la moitié droite, boutons `Courir` et `Agir`.

---

## 4. Exécution des tests existants

Depuis la racine du dépôt :

```powershell
node --test tests/*.test.mjs
```

### Résultat vérifié lors de l'audit

Les **15 tests répartis dans 3 fichiers** passent en ~337 ms :
- [tests/infill.test.mjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/tests/infill.test.mjs) : 4/4 tests réussis (`planInfill`).
- [tests/input.test.mjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/tests/input.test.mjs) : 7/7 tests réussis (`InputController`, `deadzone`, `readStandardGamepad`).
- [tests/localities.test.mjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/tests/localities.test.mjs) : 4/4 tests réussis (`sectorAt`, `placeType`, `googleMapsSearch`).

---

## 5. Régénération des données géographiques (hors ligne)

Uniquement si `data/yaounde.osm` est mis à jour :

1. Routes, bâtiments et lieux nommés (`dist/data/yaounde-world.json`) :
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/prepare-world.ps1
   ```
2. Zones ouvertes, cours d'eau et arbres (`dist/data/landscape.json`) :
   ```powershell
   python scripts/prepare-landscape.py
   ```

*(Ne pas exécuter `tools/crop-satellite.mjs` sans connexion réseau ni vérification de la dépendance `sharp`.)*
