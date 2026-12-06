# GAME_DESIGN_DOCUMENT — Quartier Libre

## 1. Boucle principale de gameplay (Core Loop)

Contrairement à la boucle actuelle de `dist/v2.js` limitée au transport de colis entre 6 points fixes, la boucle de **Quartier Libre** s'articule autour de la **journée d'un habitant** :

```mermaid
flowchart TD
    A["Réveil au logement (Horloge + Météo + État du jour)"] --> B["Préparation (Hygiène, Tenue, Repas, Tâches familiales)"]
    B --> C["Planification libre (Obligations vs Opportunités)"]
    C --> D["Déplacement dans Yaoundé (À pied, Taxi, Benskin, Véhicule propre)"]
    D --> E["Activité principale du profil (Cours, Travail, Conduite, Commerce)"]
    D --> F["Imprévus dynamiques (Pluie, Embouteillage, Coupure ENEO, Rencontre)"]
    E --> G["Interactions sociales, Loisirs & Dépenses utiles"]
    F --> G
    G --> H["Retour au logement (Devoirs/Bilan, Repos, Sommeil)"]
    H -->|"Passage de journée / Sauvegarde"| A
```

### Trois échelles de progression
1. **Échelle horaire / journalière** : gérer son temps de trajet, honorer ses engagements (heure d'ouverture du commerce, sonnerie du lycée, course), maintenir ses besoins à un niveau confortable.
2. **Échelle hebdomadaire / mensuelle** : payer le loyer ou les factures, réussir les contrôles/examens, développer sa clientèle ou sa réputation, entretenir ses relations.
3. **Échelle de vie (long terme)** : obtenir un diplôme, accéder à un premier emploi ou à son propre taxi/échoppe, devenir autonome, soutenir sa famille, débloquer la transition vers un autre stade de vie.

---

## 2. Préservation des acquis V1 et V2

| Élément existant | Décision | Intégration dans le GDD |
|---|---|---|
| Secteur réel Yaoundé (`yaounde-world.json`, `landscape.json`) | **Conserver et enrichir** | Utiliser les vrais établissements OSM déjà présents (`Collège Madeleine`, `Institut Siantou Supérieur`, `Marché de Mvog Mbi`, pharmacies, banques, restaurants) comme lieux d'activités réels (sans usurper les enseignes privées pour des personnages fictifs). |
| Détection de secteurs (`localities.js`) | **Conserver** | Base pour l'ancrage géographique (Mvog-Mbi, Mvog-Atangana-Mballa, Olézoa, Nkolndongo, Montée Zoé). |
| Carte complète + recherche (`#fullMap`) | **Conserver et étendre** | Ajouter filtres par type d'activité (écoles, marchés, arrêts de taxi, commerces ouverts, événements du jour) et itinéraire conseillé. |
| Contrôles multi-supports (`input.js`) | **Conserver et compléter** | Exploiter `throttle`/`brake` pour la conduite, finaliser le focus manette et les boutons contextuels tactiles. |
| Dialogues à choix (`v2.js` / V1) | **Étendre** | Conserver le ton chaleureux camerounais (V1 : Mama Rose, Aïssa, Junior) avec embranchements liés à l'heure, la relation et l'état du joueur. |
| Conduite du taxi (V1 `archive/v1/game.js`) | **Réhabiliter en V2** | Réintroduire l'entrée/sortie et la physique de conduite avec prise en charge de passagers, négociation et carburant. |

---

## 3. Systèmes de gameplay principaux

### 3.1 Temps, calendrier et rythme
- Cycle jour/nuit continu avec horloge lisible (`HH:MM`, jour de la semaine, période : semaine scolaire/ouvrable, samedi, dimanche).
- Rythme calibré pour rester jouable (ex. `1 minute réelle = 30 à 45 minutes de jeu`, ajustable ou accélérable lors des attentes/sommeil).
- Les lieux (lycées, marchés, call box, braiseries du soir, bars) ont des horaires d'activité cohérents.

### 3.2 Besoins sans friction punitive
- **5 jauges simples** : **Énergie** (sommeil), **Faim**, **Hygiène**, **Moral**, **Santé/Forme** (optionnelle ou dérivée).
- Un besoin bas n'inflige pas de « Game Over » brutal : il réduit l'efficacité (concentration en cours, endurance à la course, humeur perçue par les interlocuteurs) et pousse naturellement le joueur vers des solutions ancrées dans le quartier (manger un plantain/poisson braisé ou des beignets-haricots, se reposer chez soi, discuter avec un ami ou jouer un match).

### 3.3 Économie et coût de la vie (FCFA)
- **Dépenses réelles et utiles** : repas de rue (200–2 500 FCFA), transport en taxi collectif/course (300–1 500 FCFA) ou moto-taxi (100–500 FCFA), crédit téléphonique / data au call box, fournitures scolaires, carburant et vidange, réapprovisionnement de stock, participation aux frais familiaux ou loyer mensuel.
- **Revenus contextualisés** : argent de poche ou petits services (lycéen), bourse/petits boulots (étudiant), salaire/primes (jeune actif), courses et négociation (chauffeur), marge sur ventes (commerçant).

### 3.4 Langage, ton et relations
- Les dialogues adaptent le registre selon l'interlocuteur et la situation : français camerounais courant, anglais (quartiers/interlocuteurs anglophones ou contextes bilingues), expressions de camfranglais naturelles (*« on est ensemble »*, *« ça dit quoi ? »*, *« le mbom »*, *« gérer »*, *« le do »*) sans surjeu artificiel.
- Système d'affinité et de confiance (`Inconnu`, `Connaissance`, `Habitué`, `Ami / Proche`, `Conflit`) influençant les prix négociés, les recommandations d'emploi/stage, les aides familiales et les invitations.

---

## 4. Conditions d'échec, d'équilibre et de réussite

- **Pas de défaite définitive (« Game Over » punitif)** : en cas d'épuisement, de panne financière ou d'échec à un examen/contrat, le jeu bascule sur des **conséquences narratives et matérielles** (rattrapage scolaire, aide ou reproche familial, emprunt/tontine à rembourser, perte de confiance d'un patron/client, nuit passée chez un proche).
- **Objectifs personnels & étapes de vie** : chaque profil possède des jalons court/moyen/long terme (ex. réussir le trimestre, valider un stage, économiser pour ouvrir son propre stand ou acheter sa voiture, soutenir sa famille), avec possibilité de **continuer en bac à sable** ou d'évoluer vers l'étape de vie suivante.
