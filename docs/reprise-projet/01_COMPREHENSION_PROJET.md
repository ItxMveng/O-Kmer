# 01 — Compréhension du projet : Quartier Libre

## 1. Présentation générale

**Quartier Libre** est un jeu vidéo 3D en monde ouvert jouable dans le navigateur (WebGL via Three.js `r170`), inspiré des quartiers populaires du Cameroun.

L'exploration du dépôt révèle **deux états successifs** du projet coexistant dans l'espace de travail :

1. **V1 — Prototype stylisé « Bonamboa »** (dernier commit Git `dfae171`, archivé dans `archive/v1/` et partiellement présent en fichiers orphelins `dist/game.js`, `dist/style.css`) :
   - Quartier fictif de ~188 m × 188 m inspiré de Douala.
   - Géométrie purement procédurale à base de primitives (`BoxGeometry`, `SphereGeometry`, `CylinderGeometry`).
   - 3 missions scénarisées fixes (Mama Rose, Junior, Aïssa) et un taxi jaune jaune pilotable.
   - Décrit dans [README.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/README.md).

2. **V2 — Prototype réaliste « Yaoundé » (état actif non commité dans `dist/`)** :
   - Le point d'entrée [dist/index.html](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/index.html) a été remplacé par une copie identique de [dist/v2.html](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.html) et exécute [dist/v2.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/v2.js).
   - Monde reconstruit à partir d'une extraction OpenStreetMap réelle de Yaoundé (secteurs approximatifs : Mvog-Mbi, Mvog-Atangana-Mballa, Olézoa, Nkolndongo, Montée Zoé) sur une zone de ~1 336 m × 1 336 m (bornée à `±650 m` pour le joueur).
   - Matériaux PBR photographiques (Poly Haven CC0), ciel HDR (`sky.hdr`), modèles 3D glTF/GLB (berline, moto, personnage animé, mobilier, arbres et arbustes).
   - Note historique : [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md) décrit une étape intermédiaire où la V2 n'était pas encore intégrée (`src/input.mjs` y est mentionné comme non encore intégré), alors que l'état actuel du répertoire de travail intègre déjà cette base dans `dist/v2.js` et `dist/input.js`.

---

## 2. Concept, genre et univers (V2 actuelle)

- **Genre** : Jeu d'exploration et de simulation de vie / livraisons en monde ouvert à la première personne (vue subjective à hauteur d'yeux `1.72 m`).
- **Univers** : Un secteur réel de Yaoundé (centré autour de `3.851° N, 11.520° E`), combinant :
  - **Données réelles OpenStreetMap** : 239 tracés routiers (`1 661` segments), 2 562 emprises de bâtiments, 34 lieux nommés (pharmacies, marchés, banques, boulangeries, restaurants, etc.), 35 zones naturelles/ouvertes, 20 cours d'eau et 2 519 arbres cartographiés.
  - **Reconstitution scénique** : 97 bâtiments de remplissage (`infill`) avec cours et auvents, ~95 étals de rue (alimentation, couture, coiffure, call box, quincaillerie, braiserie), ~150 devantures commerciales sur bâtiments existants, poteaux électriques avec câbles, 85 berlines jaunes garées, 110 motos garées et 70 piétons animés.
  - **Audio synthétisé** : Ambiance urbaine procédurale via Web Audio API (bruit rose filtré, bourdonnement moteur proportionnel à la proximité des voitures, bruits de pas adaptés au revêtement, chants d'oiseaux et klaxons).
- **Rôle du joueur** : Un habitant/coursier à pied qui parcourt le quartier, découvre les secteurs et lieux réels, et rend des services de livraison entre 6 points de rencontre fictifs.

---

## 3. Objectifs, règles et mécaniques

### Fonctionnalités réellement implémentées (V2)

1. **Exploration libre à pied** :
   - Déplacement omnidirectionnel (`ZQSD` / `WASD` / flèches haut-bas, stick tactile gauche, stick gauche manette) à `3.1 m/s` (marche) ou `6.2 m/s` (course avec `Maj` / `L3` / bouton tactile).
   - Orientation caméra libre (`glisser la souris`, `flèches gauche/droite`, zone tactile droite, stick droit manette).
   - Collisions contre les limites de zone (`±650 m`), bâtiments, murets/poteaux de cours, étals/poteaux électriques et véhicules garés.
2. **Découverte de secteurs et de repères** :
   - Détection du secteur approximatif par proximité ([dist/localities.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/localities.js)) avec notification d'arrivée (`#districtArrival`).
   - Détection des 6 hubs de rencontre à moins de 20 m (`state.visited`, toast de découverte) et affichage contextuel des lieux OSM nommés à moins de 24 m (`#landmarkHint`).
3. **Boucle de services / livraisons** :
   - 6 points de rencontre (`Le rendez-vous` / Nadine, `Le comptoir` / Armand, `La cour des voisins` / Mado, `Le foyer` / Junior, `Le dépôt` / Estelle, `Le coin du marché` / Patrick), matérialisés par des anneaux dorés/verts au sol et des panneaux flottants.
   - Interaction (`E` / bouton `A` manette / bouton tactile `Agir`) à moins de 5 m : acceptation d'une course vers un autre hub calculé déterministement (`(hub.id + 1 + state.completed % (hubs.length - 1)) % hubs.length`).
   - Rémunération calculée selon la distance à vol d'oiseau : `Math.round((500 + distance * 2) / 100) * 100` FCFA.
   - À l'arrivée, dialogue à 2 choix : prendre la totalité de la somme (`respect +1`) ou laisser `300 FCFA` à la caisse du quartier (`respect +2`).
   - Possibilité d'annuler un service en cours en parlant à un autre hub.
4. **Navigation et carte du secteur** :
   - Minicarte circulaire en temps réel (routes, bâtiments proches, position/orientation joueur, hubs, destination).
   - Carte complète (`M` ou menu) avec recherche textuelle de lieux réels OSM (`#placeSearch`), fiche descriptive (`#placePanel`), pose de repère personnel (`waypoint`, disparaissant à moins de 15 m) et lien externe Google Maps.
5. **Paramètres et persistance** :
   - Qualité graphique (`auto`, `low`, `medium`, `high`) avec rétrogradation automatique en `low` si le framerate passe sous 25 FPS pendant 3 fenêtres de 2 s.
   - Moment de la journée (`morning`, `afternoon`, `evening`, `cycle` progressif).
   - Volume de l'ambiance sonore.
   - Sauvegarde locale automatique dans `localStorage` sous la clé `quartier-libre-v2` (argent, respect, nombre de services terminés, course active, hubs visités, distance parcourue, position, yaw, tutoriel vu).

### Fonctionnalités prévues / documentées mais non implémentées dans V2

| Élément | Source qui le mentionne | État réel dans `dist/v2.js` |
|---|---|---|
| **Conduite de véhicules (taxi / moto)** | [README.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/README.md), [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md), `throttle`/`brake` dans [src/input.mjs](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/src/input.mjs), présent en V1 | **Non implémenté** : les 85 berlines et 110 motos sont purement statiques (obstacles). |
| **Missions scénarisées / embranchements** | [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md) | **Non implémenté** : boucle infinie de livraisons génériques entre 6 anneaux au sol sans PNJ dédié. |
| **Économie / achats / conséquences du respect** | [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md) | **Non implémenté** : l'argent (FCFA) et le respect s'incrémentent sans aucun usage ni seuil. |
| **Relief réel de Yaoundé** | `fidelity.terrain` dans `yaounde-world.json`, `#sourcesPanel` | **Non implémenté** : terrain parfaitement plat à `y = 0`. |
| **Réinitialisation / Nouvelle partie** | Présent en V1 (`#reset`) | **Absent en V2** : aucun bouton pour réinitialiser la sauvegarde `quartier-libre-v2`. |
| **Conditions de victoire / défaite** | — | **Aucune** : jeu bac à sable infini sans échec ni fin de partie. |
| **Multi-secteurs / streaming progressif / voix locales** | [CONCEPTION-V2.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/CONCEPTION-V2.md), [README.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/README.md) | **Non implémenté** : un seul secteur chargé d'un bloc au démarrage ; audio 100 % synthétisé. |

---

## 4. Boucle principale de gameplay (V2 actuelle)

```mermaid
flowchart TD
    A["Chargement JSON + PBR + GLB + HDR"] --> B["Écran d'accueil (#welcome)"]
    B -->|"Clic 'Explorer Yaoundé'"| C["Exploration libre à pied"]
    C --> D{"Proximité d'un lieu ou hub ?"}
    D -->|"Hub < 20m (1ère fois)"| E["Découverte enregistrée + toast"]
    D -->|"Lieu OSM < 24m"| F["Indication repère (#landmarkHint)"]
    D -->|"Hub < 5m + touche E/A"| G{"Service actif ?"}
    G -->|"Non"| H["Proposition de course (dialogue)"]
    H -->|"Accepter"| I["Service actif : suivi sur carte / HUD"]
    I --> C
    G -->|"Oui, bon destinataire"| J["Dialogue de livraison : choix FCFA vs Respect"]
    J --> K["Mise à jour argent, respect, completed + save()"]
    K --> C
    G -->|"Oui, autre hub"| L["Rappel destination ou annulation"]
    L --> C
    C -->|"Touche M / Menu"| M["Carte du secteur + recherche + repère personnel"]
    M --> C
```

---

## 5. Écrans et flux utilisateur

1. **Écran de chargement (`#loading`)** : barre de progression (`5 %` → `100 %`), bouton `Réessayer` en cas d'échec WebGL ou réseau.
2. **Écran d'accueil (`#welcome`)** : titre, rappel des commandes, bouton `Explorer Yaoundé` (`#play`), avertissement sur le statut de développement.
3. **HUD en jeu (`body.inGame`)** : solde FCFA + bouton `Menu` en haut à droite, encart mission (`#mission`), notification de secteur (`#districtArrival`), minicarte circulaire + secteur + rue (`#mapPanel`), bouton `? Aide` (affiche le bandeau `<footer>` pendant 9 s), invite d'interaction (`#interaction`), toasts (`#toast`), contrôles tactiles sur écran tactile (`pointer: coarse`).
4. **Menu Pause (`#pausePanel`)** : `Reprendre`, `Voir la carte du secteur`, `Qualité graphique`, `Moment de la journée`, `Volume de l'ambiance`, `Rappeler les commandes`, `Données et ressources ouvertes`, `Revenir au point de départ` (`#unstuck`), statut de sauvegarde et bloc `#status` (périphérique, FPS, heure, vitesse).
5. **Dialogue (`#dialogPanel`)** : locuteur, titre, texte, boutons de choix.
6. **Carte du secteur (`#fullMap`)** : canvas 1000×760, annuaire filtrable des lieux OSM (`#placeSearch`, `#placeList`).
7. **Fiche lieu (`#placePanel`)** : type, nom, secteur estimé, bouton `Indiquer sur ma carte`, lien Google Maps.
8. **Sources et crédits (`#sourcesPanel`)** : licences OSM ODbL, Poly Haven CC0, Mint CC0, Bake3D CC BY 4.0, liens de téléchargement des données.
9. **Page annexe de revue des modèles (`dist/model-review.html`)** : visionneuse 3D isolée des 5 modèles `.glb` principaux (`taxi-sedan`, `person-animated`, `plastic-stacking-chair`, `patio-umbrella`, `tyre`).
