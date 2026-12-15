# Depuis la Poste centrale vers Étoudi

Le premier parcours suit la route choisie par [OSRM](https://router.project-osrm.org/route/v1/driving/11.5203,3.86165;11.5149,3.87389;11.52526,3.91489;11.5242,3.935?overview=full&geometries=geojson&steps=true) sur 9 735,9 m. Les 11 secteurs supplémentaires se recouvrent tous les 850 m en coordonnées locales. Le cumul de la projection du jeu atteint 9 785 m. Les kilomètres du tableau sont ramenés à la distance routière.

Dans le menu de pause à pied, choisir « Suivre le boulevard du 20 Mai ». Le secteur voisin se prépare en arrière-plan. La carte montre le tracé bleu. Le passage en pointillé au troisième tronçon propose une traversée à l’arrêt sans intérieur modélisé. Le menu permet de revenir à la Poste.

## Contrôle visuel

Depuis la Poste, regarder vers le nord-ouest avec ?sector=poste-centrale&vue=boulevard-mai. Comparer les trois tribunes à droite, les espaces revêtus, la végétation et le pavillon bas à gauche avec la [vue aérienne](https://www.camer237.com/wp-content/uploads/2022/07/Boulevard-20Mai-Yaounde.jpg) et la [photo de la CRTV](https://x.com/CRTV_web/status/1395293566730215426). La décoration tricolore peut être temporaire. Hauteurs, couleurs, plantations et stationnement restent approximatifs. Les autres kilomètres attendent un contrôle photographique des façades.

## Contrôle cartographique

Exécuter node tools/audit-north.mjs. Chaque bâtiment est compté une seule fois par identifiant OSM. On retient la moyenne des sommets à moins de 80 m du tracé et le côté dans le sens du départ. Le bâti cartographié ne garantit ni la visibilité ni la fidélité des façades.

| km | gauche | droite |
|---|---:|---:|
| 0 - 1 | 11 | 18 |
| 1 - 2 | 30 | 48 |
| 2 - 3 | 44 | 75 |
| 3 - 4 | 149 | 217 |
| 4 - 5 | 174 | 156 |
| 5 - 6 | 256 | 193 |
| 6 - 7 | 179 | 235 |
| 7 - 8 | 191 | 225 |
| 8 - 9 | 215 | 210 |
| 9 - 9,74 | 89 | 67 |

## Reconstruction hors ligne

Les données dérivées de [© les contributeurs d’OpenStreetMap](https://www.openstreetmap.org/copyright) relèvent de l’ODbL 1.0. Les hauteurs proviennent de [Terrain Tiles, Mapzen](https://registry.opendata.aws/terrain-tiles/). Le nom historique elevation-srtm30m.json permet de réutiliser le chargeur existant. La résolution du relief dépend du niveau 12 des tuiles Terrarium.

Avec Node, Python et Pillow, lancer depuis la racine du dépôt la commande node tools/build-north-corridor.mjs CHEMIN_DU_CACHE. Préparer axis-direct.json avec la réponse OSRM ci-dessus et axis-dem-X-Y.png avec les quatre combinaisons de X 2178 et 2179 et Y 2003 et 2004 provenant de https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/X/Y.png.

Les extraits de https://api.openstreetmap.org/api/0.6/map.json?bbox= utilisent les emprises suivantes. Pour de nouvelles zones, privilégier un extrait régional hors ligne. Les données en ligne peuvent évoluer entre deux générations.

~~~
axis-map.json    11.508,3.865,11.522,3.879
axis-map0.json   11.506,3.860,11.522,3.866
axis-map-n0.json 11.510,3.876,11.523,3.884
axis-map-n1.json 11.512,3.883,11.529,3.890
axis-map-n2.json 11.515,3.889,11.530,3.897
axis-map-n3.json 11.517,3.896,11.533,3.904
axis-map-n4.json 11.518,3.903,11.533,3.912
axis-map-n5.json 11.515,3.911,11.533,3.918
axis-map-n6.json 11.512,3.917,11.530,3.925
axis-map-n7.json 11.510,3.924,11.529,3.932
axis-map-n8.json 11.513,3.931,11.532,3.941
~~~
## Deux autres départs depuis la Poste

Les axes sud et est utilisent chacun les dix premiers kilomètres projetés de la réponse OSRM. Le départ est commun sur environ 540 mètres. Le pont de la rue 1.001 est représenté au niveau de la route. Les 12 centres par axe se succèdent tous les 820 mètres. Le menu de pause à la Poste permet de choisir le départ. Le trajet se poursuit dans la même page.

Pour reconstruire les données, placer les réponses [sud](https://router.project-osrm.org/route/v1/driving/11.5211,3.8603;11.530,3.781?overview=full&geometries=geojson&steps=true) et [est](https://router.project-osrm.org/route/v1/driving/11.5211,3.8603;11.545,3.858;11.605,3.853?overview=full&geometries=geojson&steps=true) dans south-direct.json et east-route.json. Les extraits OSM, nommés sud-map-1.json à sud-map-12.json et est-map-1.json à est-map-12.json, sont centrés sur les origines publiées avec une marge de 0,00635 degré dans chaque direction. Utiliser les mêmes données de relief que pour le nord.

~~~
node tools/build-north-corridor.mjs .. sud
node tools/build-north-corridor.mjs .. est
node tools/east-footprints.mjs ../building-122232020.gz
node tools/audit-north.mjs sud
node tools/audit-north.mjs est
~~~

Les secteurs 09 à 12 de l’est complètent OSM avec les empreintes détectées sur images satellites par [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), Cameroun, tuile 122232020, version du 3 février 2026, [licence CDLA Permissive 2.0](../dist/data/LICENSE-CDLA-Permissive-2.0.txt). Cette date concerne la publication des données. La date de prise de vue de chaque bâtiment reste inconnue. Les bâtiments proches des voies ou en conflit avec le bâti existant sont filtrés. Les commerces et les étals sont répartis en priorité autour des marchés et des boutiques cartographiés. Les façades restent des estimations.

## Axe ouest vers Nkolbisson

Le bouton Ouest à la Poste envoie vers le premier des 12 secteurs. Le tracé vert emprunte une portion commune avec le nord sur le boulevard du 20 Mai. Il passe ensuite par le boulevard Rodolph Manga Bell, Élig-Effa et Melen avant la route de Douala. Les distances sont mesurées sur la polyligne projetée et les changements de secteur nécessitent un chargement.

### Repères et limites des sources

- À [Mokolo](https://www.cameroon-tribune.cm/administrateur/photo/normal_dbc79a4.jpg), les étals de chaussures sous les parasols et la densité des stands servent de référence pour les marchés. Aucun emplacement individuel de vendeur ne peut être confirmé.
- À [Melen](https://appsaf.apieproject.com/business/wp-content/uploads/sites/3/2021/05/melen.png), la photo publiée en 2021 guide la couleur de la station et la présence de taxis. La couverture 410258797 et le point 5776960933 sont cartographiés. La boutique voisine 609952992, les pompes et le stationnement sont interprétés. [Accès au point de comparaison](https://o-kmer.vercel.app/?sector=axe-ouest-05&etape=4395).
- La [rue de Polytechnique en 2014](https://commons.wikimedia.org/wiki/File:Street_Polyt%C3%A8que_in_Melen,_Yaound%C3%A9_(2014)_2.JPG) montre les cheminements de part et d’autre de la voie. Cette vue ancienne ne permet pas de confirmer les enseignes actuelles.
- À Nkolbisson, les emplacements du carrefour et du marché proviennent de la carte. Les données disponibles ne confirment pas les façades actuelles. Chaque enseigne ajoutée automatiquement nécessite un point commercial isolé dans une emprise non nommée. La géométrie des lieux et la visibilité depuis la voie peuvent limiter le nombre de panneaux.

### Reproduction

Enregistrer [la réponse OSRM](https://router.project-osrm.org/route/v1/driving/11.5203,3.8606;11.4964,3.86459;11.433,3.865?overview=full&geometries=geojson&steps=true) dans west-route.json. Procéder comme pour le sud avec ouest-map-1.json à ouest-map-12.json et les tuiles de relief indiquées plus haut. Exécuter node tools/build-north-corridor.mjs .. ouest puis node tools/audit-north.mjs ouest.

Décompte des bâtiments cartographiés dans la bande de 80 m de chaque côté, hors doublons entre secteurs.

| km | gauche | droite |
|---|---:|---:|
| 0 - 1 | 19 | 25 |
| 1 - 2 | 26 | 60 |
| 2 - 3 | 112 | 66 |
| 3 - 4 | 151 | 109 |
| 4 - 5 | 70 | 115 |
| 5 - 6 | 68 | 197 |
| 6 - 7 | 86 | 104 |
| 7 - 8 | 92 | 123 |
| 8 - 9 | 61 | 77 |
| 9 - 10 | 140 | 197 |

## Passage entre secteurs

En exploration libre sur les six axes, à pied ou au volant, suivre le tracé de la carte. Une scène voisine se prépare pendant le déplacement. Le jeu convertit la position depuis les coordonnées géographiques et attend un emplacement libre pour changer de scène. Les deux sens utilisent des seuils différents pour éviter les allers-retours involontaires. Les courses locales et balades guidées doivent se terminer dans le secteur de départ.

Le menu permet aussi de rejoindre un tronçon à pied, sans relancer la page. Les fichiers restent à télécharger lors du premier passage. La durée dépend du réseau et de la puissance de l’appareil. Les objets simulés peuvent changer entre deux secteurs. La continuité automatique suit les axes balisés et ne couvre pas toutes les rues latérales.

## Deux itinéraires de 10 km via Mvolyé et Omnisports

Depuis la Poste, suivre le tracé rose vers Mvolyé et Biyem-Assi ou le jaune vers Omnisports et Ngousso. Chaque axe comprend 12 secteurs. Les longueurs mesurent le trajet routier et comprennent les voies communes. Les itinéraires utilisent [OSRM sud-ouest](https://router.project-osrm.org/route/v1/driving/11.5203,3.8606;11.48865,3.84211;11.457,3.799?overview=full&geometries=geojson&steps=true) et [OSRM nord-est](https://router.project-osrm.org/route/v1/driving/11.5211,3.8603;11.5408,3.8842;11.586,3.914?overview=full&geometries=geojson&steps=true). Les emprises proviennent des contributeurs OpenStreetMap, sous ODbL.

- Sur le sud-ouest, comparer les [abords du carrefour](https://upload.wikimedia.org/wikipedia/commons/2/2a/Biyem-Assi_5.jpg) et la [rue du marché](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/24/50/5d/3b/biyem-assi-market-avenue.jpg?h=1200&s=1&w=1200) aux secteurs 08 et 09. Les photos ont guidé les couleurs des parasols, les présentoirs et la concentration de taxis. Leur position est simulée.
- Sur le nord-est, comparer les secteurs 05 à 07 à [la vue extérieure publiée par Yaoundé Blog](https://yaoundeblog.top/wp-content/uploads/2024/08/le-stade-ahmadou-ahidjo-de-yaoun.jpg). Les gradins et les projecteurs sont une interprétation. Le repère vient de [l’enceinte](https://www.openstreetmap.org/way/496137255) et du [terrain](https://www.openstreetmap.org/way/778649537). L’intérieur reste fermé.
- Les commerces ne sont associés à une façade que lorsque le point cartographique permet une attribution unique. Les photos sont des références ponctuelles, sans couverture photographique continue ni garantie de fraîcheur.

Pour reconstruire, utiliser node tools/build-north-corridor.mjs CHEMIN_DU_CACHE so puis ne avec les préfixes sw et ne pour les fichiers route, boxes et map-1 à map-12. Contrôler chaque kilomètre avec node tools/audit-north.mjs so et node tools/audit-north.mjs ne. Les tests de raccords sont dans tests/sector-stream.test.mjs.
