# PLAYABLE_CHARACTERS — Personnages jouables et parcours de vie

## 1. Création et sélection du personnage

Au lancement d'une **Nouvelle partie**, le joueur choisit un **profil de vie** (ou crée son personnage à partir d'un gabarit personnalisable) :
- **Identité** : prénom, nom, genre, apparence (coiffure, carnation, tenue de départ cohérente avec le profil).
- **Ancrage initial** : logement de départ (chambre familiale, studio d'étudiant, chambre meublée) situé dans le secteur de Yaoundé, avec un réseau initial de 2 à 4 contacts proches.
- **Paramètres de départ** : capital initial en FCFA, inventaire de départ, emploi du temps hebdomadaire, compétences de base et objectifs personnels.

> **Architecture extensible** : chaque profil est défini par des données déclaratives (`characterArchetypes` : logement, horaire, obligations, compétences initiales, objectifs, dialogues d'introduction) afin de pouvoir ajouter de nouveaux profils (ex. *benskineur*, *mécanicien*, *couturier/ère*, *musicien*) sans modifier le moteur de simulation.

---

## 2. Les 5 profils initiaux détaillés

### 2.1 Lycéen (ex. 16–18 ans, vie en famille)
- **Logement & foyer** : Vit chez ses parents ou un tuteur dans un quartier résidentiel (ex. Mvog-Atangana-Mballa).
- **Routines et responsabilités** :
  - Réveil matinal, toilette, tâches ménagères avant de partir (balayer la cour, puiser/remplir l'eau si coupure, petite commission au bout de la rue).
  - Port obligatoire de la **tenue scolaire** pour entrer dans l'enceinte du lycée (référence aux établissements OSM réels comme *Collège Madeleine*).
  - Déplacement à pied ou en transport en commun jusqu'au lycée avant l'heure limite (risque de retenue/sanction en cas de retard répété).
- **Activités principales** :
  - Assister aux cours (mini-interactions de concentration / prise de notes / participation), passer des interrogations et examens trimestriels.
  - Récréations dans la cour : discussions avec les camarades, achat de beignets/arachides, activités sportives (match de foot du quartier).
  - Rentrée à la maison : devoirs du soir (impactés par d'éventuelles coupures d'électricité), entraide familiale.
- **Relations** : Parents/tuteur, frères et sœurs, camarades de classe, surveillant/professeurs, amitiés et premières relations sentimentales adaptées à l'âge (respectueuses, axées sur les échanges, sorties au stade ou révisions).
- **Progression** : Moyenne scolaire, compétences (*Expression*, *Sciences/Logique*, *Sport*, *Sociabilité*), passage en classe supérieure / obtention du Baccalauréat → **transition vers Étudiant ou Jeune actif**.

### 2.2 Étudiant (ex. 19–24 ans, autonomie partielle)
- **Logement & foyer** : Chambre d'étudiant ou colocation modeste (loyer mensuel, gestion de l'eau/électricité, repas économiques).
- **Routines et responsabilités** :
  - Emploi du temps universitaire flexible (référence aux instituts supérieurs du secteur comme *Institut Siantou Supérieur* ou *IPFP*), travaux dirigés et révisions à la bibliothèque.
  - Gestion serrée du budget : équilibrer loyer, transport, photocopies/crédit internet, alimentation.
- **Activités principales** :
  - Suivre les cours et préparer les examens semestriels.
  - Chercher un **stage** (dépôt de dossiers dans les entreprises/administrations du quartier, entretiens).
  - Petits jobs compatibles avec les horaires (répétiteur pour lycéens, saisie/impression, coup de main en boutique ou call box).
- **Relations** : Colocataires, camarades d'amphi, tuteur de stage, famille qui envoie parfois un soutien (ou attend des nouvelles).
- **Progression** : Validation des crédits, réussite du stage, **obtention du diplôme** → **transition vers Jeune actif**.

### 2.3 Jeune actif (ex. 22–30 ans, construction de carrière)
- **Logement & foyer** : Studio indépendant (factures d'eau, d'électricité, loyer régulier, aménagement progressif du logement).
- **Routines et responsabilités** :
  - Recherche d'emploi au départ (CV, réseau de connaissances, entretiens) ou poste salarié débutant avec horaires fixes.
  - Soutien financier ou matériel ponctuel envers sa famille (parents, cadets).
- **Activités principales** :
  - Exercer son métier (employé de bureau, technicien, agent administratif, vendeur spécialisé) avec objectifs hebdomadaires et imprévus.
  - Compléter ses revenus par des opportunités ponctuelles (dépannage informatique, services, petites prestations).
  - Épargner ou participer à une **tontine** de quartier pour financer un projet personnel (achat de matériel, lancement d'un commerce, amélioration du logement).
- **Relations** : Collègues, supérieur hiérarchique, voisins, réseau professionnel, famille élargie, relations amoureuses.
- **Progression** : Compétences professionnelles, ancienneté, promotions ou lancement d'une activité indépendante → **transition possible vers Commerçant/entrepreneur**.

### 2.4 Chauffeur de taxi (ou apprenti / locataire de véhicule)
- **Logement & foyer** : Logement modeste ; commence souvent comme **chauffeur sous contrat (« versement » journalier au propriétaire du taxi)** avant de pouvoir un jour acheter son propre taxi jaune.
- **Routines et responsabilités** :
  - Récupérer le véhicule, vérifier le niveau de carburant et l'état mécanique.
  - Atteindre le montant du versement journalier + carburant + entretien avant de dégager son propre bénéfice.
- **Activités principales** :
  - Conduire dans Yaoundé : repérer les passagers le long des axes (carrefour Mvog-Mbi, avenues principales), **négocier le tarif et la destination** (« ramassage » ou « dépôt »).
  - Choisir les itinéraires en évitant les embouteillages ou nids-de-poule, gérer les imprévus (panne, contrôle routier, forte pluie qui augmente la demande).
  - Faire le plein en station (références OSM *Total*, *MRS*) et passer au garage (*3S* ou atelier local) pour l'entretien.
- **Relations** : Propriétaire du taxi, clients réguliers, autres taximen et benskineurs (infos trafic), mécaniciens, famille.
- **Progression** : Maîtrise de la conduite et de la ville, réputation de fiabilité, remboursement/achat de son propre véhicule, embauche éventuelle d'un second chauffeur.

### 2.5 Commerçant (ex. échoppe, call box, braiserie ou stand alimentaire)
- **Logement & foyer** : Logement proche de son point de vente ou du marché (*Marché de Mvog Mbi*).
- **Routines et responsabilités** :
  - Se lever tôt pour l'**approvisionnement** au marché de gros ou chez les fournisseurs, transporter la marchandise.
  - Installer et ouvrir le stand/boutique aux heures de passage, surveiller la fraîcheur/qualité et la caisse.
- **Activités principales** :
  - Gérer un stock concret (boissons, crédit/Mobile Money, poissons et plantains, articles de quincaillerie/alimentation).
  - Accueillir les clients, **négocier les prix** ou consentir de petits crédits (« ardoise ») aux voisins fiables (avec risque d'impayé).
  - Gérer les pics d'affluence (sortie de bureau, soirée pour la braiserie) et les aléas (pluie, panne d'électricité affectant les frigos).
- **Relations** : Grossistes, clients fidèles du quartier, voisins commerçants, agents municipaux, famille.
- **Progression** : Trésorerie, fidélisation clientèle, agrandissement de l'étal vers une boutique en dur, diversification des produits.

---

## 3. Passerelles et évolution entre parcours

```mermaid
stateDiagram-v2
    [*] --> Lycéen: "Nouvelle partie (Adolescence)"
    [*] --> Étudiant: "Nouvelle partie (Université)"
    [*] --> JeuneActif: "Nouvelle partie (Vie active)"
    [*] --> ChauffeurTaxi: "Nouvelle partie (Transport)"
    [*] --> Commerçant: "Nouvelle partie (Commerce)"

    Lycéen --> Étudiant: "Baccalauréat obtenu"
    Lycéen --> JeuneActif: "Entrée directe dans la vie active"
    Étudiant --> JeuneActif: "Diplôme / Stage validé"
    JeuneActif --> Commerçant: "Capital réuni / Projet lancé"
    JeuneActif --> ChauffeurTaxi: "Acquisition permis + contrat taxi"
```

La transition conserve l'historique du personnage : ses relations acquises dans le quartier, sa réputation, son argent et sa mémoire narrative restent acquis.
