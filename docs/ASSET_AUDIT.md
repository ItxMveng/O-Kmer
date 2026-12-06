# ASSET_AUDIT — Audit des assets 3D, textures et installations commerciales

> **Règle** : Aucun asset n'est supprimé durant l'audit. Ce document évalue chaque fichier de `dist/assets/` (42,07 Mo) et chaque installation générée par `dist/street-life.js` / `dist/world.js` / `dist/landscape.js` au regard de l'authenticité camerounaise et des performances.

---

## 1. Audit des modèles 3D et textures existants (`dist/assets/`)

| Asset | Poids | Usage actuel | Évaluation d'authenticité & technique | Décision recommandée |
|---|---|---|---|---|
| `taxi-sedan.glb` | 1,97 Mo | 85 berlines statiques (`residents.js`) | Berline jaune générique acceptable comme base, mais sans signalétique taxi locale (bandes/plaque toit « TAXI ») et non pilotable. | **Conserver & adapter** (variantes couleurs pour voitures privées + marquage taxi jaune local). |
| `motorcycle.glb` | 1,98 Mo | 110 motos statiques (`residents.js`) | Roadster sportif (« Naked Street Motorcycle ») peu représentatif des petites motos utilitaires 125cc (*benskineurs*) de Yaoundé. | **Remplacer progressivement** par un gabarit moto utilitaire léger + variante benskineur. |
| `person-animated.glb` | 2,58 Mo | 70 piétons clonés (`residents.js`) | Modèle « Old Man » unique (Bake3D, CC BY 4.0) non représentatif de la diversité d'âge, de genre et de tenues camerounaises. | **Remplacer / compléter** par un casting varié (élèves en uniforme, jeunes, commerçantes, chauffeurs, aînés). |
| `plastic-stacking-chair.glb` | 1,54 Mo | Étals de rue (`street-life.js`) | Chaise plastique moulée très fidèle au mobilier courant des terrasses, call box et braiseries au Cameroun. Poids élevé (1,54 Mo) pour une chaise. | **Conserver & optimiser** (décimation/LOD < 200 Ko, ajouter variantes couleurs blanche/verte/rouge/bleue). |
| `patio-umbrella.glb` | 2,02 Mo | Call box (`street-life.js`) | Parasol utile et réaliste dans son principe, mais poids très élevé (2,02 Mo) et texture unique. | **Conserver & optimiser** (réduire polycount, ajouter variantes couleurs opérateurs/marché). |
| `tyre.glb` | 175 Ko | Décor de rue (`street-life.js`) | Pneu usagé réaliste et léger. Bon accessoire ponctuel (garages, bordures, lest de tôles). | **Conserver** (limiter aux contextes logiques : garages, chantiers, abords). |
| `covered_car/` | 2,3 Mo | 10 épaves bâchées (`v2.js`) | Réaliste ponctuellement, mais placement automatique uniforme le long des routes. | **Conserver** avec placement ciblé (cours, garages). |
| `wooden_crate_01/` | 2,2 Mo | 10 caisses (`v2.js`) | Utile près des marchés/échoppes, mais un peu lourd (textures 1k séparées). | **Conserver & compresser**. |
| `tree-lod.glb` | 892 Ko | 2 145 arbres (`v2.js`) | Une seule essence clonée partout. Correcte pour les performances en `InstancedMesh`. | **Conserver & compléter** (ajouter palmier, manguier, bananier pour diversité locale). |
| `shrub-lod.glb` | 1,77 Mo | 1 950 arbustes (`landscape.js`) | Correct pour zones vertes, un peu dense en vertices pour du ground cover. | **Conserver & optimiser**. |
| `tree.glb` | 4,87 Mo | **Inutilisé** | Doublon haute résolution de `tree-lod.glb`. | **Écarter de `dist/`** (archiver dans `data/`). |
| `shrub_01/` | 6,7 Mo | **Inutilisé** | Doublon haute résolution de `shrub-lod.glb`. | **Écarter de `dist/`** (archiver dans `data/`). |
| `asphalt_02-*`, `plastered_wall_02-*`, `red_dirt_mud_01-*`, `rusted_shutter-*`, `rusty_corrugated_iron-*` | ~11,5 Mo | Matériaux PBR (`v2.js`) | Bons matériaux CC0 ; `red_dirt_mud_01` est teinté trop beige (`#aa9989`) et manque la nuance latérite rouge de Yaoundé. | **Conserver & ajuster** teintes + optimiser résolution (`1k`/`512`). |
| `red_plaster_weathered-*` | 1,85 Mo | **Inutilisé** | Texture PBR disponible sur disque mais non chargée par `v2.js`. | **Utiliser** pour diversifier les façades ou retirer de `dist/`. |
| `sky.hdr` | 1,40 Mo | Éclairage IBL + ciel (`v2.js`) | Rendu naturel propre et poids raisonnable. | **Conserver**. |

---

## 2. Audit critique des installations commerciales de `dist/street-life.js`

Actuellement, `street-life.js` génère **95 étals** en boucle modulo 6 (`i % 6`) avec une géométrie de cabane fermée quasi identique (`box` toit + 4 poteaux + comptoir + panneau) :

| Type actuel (`street-life.js`) | Problèmes d'authenticité constatés | Reconstruction cible (variantes réalistes) |
|---|---|---|
| **Braiserie (`i % 6 === 5`)** | Simple boîte de comptoir en bois sous un toit avec 9 petits cylindres verts/jaunes alignés (ressemblant à des bouteilles). Aucun foyer, pas de charbon, pas de grille, pas de poissons, pas de chaises ni de clients. | **Variante 1 (Trottoir/soir)** : demi-fût métallique coupé ou brasero rectangulaire sur pieds, lit de charbon/braises rougeoyantes, grille avec poissons entaillés (bar/maquereau), table d'appoint avec bassines/glacière, bocal de piment, bâtons de manioc/plantains, lampe/ampoule suspendue le soir, chaises plastique, fumée/particules légères.<br>**Variante 2 (Abris tôle/parasol)** : même cœur de cuisson sous parasol ou tôle légère avec bancs en bois. |
| **Call Box (`i % 6 === 3`)** | Boîte jaune + bleu/rouge + parasol + code mort (`ligne 36`). Relativement proche dans l'idée, mais trop massif (`1.05×0.95×0.65` m bloc plein). | **Variantes** : petit comptoir/table légère en bois peint ou vitrine étroite à barreaux, parasol de couleur vive (jaune/orange/bleu sans marque déposée), chaise/tabouret plastique, petits téléphones posés, cahier de registre, panneau tarifs Mobile Money / crédit, ou mini-kiosque métallique vitré. |
| **Coiffure (`i % 6 === 2`)** | Uniquement un siège rouge et un miroir flottant (`0.8×0.8`) au milieu d'un étal ouvert sans murs. | **Reconstitution** : devanture de boutique en dur sur bâtiment existant (vitrine/porte vitrée, affiche peinte de coupes de cheveux — voir réf. *Chez Youyou*), fauteuil/bac ou banc d'attente, ou petit salon en container/bois aménagé. |
| **Alimentation (`i % 6 === 0`)** | 20 sphères rouges/jaunes/vertes alignées géométriquement sur une planche. Trop uniforme. | **Variantes** : 1) étal de marché (table bois + bâche/parasol, tas irréguliers de plantains, tomates, avocats, oignons, sacs de riz) ; 2) échoppe/alimentation en rez-de-chaussée avec comptoir grillagé, casiers de bouteilles, fûts et devanture peinte. |
| **Couture (`i % 6 === 1`)** & **Quincaillerie (`i % 6 === 4`)** | 5 rectangles colorés ou 4 cylindres posés sur un comptoir ouvert de marché. | Intégrer majoritairement en **devantures de bâtiments** (atelier de couture avec mannequin/tissus suspendus/machine à coudre ; quincaillerie avec rouleaux de tuyaux, seaux, pots de peinture empilés à l'entrée). |
| **Absents notables du paysage local** | Manquent totalement : vendeuses de **beignets-haricots (BH)** / bouillie le matin, **maïs braisé**, **plantains rôtis**, **soya** (brochettes), **lavages auto/moto**, **ateliers mécaniques/vulcanisateurs** (pneus + compresseur). | Ajouter ces micro-installations légères (bassine/marmite sur réchaud à charbon, parasol, seau, banc) selon l'heure du jour. |
