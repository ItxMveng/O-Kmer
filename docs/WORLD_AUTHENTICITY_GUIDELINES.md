# WORLD_AUTHENTICITY_GUIDELINES — Directives d'authenticité graphique et géographique (Yaoundé)

Ces directives visent à garantir qu'une personne connaissant **Yaoundé** reconnaisse immédiatement ses quartiers, ses rues, ses constructions et son atmosphère — sans jamais tomber dans une esthétique générique ou stéréotypée.

---

## 1. Géographie et topographie : « La ville aux sept collines »

### État actuel vs Exigence
- **Actuellement** (`dist/world.js`, `yaounde-world.json`) : tout le secteur (`±650 m`) est parfaitement plat à `y = 0`, alors que les données OSM comportent déjà des repères d'altitude (ex. *Pharmacie Olezoa* taguée `ele: 717 m`).
- **Exigence cible** :
  - Intégrer un modèle numérique de terrain (MNT / DEM type SRTM/Copernicus 30 m lissé) pour reproduire les pentes, vallons et collines réels de Yaoundé (montées, bas-fonds humides, vues plongeantes sur les versants densément bâtis).
  - Adapter les routes, fondations des bâtiments (soubassements/murs de soutènement en béton ou parpaings sur les terrains en pente), caniveaux et écoulements d'eau à ce relief.

---

## 2. Voirie, sols et drainage

### Ce qui caractérise les rues de Yaoundé
1. **Axes principaux goudronnés** : Asphalte usé, poussière de terre rouge accumulée sur les bas-côtés, marquages effacés par endroits, dos-d'âne fréquents, bordures en béton et **caniveaux ouverts ou dallés** en bord de chaussée.
   - *Correctif immédiat repéré à l'audit* : dans `dist/world.js`, les voies `trunk`, `trunk_link` et `primary_link` doivent recevoir une largeur réaliste (10–14 m) au lieu du défaut `4 m`.
2. **Rues secondaires et ruelles de quartier** : Enchevêtrement de terre rouge/latérite compactée, pistes ravinées par les pluies, passages étroits entre parcelles (sans trottoirs réguliers), dalles en béton jetées au-dessus des rigoles pour accéder aux habitations.
3. **Sols** : Terre latéritique rouge-ocre caractéristique (`red_dirt_mud_01` actuellement teinté en `#aa9989` beige terne dans `dist/v2.js:78` — à rééquilibrer vers une teinte latérite plus fidèle sans saturation excessive).

---

## 3. Architecture résidentielle et bâti local

### Éviter l'uniformité actuelle
Aujourd'hui, `dist/world.js` extrude les 2 562 bâtiments OSM comme des blocs plats de couleur unie (avec fenêtres et portes sur les 4 faces, et des balcons sur `i===0` même s'ils donnent sur un voisin).

### Principes d'authenticité architecturale
1. **Maisons basses et habitat populaire (bas-fonds / versants)** :
   - Murs en parpaings enduits ou non crépis, soubassements peints d'une couleur plus sombre contre les éclaboussures de boue rouge, toitures **en tôles ondulées galvanisées ou rouillées** à un ou deux pans (souvent débordantes, lestées parfois de pierres/pneus sur les constructions précaires).
   - Vérandas avant couvertes, piliers fins, grilles métalliques de protection aux fenêtres et portes pleines (bois ou métal peint).
2. **Immeubles de rapport et commerces d'axes (ex. Mvog-Mbi, Avenue Charles Atangana)** :
   - R+1 à R+4 en béton crépi (tons ocre, crème, vert pâle, rose passé, gris ciment), rez-de-chaussée commercial avec alignement de boutiques à rideaux métalliques ou volets pliants.
   - Balcons filants sur façade sur rue avec garde-corps en fer forgé ou maçonnerie, réservoirs d'eau en plastique noir/bleu posés sur les toits ou dalles.
3. **Orientation et abords** :
   - Ne placer devantures, portes d'entrée et balcons que sur les façades orientées vers une voie d'accès (et non collées contre un bâtiment voisin).
   - Représenter les cours familiales partiellement clôturées, fils à linge, bassines, bidons d'eau et petits murets en parpaings.

---

## 4. Équipements publics, scolaires et religieux

Le secteur `yaounde-world.json` contient déjà de vrais édifices spécifiques (à différencier visuellement des logements) :
- **Écoles et instituts** (7 tagués `school` dont *Collège Madeleine*, *Institut Siantou Supérieur*, *École Bilingue Racines et Ailes du Savoir*) : bâtiments allongés à galeries extérieures couvertes (coursives), cour centrale en terre ou ciment, clôture d'enceinte et portail.
- **Marchés** (*Marché de Mvog Mbi*) : grande halle couverte en tôle + débordement dense d'étals sous parasols, tables en bois et allées animées.
- **Églises / lieux de culte** (7 tagués `church`/`cathedral`), **stations-service** (*Total*, *MRS* — auvents caractéristiques), **cliniques et pharmacies** (croix verte caractéristique).

---

## 5. Végétation et coexistence bâti / nature

- **Ne pas disperser d'arbres ou d'arbustes au hasard sur les trottoirs ou chaussées** : s'appuyer en priorité sur les `2 519` arbres et `35` zones végétales/humides de `landscape.json` et l'emprise réelle des parcelles.
- **Essences crédibles** : palmiers, manguiers, avocatiers et bananiers dans les cours et fonds de vallons (plutôt qu'une seule essence `island_tree_01` clonée partout), hautes herbes en bordure de marécages/cours d'eau et terrains vagues.

---

## 6. Transports, mobilier urbain et installations de rue

- **Taxis jaunes** : berlines compactes peintes dans le jaune vif réglementaire camerounais (avec bandes/numéros latéraux et voyant « TAXI » générique, **sans** reproduire de plaques d'immatriculation réelles).
- **Motos (*benskineurs*)** : petites motos utilitaires de type 125cc à porte-bagages arrière, gilets ou tenues pratiques des conducteurs — le modèle actuel `motorcycle.glb` (roadster sportif « Naked Street Motorcycle ») est à remplacer par un gabarit utilitaire local.
- **Réseau électrique** : poteaux béton ou bois avec transformateurs ponctuels, câbles groupés (en réduisant le coût géométrique actuel).
- **Installations commerciales de rue** : voir en détail [ASSET_AUDIT.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/docs/ASSET_AUDIT.md) et [VISUAL_REFERENCE_CATALOG.md](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/docs/VISUAL_REFERENCE_CATALOG.md) (braiseries, call box/Mobile Money, vendeuses de beignets/maïs/plantains, salons, garages).
