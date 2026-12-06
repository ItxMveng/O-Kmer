# GAME_VISION — Quartier Libre

## 1. Identité et proposition de valeur

**Quartier Libre** est un **simulateur de vie 3D en monde ouvert**, jouable directement dans un navigateur web (ordinateur, smartphone, tablette, clavier/souris, tactile et manette), qui propose d'incarner le quotidien réel, pluriel et humain d'habitants du Cameroun — en commençant par **Yaoundé** (secteur Mvog-Mbi / Mvog-Atangana-Mballa / Olézoa / Mfoundassi / Nkolndongo).

### Ce que le jeu est
- Une immersion quotidienne dans des parcours de vie camerounais crédibles (lycéen, étudiant, jeune actif, chauffeur de taxi, commerçant), avec leurs contraintes horaires, responsabilités familiales, solidarités de voisinage, défis économiques et ambitions.
- Une reconstitution fidèle et respectueuse de la géographie, de la topographie, de l'architecture, des transports, de l'ambiance sonore et du parler local de Yaoundé.
- Un monde vivant qui continue d'exister autour du joueur (élèves allant en cours, commerçants ouvrant leurs étals, taxis cherchant des clients, matchs, averses, coupures de courant).

### Ce que le jeu n'est pas
- **Pas un clone de GTA** : pas de violence gratuite, pas de criminalité sensationnaliste, pas d'économie réduite à enchaîner des livraisons ou voler des voitures.
- **Pas un clone des Sims** : vue incarnée à hauteur d'habitant (exploration 3D libre en première personne / conduite), ancrée dans une ville réelle cartographiée et une culture camerounaise spécifique plutôt qu'une gestion abstraite en vue divine.
- **Pas une « ville africaine générique »** : chaque rue, installation commerciale, véhicule et dialogue doit être reconnaissable par une personne connaissant Yaoundé.

---

## 2. Piliers de la vision produit

1. **Parcours de vie incarnés** : L'argent (FCFA) n'est qu'un moyen parmi d'autres. La réussite se mesure aussi sur les plans scolaire, universitaire, professionnel, relationnel, familial et communautaire.
2. **Liberté sans contrainte punitive excessive** : Des routines et besoins (sommeil, faim, énergie, hygiène, moral) structurent les journées et créent des choix intéressants (prioriser ses devoirs, aider à la maison, prendre un petit boulot ou retrouver des amis) sans transformer le jeu en corvée de micro-gestion.
3. **Authenticité culturelle, géographique et sonore** : Relief des collines de Yaoundé, latérite rouge, caniveaux, architectures résidentielles réelles, stands de rue vérifiés par des références documentaires (poisson braisé, call box/Mobile Money, boutiques), taxis jaunes, motos (*benskineurs*), français/anglais/camfranglais naturels.
4. **Continuité technique sur la V2** : Préservation et évolution progressive de la base existante (`dist/v2.js`, Three.js `r170`, extraction OpenStreetMap `yaounde-world.json` et `landscape.json`, `InputController`, `Ambience`, `localStorage`), sans réécriture destructrice.

---

## 3. Écart entre l'état actuel (V2) et la vision cible

| Dimension | État actuel observé (`dist/v2.js`) | Vision cible |
|---|---|---|
| **Personnage joueur** | Avatar anonyme sans identité, sans besoins ni logement. | Création/sélection de profil (Lycéen, Étudiant, Jeune actif, Chauffeur de taxi, Commerçant) avec évolution possible. |
| **Boucle de jeu** | Livraisons infinies identiques entre 6 anneaux dorés au sol. | Simulation de vie complète (horloge/calendrier, routines, besoins, études/travail/commerce/conduite, relations, imprévus). |
| **Véhicules** | 85 berlines et 110 motos statiques (obstacles uniquement). | Taxis jaunes et motos pilotables + circulation urbaine et transport de passagers. |
| **Monde et authenticité** | Sol plat (`y = 0`), balcons/devantures répétitives, étals fermés génériques, câbles et PNJ clonés (« Old Man »). | Relief réel de Yaoundé, architectures locales différenciées, commerces de rue fidèles aux références, diversité des habitants. |
| **Audio** | Bruit rose, 1 oscillateur moteur, pas, 2 tons synthétiques (oiseau/klaxon). | Ambiance spatialisée dynamique (trafic, marchés, écoles, pluie/orages, cuisson sur braises, voix/musiques locales). |
| **Progression** | Argent (FCFA) et Respect sans débouché ni fin. | Économie circulaire (loyer, transport, nourriture, frais scolaires, stock, épargne), diplômes, carrière, liens sociaux. |

---

## 4. Diagramme d'ensemble de la vision

```mermaid
mindmap
  root((Quartier Libre))
    Parcours de vie
      Lycéen
      Étudiant
      Jeune actif
      Chauffeur de taxi
      Commerçant
      Transitions de vie
    Simulation quotidienne
      Horloge & Calendrier
      Besoins équilibrés
      Relations & Famille
      Logement & Économie
      Événements dynamiques
    Yaoundé authentique
      OSM + Relief collines
      Commerces vérifiés
      Taxis jaunes & Benskineurs
      PNJ avec routines
      Audio spatialisé local
    Base technique V2
      Three.js r170
      Input multi-supports
      Sauvegarde versionnée
```
