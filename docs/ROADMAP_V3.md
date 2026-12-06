# ROADMAP_V3 — Feuille de route coordonnée (Technique, Simulation, Authenticité)

Cette feuille de route révise la conception pour faire progresser de front les trois piliers du projet — **stabilité technique**, **simulation de vie** et **authenticité camerounaise** — avec des tests et optimisations continus **à chaque jalon**.

### Principes directeurs validés
- **Base technique** : Three.js et JavaScript natif (V2 comme base officielle, V1 comme référence historique/fonctionnelle), évolution progressive vers **Vite** (sans React ni TypeScript).
- **Architecture** : séparation stricte entre **couche simulation pure** (sous `src/`) et **couche monde 3D / plateforme** ; `dist/` destiné à devenir un build généré.
- **Plateformes** : **PC** comme plateforme principale de développement et de validation, tout en **préservant la compatibilité tactile et manette**.
- **Monde commun et zone pilote** : le périmètre de **400 m × 400 m** autour de Mvog-Mbi / Mvog-Atangana-Mballa est une **zone pilote** de développement et de validation ; **le reste du monde existant (`±650 m`) est conservé**. Les différents profils jouables partagent ce monde commun.

---

## Organisation en sprints graphiques

- **Sprint 01 — Cohérence du terrain et des infrastructures** : voirie, fondations, escaliers, trottoirs, poteaux et diagnostic. Priorité actuelle.
- **Sprint 02 — Identité géographique** : bâtiments emblématiques, architecture locale, végétation contextuelle.
- **Sprint 03 — Commerces de rue** : stands, kiosques, accessoires, activités commerciales.
- **Sprint 04 — Vie urbaine** : diversité des PNJ, véhicules et comportements autonomes.
- **Sprint 05 — Personnage jouable** : personnalisation, animations, caméra, interactions et immersion.

Les jalons de simulation de vie restent après l'ensemble des sprints graphiques et ne démarrent pas automatiquement.

## Vue d'ensemble des jalons

```mermaid
flowchart LR
    M0["Jalon 0<br/>Stabilisation & Socle V2"] --> M1A["Jalon 1A<br/>Relief, Végétation &<br/>Authenticité zone pilote"]
    M1A --> M1B["Jalon 1B<br/>Moteur commun de<br/>simulation de vie"]
    M1B --> M1C["Jalon 1C<br/>Parcours Lycéen"]
    M1C --> M1D["Jalon 1D<br/>Parcours Chauffeur de taxi"]
    M1D --> M1E["Jalon 1E<br/>Immersion, Population,<br/>Audio & Validation"]
    M1E --> M2["Jalon 2<br/>5 Profils, Trafic &<br/>Transitions de vie"]
    M2 --> M3["Jalon 3<br/>Météo, Événements &<br/>Audio complet"]
    M3 --> M4["Jalon 4<br/>Multi-secteurs &<br/>Publication"]
```

---

## Jalon 0 — Stabilisation et préparation technique (Mission 02)

**État courant** : sous Jalons 0.1 à 0.8, le socle V2 déjà présent a été sécurisé et les correctifs structurels confirmés ont été vérifiés. Les actifs potentiellement inutilisés restent conservés sans suppression.

- **Lot 0.1** : Sécurisation Git/working tree, instantané restaurable et baseline de mesures (tests, temps de chargement, FPS, captures multi-résolutions).
- **Lot 0.2** : Correction des interfaces (`#welcome`, `#missionBody`, `Respect`, `#status` discret, petites résolutions dont `774×695` et mobile).
- **Lot 0.3** : Navigation & états (`Échap` hiérarchique, blocage `M` en dialogue, `input.clear()`, `dayMode`, bouton **Nouvelle partie** avec confirmation ciblée et structure préparée pour profils multiples).
- **Lot 0.4** : Collisions & voirie (`world.blocked()` multi-cellules `160 m`, largeurs `trunk`/`trunk_link`/`primary_link`, hook `groundY(x, z)` préparatoire au relief, tests unitaires).
- **Lot 0.5** : Corrections graphiques ciblées (balcons, code mort `street-life.js`, matériaux dupliqués, teinte prudente de latérite).
- **Lot 0.6** : Serveur (`serve.cjs` MIME/HTTP), lien `model-review.html`, inventaire et audit des ~13,6 Mo d'assets sans suppression définitive.
- **Lot 0.7** : Définition de l'architecture cible (simulation pure vs monde 3D), source de vérité des doublons et plan de migration Vite.
- **Lot 0.8** : Premières optimisations sans risque (matériaux partagés, cache carte/routes, double chargement `shrub-lod.glb`) + mesures avant/après.

---

## Jalon 1 — Premier Prototype Vertical Jouable (« Vertical Slice »)

Découpé en **5 sous-jalons progressifs**, sur la **zone pilote 400 m × 400 m** (tout en conservant le reste du secteur `±650 m`), avec tests unitaires/navigateur et suivi de performance intégrés à chaque sous-jalon.

### Jalon 1A — Authenticité graphique, relief et aménagement de la zone pilote
- **Relief dès la base** : intégration de données d'altitude (DEM) sur la zone et fonction `groundY(x, z)` prise en compte par les routes, soubassements/fondations des bâtiments, déplacements et caméras.
- **Végétation structurante** : traiter les collines végétalisées, vallons, cours et arbres répertoriés comme éléments structurants du paysage (variété d'essences locales, zones humides, lisières).
- **Installations et transports de la zone pilote** : refonte réaliste d'après références vérifiées du stand de **poisson braisé**, du **call box / Mobile Money**, des **vendeuses de beignets/plantains**, du **taxi jaune** et du gabarit **moto *benskin***.
- **Tests & perf** : profilage draw calls/triangles après relief et nouveaux modèles, migration effective vers Vite/`src/` si validée après Jalon 0.

### Jalon 1B — Moteur commun de simulation de vie
- Implémentation de la **couche simulation pure** sous `src/simulation/` (zéro dépendance DOM/Three.js) : `TimeSystem` (horloge/calendrier), `NeedsSystem` (Énergie, Faim, Hygiène, Moral), `EconomySystem` (FCFA, dépenses utiles), `InventorySystem`, `HousingSystem`, `RelationshipSystem`, `ActivitySystem` et `SaveSystem` multi-profils (`v3`).
- Écran de **sélection / création de personnage** en nouvelle partie sur le monde commun partagé.
- **Tests & perf** : batterie complète de tests unitaires `node:test` sur toute la simulation pure.

### Jalon 1C — Premier parcours jouable du Lycéen
- Logement familial dans la zone pilote, réveil, tâches ménagères, hygiène, port de la tenue scolaire.
- Trajet jusqu'à l'établissement de la zone (*Collège Madeleine* / lycée de référence), cours, exercices/contrôles, récréation, amitiés et devoirs du soir.
- **Tests & perf** : tests de scénario sur une journée complète + contrôle FPS/mémoire.

### Jalon 1D — Parcours jouable du Chauffeur de taxi
- Réhabilitation complète de la **conduite** (inspirée V1, branchée sur `InputController` clavier/tactile/manette et adaptée au relief `groundY`).
- Prise en charge de passagers, **négociation des tarifs**, gestion du **carburant**, entretien au garage, versement journalier et revenus nets.
- **Tests & perf** : tests de collisions véhicule sur pentes et intersections + mesure FPS en conduite.

### Jalon 1E — Immersion, population, audio et validation globale
- Déploiement sur la zone pilote de PNJ nommés et figurants locaux (uniformes scolaires, tenues de quartier) avec routines horaires et LOD (0/1/2).
- Intégration du `SpatialAudioSystem` (`PannerNode` : ambiance carrefour, marché, crépitement braises, moteurs/klaxons, pluie sur tôle).
- **Validation globale du Vertical Slice** : 3 journées consécutives jouables pour les deux profils sur PC (+ vérifications tactiles/manette), tests E2E Playwright et bilan de performances.

---

## Jalon 2 — Extension des parcours et vie urbaine complète
- Ajout des profils **Étudiant** (*Institut Siantou Supérieur*), **Jeune actif** et **Commerçant** (*Marché de Mvog Mbi*), plus **passerelles / transitions entre étapes de vie**.
- Généralisation du relief et de la différenciation architecturale à l'ensemble du secteur Yaoundé, plus **circulation routière autonome** sur les axes principaux.
- Tests continus et suivi du budget mémoire/FPS.

---

## Jalon 3 — Événements dynamiques, météo et identité culturelle approfondie
- `WeatherSystem` (soleil, averses tropicales, orages) et `EventSystem` (embouteillages, coupures ENEO, pannes, fêtes de quartier, matchs, entraide).
- Enrichissement linguistique (français, anglais, camfranglais contextuel) et extension de l'audio spatialisé (écoles, bars, ateliers, foyers).

---

## Jalon 4 — Multi-secteurs, optimisation finale et publication
- Streaming progressif par secteurs autour du joueur, compression d'assets (WebP/KTX2), ciblage mesuré **≥ 30 FPS mobile / ≥ 60 FPS PC** sur sessions longues (≥ 20 min).
- Tests matériels complets (PC, smartphones tactiles, manettes physiques), vérification finale des licences/crédits et mise à jour de `README.md`.

## Point de livraison — environnement et simulation prototype

- Révision du socle routier, matériaux, végétation, commerces, modèles procéduraux et réseau électrique.
- Première couche de simulation et avatar : objectifs, besoins, activités simplifiées, achats, journal, conduite cinématique.
- Validation Node : 67 tests. Validation visuelle complète et matériel réel non réalisées (navigateur local bloqué). Les jalons restent partiels.
- Étapes suivantes : valider le rendu, intégrer des assets humains/véhicules détaillés, modéliser les repères exacts, développer les intérieurs, les routines et activités narratives, le trafic et les relations.
