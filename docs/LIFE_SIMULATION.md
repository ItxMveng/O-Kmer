# LIFE_SIMULATION — Conception du système de simulation de vie

## 1. Principes de design

1. **Modularité découplée** : La simulation tourne sur une horloge logique centralisée (`TimeSystem`) et publie des événements (`hourChanged`, `dayChanged`, `weatherChanged`, `needThreshold`) auxquels réagissent les besoins, routines, commerces et PNJ.
2. **Simulation sans punition artificielle** : Les besoins ne tuent pas le joueur ; ils modulent ses capacités et créent des choix narratifs réalistes.
3. **Activités significatives, jamais de remplissage répétitif** : Les actions routinières longues (ex. assister à 2 heures de cours, travailler une demi-journée, dormir) combinent **temps réel interactif** (trajet, préparation, dialogue, mini-choix) et **ellipse temporelle contrôlée** (avec résumé des gains, coûts, apprentissages et imprévus survenus).

---

## 2. Sous-systèmes de simulation

### 2.1 Horloge, calendrier et météo
- **Temps** : Minute, heure (`00:00`–`23:59`), jour de la semaine (`Lundi`–`Dimanche`), semaine/mois, période scolaire/ouvrable vs week-end.
- **Météo (Yaoundé)** : Alternance crédible entre soleil, temps nuageux/brumeux matinal, forte chaleur d'après-midi, averses tropicales soudaines et orages en saison des pluies (impact visuel, sonore, vitesse à pied, demande en taxis, fermeture temporaire d'étals sans abri).

### 2.2 Besoins (`NeedsSystem`)
| Besoin | Sources de baisse | Moyens de récupération | Conséquence si bas (< 25 %) |
|---|---|---|---|
| **Énergie** | Éveil prolongé, course, travail physique | Sommeil au logement, sieste courte | Impossible de sprinter, baisse de réussite aux cours/travail, bâillements. |
| **Faim** | Temps écoulé, effort | Repas à la maison, stands de rue (braiserie, beignets, boulangerie, fast-food) | Baisse accélérée de l'énergie et du moral. |
| **Hygiène** | Temps écoulé, pluie/boue, travail mécanique/braise | Douche/toilette au logement (nécessite de l'eau) | Réactions négatives lors d'entretiens, en classe ou avec des clients. |
| **Moral** | Solitude, échecs, coupures, fatigue prolongée | Discussions amis/famille, football, musique/bar, réussite d'objectifs | Moindre tolérance dans les négociations, perte de motivation. |

### 2.3 Logement et responsabilités domestiques (`HousingSystem`)
- Chaque personnage possède un lieu de vie sur la carte (intérieur simplifié ou accès interactif devant la porte d'entrée + écran d'actions domestiques au début, extensible vers des intérieurs 3D visitables).
- Actions au logement : dormir, se laver, manger/cuisiner, réviser/travailler à domicile, ranger/tâches ménagères, gérer factures (loyer, électricité ENEO, eau CDE), stocker des objets.

### 2.4 Inventaire, argent et budget (`EconomySystem` & `InventorySystem`)
- **Inventaire léger et utile** : tenue scolaire / tenue de travail, cahiers/dossier de stage, téléphone (avec crédit d'appel/data), parapluie, bidon d'eau, marchandises (pour le commerçant), courses alimentaires pour le foyer.
- **Économie réaliste en FCFA** : suivi transparent des entrées et sorties (transport, alimentation, loyer/factures, entretien véhicule, achats de stock, aides familiales, tontine).

### 2.5 Compétences, éducation et carrière (`EducationSystem` & `CareerSystem`)
- **Compétences évolutives** (0 à 100) : *Connaissances scolaires*, *Sens du commerce / Négociation*, *Conduite & Orientation*, *Savoir-faire technique*, *Éloquence / Sociabilité*.
- **Éducation** : présence, ponctualité, notes de devoirs et d'examens, validation de trimestres/semestres, recherche et validation de stage.
- **Carrière** : candidatures, entretiens, ponctualité au poste, missions professionnelles variées, primes, promotions ou lancement d'entreprise.

### 2.6 Relations sociales et familiales (`RelationshipSystem`)
- Chaque PNJ nommé conserve un état relationnel envers le joueur :
  - `affinité` (-100 à +100), `confiance` (0 à 100), `rôle` (parent, camarade, patron, client fidèle, voisin, commerçant), `historique` (services rendus, dettes, promesses tenues ou non).
- Les relations ouvrent des **opportunités concrètes** : recommandation pour un stage/emploi, facilité de paiement, informations utiles, invitations à des événements, solidarité en cas de coup dur.

### 2.7 Événements et imprévus dynamiques (`EventSystem`)
- Déclenchés selon des conditions cohérentes (heure, météo, secteur, profil, réputation) :
  - **Urbains** : embouteillage sur un carrefour (Mvog-Mbi), forte pluie bloquant les déplacements, coupure d'électricité le soir (obligeant à réviser à la lampe/téléphone ou affectant un commerce).
  - **Professionnels / Scolaires** : contrôle surprise, absence d'un professeur, client pressé offrant un bonus, panne mineure du taxi nécessitant un passage au garage.
  - **Sociaux / Familiaux** : parent demandant un coup de main urgent, match de foot entre jeunes du quartier, fête de voisinage, voisin en difficulté, opportunité de petit service rémunéré.

---

## 3. Interaction entre sous-systèmes

```mermaid
flowchart LR
    CLK["Time & Calendar"] --> NEEDS["Needs (Énergie, Faim, Hygiène, Moral)"]
    CLK --> WEATH["Weather System"]
    CLK --> EV["Event System"]
    CLK --> NPC["NPC Routines"]
    WEATH -->|"Pluie / Chaleur"| NEEDS
    WEATH -->|"Affluence / Trafic"| TRF["Traffic & Taxi Demand"]
    NEEDS -->|"Efficacité / Humeur"| ACT["Activities (Cours, Travail, Conduite, Vente)"]
    ACT -->|"Revenus / Dépenses"| ECO["Economy & Housing"]
    ACT -->|"XP / Notes"| PROG["Education & Career"]
    ACT -->|"Interactions"| REL["Relationships"]
    EV -->|"Perturbations / Opportunités"| ACT
    REL -->|"Aides / Emplois / Tarifs"| ECO
```
