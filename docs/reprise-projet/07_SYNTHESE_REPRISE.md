# 07 — Synthèse de reprise du projet

## 1. Ce qui a été compris du jeu

**Quartier Libre** est un jeu 3D en monde ouvert dans le navigateur (Three.js `r170`, sans backend) ancré dans l'atmosphère et la géographie réelle du Cameroun (Yaoundé dans la V2 active).

Le dépôt contient à la fois :
- Une **V1 archivée** (*Bonamboa*, `archive/v1/`), petit prototype stylisé mais complet fonctionnellement (3 missions scénarisées, taxi pilotable, PNJ nommés).
- Une **V2 en cours de construction** dans `dist/` (`index.html` → `v2.js`), qui a effectué un saut majeur vers un rendu réaliste basé sur des données OpenStreetMap de Yaoundé (`239` routes, `2 562` bâtiments, `34` lieux réels, textures PBR Poly Haven, ciel HDR, modèles GLB), mais dont la couche gameplay a été réduite au minimum pendant la refonte technique.

---

## 2. Objectif principal et fonctionnement actuel

- **Objectif du produit** : Permettre d'explorer librement un quartier de Yaoundé à pied (et à terme en véhicule), de découvrir des repères réels et de vivre des histoires/services locaux rémunérés en FCFA et en réputation (`Respect`).
- **Fonctionnement actuel (V2)** :
  - L'utilisateur charge la scène 3D (~21,4 s en local), passe l'écran d'accueil et se déplace en vue subjective (`ZQSD/WASD`, tactile ou manette).
  - La minicarte, la grande carte (`M`), l'annuaire des lieux réels OSM, l'ambiance sonore synthétique, la qualité dynamique et la sauvegarde `localStorage` fonctionnent.
  - Le gameplay actif se résume à marcher entre 6 anneaux au sol pour prendre et rendre des livraisons génériques identiques contre des FCFA et du Respect.

---

## 3. Niveau de maturité

**Prototype technique avancé pour le monde 3D / Alpha précoce pour le jeu.**

- **Architecture monde & rendu** : solide base modulaire (`world.js`, `infill-layout.js`, `landscape.js`, `street-life.js`, `residents.js`, `localities.js`, `input.js`, `ambience.js`).
- **Gameplay & finition** : incomplet (pas de véhicules pilotables, pas de PNJ incarnés pour les missions, pas d'économie utilisable, bugs d'interface en jeu).
- **Hygiène dépôt** : état de transition non commité (`dist/index.html` basculé sur V2, fichiers V1 orphelins, fichiers dupliqués entre `src/` et `dist/`, code minifié en longues lignes).

---

## 4. Points forts

1. **Identité et ancrage réel rigoureux** : exploitation réelle d'OpenStreetMap, traçabilité des licences et limites (`sourcesPanel`, `model-credits.json`, `satellite-audit.json`, `visual-references.json`).
2. **Rendu 3D atmosphérique crédible sans dépendances lourdes** : Three.js local, matériaux PBR, HDRI, chunking (`160 m` / `100 m` / `60 m`) avec fusion de géométries et `InstancedMesh` pour les arbres et arbustes.
3. **Accessibilité multi-entrées préparée** : module [src/input.mjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/src/input.mjs) propre, gérant AZERTY/QWERTY par `e.code`, tactile et manette standard, couvert par des tests unitaires.
4. **Audio zéro-asset** : ambiance sonore contextuelle générée par Web Audio API.

---

## 5. Principales faiblesses

1. **Régression fonctionnelle par rapport à la V1** : disparition de la conduite de taxi et des missions scénarisées multi-étapes.
2. **UX de mission et d'accueil cassée** : le CSS masque la destination de la mission en jeu (`body.inGame #mission p`), cache le `Respect` et le `#status` (FPS/vitesse), et fait chevaucher l'accueil avec le HUD sur `774×695` px.
3. **Absence de boucle de récompense** : l'argent et le respect gagnés ne servent à rien.
4. **Temps de chargement et charge CPU élevés** : ~21,4 s d'initialisation, ~29–30 FPS en navigateur headless, ~13,6 Mo d'assets inutilisés dans `dist/assets/`.
5. **Dette de structure** : code minifié à la main sur des lignes de plusieurs Ko, fichiers dupliqués (`input`, `localities`, `index.html`/`v2.html`), `serve.cjs` défaillant sur les types MIME, tests absents sur le rendu et les collisions monde.

---

## 6. Erreurs prioritaires à traiter

1. **Corriger le HUD en jeu et l'écran d'accueil** (`dist/v2.css`, `dist/v2.js`) : rendre la destination de mission, le respect et le HUD lisibles ; masquer le HUD sous `#welcome`.
2. **Assainir le dépôt et les doublons** : clarifier `src/` vs `dist/`, supprimer les fichiers V1 orphelins de `dist/`, corriger `serve.cjs`.
3. **Corriger la collision inter-cellules et les largeurs de voirie** dans [dist/world.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/world.js).
4. **Réintroduire la conduite et des personnages/missions incarnés** (cohérence avec la V1 et [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md)).

---

## 7. Éléments qui restent incertains (questions ouvertes)

1. **Statut officiel du code V2 actuel dans `dist/`** : [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md) indique que le prototype dans `dist/` ne doit pas être publié et que `src/input.mjs` n'est pas encore intégré, mais `dist/v2.js` a depuis été créé et branché sur `dist/index.html`. Faut-il consolider et améliorer cette base V2 actuelle, ou repartir d'une structure neuve dans `src/` ?
2. **Conduite et circulation** : la conduite (taxi jaune / moto-taxi) doit-elle être prioritaire dès les prochaines étapes dans le secteur Yaoundé ?
3. **Outillage de développement** : souhaitez-vous rester sur du JS natif sans bundler (en formatant simplement `dist/` ou en servant `src/`) ou introduire un bundler léger (ex. Vite) pour séparer proprement `src/` et `dist/` ?
4. **Cibles de performance et appareils** : quels appareils cibles (PC / smartphone Android précis) font référence pour les objectifs de chargement et de FPS ?

---

## 8. Prochaines actions recommandées

1. **Valider les réponses aux questions ci-dessus** et valider l'audit.
2. **Exécuter la Phase 1** (nettoyage Git / déduplication, correctifs CSS/HUD d'accueil et de mission, correction `serve.cjs`).
3. **Exécuter la Phase 2** (correction collisions grille `world.js`, largeurs `trunk`, bouton nouvelle partie).
4. **Planifier la Phase 3** (réintroduction du taxi pilotable et des vraies missions scénarisées).
