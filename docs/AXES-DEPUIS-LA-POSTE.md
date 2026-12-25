# Depuis la Poste centrale vers Étoudi

Le premier parcours suit la route choisie par [OSRM](https://router.project-osrm.org/route/v1/driving/11.5203,3.86165;11.5149,3.87389;11.52526,3.91489;11.5242,3.935?overview=full&geometries=geojson&steps=true) sur 9 735,9 m. Les 11 secteurs supplémentaires se recouvrent tous les 850 m en coordonnées locales. Le cumul de la projection du jeu atteint 9 785 m. Les kilomètres du tableau sont ramenés à la distance routière.

Depuis la Poste centrale, rejoindre le boulevard du 20 Mai. Le secteur voisin se prépare en arrière-plan. La carte montre le tracé bleu. Le passage en pointillé au troisième tronçon propose une traversée à l’arrêt sans intérieur modélisé. Pour revenir à la Poste, suivre le trajet en sens inverse.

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

Les axes sud et est utilisent chacun les dix premiers kilomètres projetés de la réponse OSRM. Le départ est commun sur environ 540 mètres. Le pont de la rue 1.001 est représenté au niveau de la route. Les 12 centres par axe se succèdent tous les 820 mètres. Le trajet se poursuit dans la même page.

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

La route de Melen traverse 12 secteurs. Le tracé vert emprunte une portion commune avec le nord sur le boulevard du 20 Mai. Il passe ensuite par le boulevard Rodolph Manga Bell, Élig-Effa et Melen avant la route de Douala. Les distances sont mesurées sur la polyligne projetée et les changements de secteur nécessitent un chargement.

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

En exploration libre sur les huit axes, à pied ou au volant, suivre le tracé de la carte. Une scène voisine se prépare pendant le déplacement. Le jeu convertit la position depuis les coordonnées géographiques et attend un emplacement libre pour changer de scène. Les deux sens utilisent des seuils différents pour éviter les allers-retours involontaires. Les courses locales et balades guidées doivent se terminer dans le secteur de départ.

Les transitions ont lieu en marchant ou en roulant, sans sélecteur de destination. Les fichiers restent à télécharger lors du premier passage. La durée dépend du réseau et de la puissance de l’appareil. Les objets simulés peuvent changer entre deux secteurs. La continuité automatique suit les axes balisés et ne couvre pas toutes les rues latérales.

## Deux itinéraires de 10 km via Mvolyé et Omnisports

Depuis la Poste, suivre le tracé rose vers Mvolyé et Biyem-Assi ou le jaune vers Omnisports et Ngousso. Chaque axe comprend 12 secteurs. Les longueurs mesurent le trajet routier et comprennent les voies communes. Les itinéraires utilisent [OSRM sud-ouest](https://router.project-osrm.org/route/v1/driving/11.5203,3.8606;11.48865,3.84211;11.457,3.799?overview=full&geometries=geojson&steps=true) et [OSRM nord-est](https://router.project-osrm.org/route/v1/driving/11.5211,3.8603;11.5408,3.8842;11.586,3.914?overview=full&geometries=geojson&steps=true). Les emprises proviennent des contributeurs OpenStreetMap, sous ODbL.

- Sur le sud-ouest, comparer les [abords du carrefour](https://upload.wikimedia.org/wikipedia/commons/2/2a/Biyem-Assi_5.jpg) et la [rue du marché](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/24/50/5d/3b/biyem-assi-market-avenue.jpg?h=1200&s=1&w=1200) aux secteurs 08 et 09. Les photos ont guidé les couleurs des parasols, les présentoirs et la concentration de taxis. Leur position est simulée.
- Sur le nord-est, comparer les secteurs 05 à 07 à [la vue extérieure publiée par Yaoundé Blog](https://yaoundeblog.top/wp-content/uploads/2024/08/le-stade-ahmadou-ahidjo-de-yaoun.jpg). Les gradins et les projecteurs sont une interprétation. Le repère vient de [l’enceinte](https://www.openstreetmap.org/way/496137255) et du [terrain](https://www.openstreetmap.org/way/778649537). L’intérieur reste fermé.
- Les commerces ne sont associés à une façade que lorsque le point cartographique permet une attribution unique. Les photos sont des références ponctuelles, sans couverture photographique continue ni garantie de fraîcheur.

Pour reconstruire, utiliser node tools/build-north-corridor.mjs CHEMIN_DU_CACHE so puis ne avec les préfixes sw et ne pour les fichiers route, boxes et map-1 à map-12. Contrôler chaque kilomètre avec node tools/audit-north.mjs so et node tools/audit-north.mjs ne. Les tests de raccords sont dans tests/sector-stream.test.mjs.

## Depuis la Poste centrale vers Tsinga et Ekounou

Les deux tracés comprennent chacun 10 km mesurés le long du parcours, y compris les portions communes avec les axes existants. Douze secteurs de 1,3 km de côté se recouvrent par direction. Les [itinéraires nord-ouest](https://router.project-osrm.org/route/v1/driving/11.5203,3.8606;11.493372,3.896338;11.465,3.934?overview=full&geometries=geojson&steps=true) et [sud-est](https://router.project-osrm.org/route/v1/driving/11.5203,3.8606;11.551192,3.841103;11.606,3.819?overview=full&geometries=geojson&steps=true) sont calculés par OSRM sur le réseau OpenStreetMap. Les passages communs avec les autres départs se séparent parfois dans le deuxième secteur.

- Au nord-ouest, suivre le turquoise vers Warda, Tsinga et la route du Golf. Les secteurs 05 et 06 utilisent la [photo officielle du Palais des Congrès](https://palaisdescongres.cm/en/the-new-infrastructures-of-the-yaounde-conference-centre/) pour la pierre beige, les vitrages, les poteaux et la couverture de l’entrée. La [vue du boulevard Jean-Paul II](https://www.pinterest.com/pin/821273682080094209/) guide la répartition des palmiers.
- Au sud-est, le tracé corail rejoint Ekounou, Nkomo et Awaé. Au [complexe commercial en 2022](https://cvuc-uccc.com/yaounde-4-complexe-commercial-dekounou/), observer les arcades, les vitrages quadrillés, la tôle bordeaux et les taxis. Les [étals en bordure de rue](https://www.pagesjaunes.online/cameroon/yaounde/alimentation-et-restauration/marche-ekounou) inspirent les parasols et les présentoirs.
- Les photographies ne sont pas redistribuées. Les hauteurs, travées, positions des entrées et activités sont estimées. Les références ne couvrent pas les deux façades de chaque rue sur 20 km. Les deux bâtiments utilisent les emprises OSM 37757299 et 192866062. Les secteurs voisins partagent ces emprises. Les positions des véhicules restent simulées.

Pour reconstruire depuis les extraits locaux, lancer node tools/build-north-corridor.mjs CHEMIN_DU_CACHE avec no ou se en dernier argument. Enregistrer la réponse OSRM sous PREFIXE-route.json et les 12 extraits OSM sous PREFIXE-map-1.json à PREFIXE-map-12.json. Chaque extrait couvre ±0,00635° autour du point situé à 820 m multipliés par son numéro. Réutiliser les tuiles Terrarium décrites plus haut. Les données dérivées restent sous ODbL.

Les commandes node tools/audit-north.mjs no et node tools/audit-north.mjs se dénombrent les bâtiments sur les deux rives par kilomètre. Les tests de transition vérifient les coordonnées aller-retour et les embranchements. La mini-carte du secteur voisin se prépare progressivement. Les ressources graphiques exclusives à une ancienne scène sont libérées par lots.

## Accueil et rencontres

Depuis la page principale, choisir « Entrer en ville » pour commencer à la Poste centrale. Le bouton de personnalisation permet de choisir le personnage, la tenue, le parcours et la caméra. Le menu de pause ne permet plus de se déplacer instantanément. Les liens de vérification avec un paramètre sector restent utilisables pour examiner une scène en développement.

Le premier repère vert conduit à la boutique. Parler à la boutiquière au comptoir ou visiter la cour, puis aller voir le chauffeur. Les missions se succèdent dans l’ordre Ekounou, Tsinga et Omnisports. Une seule proposition apparaît à la fois. Il est possible de décliner, d’abandonner dans le menu ou de suivre le tracé vert à pied ou en voiture. Retrouver Nadine à pied au point vert pour faire un choix. Le partage rapporte davantage de respect et la moitié de la somme. Revenir à la Poste pour le service suivant. Les personnages et leurs histoires sont fictifs.

## Boulevard du 20 Mai, premier tronçon depuis la Poste

La [vue aérienne de Camer237](https://www.camer237.com/wp-content/uploads/2022/07/Boulevard-20Mai-Yaounde.jpg) regarde vers la Poste. Les côtés sont donc inversés par rapport au départ du joueur. Les trois tribunes se trouvent à droite en quittant la Poste, le pavillon bas et les rangées de voitures à gauche. La [photo de la présidence du 20 mai 2025](https://prc.cm/images/2025/20mai/fn-2025-revelation.jpg) sert de repère pour le bitume continu et les mâts. Les banderoles et drapeaux du défilé sont temporaires.

Dans le jeu, les voies OSM 206009240, 1240405040, 1240405086 et 35811026 conservent leurs axes de circulation. Le raccord de bitume entre les lignes parallèles est découpé par le même calcul que les routes et leurs trottoirs. Les fosses des palmiers, le mobilier, les charpentes, les couleurs du sol et le nombre de véhicules sont des approximations. La date de prise de vue aérienne et la disposition actuelle des places ne sont pas établies.

Pour reproduire la comparaison, ouvrir `?sector=poste-centrale&vue=boulevard-mai` et entrer en ville. Le test `tests/north-route.test.mjs` contrôle les deux rives, les raccords du bitume et les places hors chaussée.

## Deux façades au-delà des tribunes

Vers le repère des 850 m, en remontant depuis la Poste, la [photo du MINESUP](https://upload.wikimedia.org/wikipedia/commons/c/cd/Minesup_Yaound%C3%A9.jpg) montre à gauche des piédroits clairs, une façade en retrait, des montants bordeaux et des climatiseurs. Sur la droite, la [photo publiée par Pouvoirs d’Afrique](https://pouvoirsafrique.com/pouvoirsafrique/uploads/images/2024/10/25/11390.png) montre les arcades, le vitrage en escalier, le bandeau et le nom de la SCB. Les étages viennent des données OSM 192820827 et 199063167. Hauteurs, profondeur du retrait, calepinage, reflets et détails hors champ sont estimés. Les photos ne sont pas intégrées au jeu.

Vue de comparaison prise depuis le sud du carrefour, accessible par `?sector=axe-nord-01&vue=deux-tours`. Le jeu normal conserve son départ à la Poste centrale.

## Du rond-point Hilton vers Warda

Le tronçon suit le boulevard du 20 Mai puis la rue 1.011, du repère OSRM de 856 m au carrefour Warda vers 1 400 m. Trois vues fixes permettent de contrôler le rendu après « Entrer en ville ».

- [Vue de la route](https://o-kmer.vercel.app/?sector=axe-nord-01&vue=warda). À gauche, la limite du bois et les chemins viennent de la carte. Les haies et les arbres suivent les [photos de végétation](https://journals.openedition.org/vertigo/docannexe/image/23083/img-6-small580.jpg). À droite, les volumes supplémentaires sont estimés à partir des [toitures près de Foch](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/256505/278914) et des [abords de la chaussée](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/256505/278913). Leurs vitrines sont génériques, sans attribution commerciale.
- [Pavillon du bois](https://o-kmer.vercel.app/?sector=axe-nord-01&vue=anastasie). Le toit à huit pans suit le bâtiment 191139648. Le vert du toit, les sièges et les tables reprennent cette [photo du pavillon](https://upload.wikimedia.org/wikipedia/commons/f/f4/Bois_Saint_Anastasie_-_Yaound%C3%A9_02.jpg). La disposition des sièges peut correspondre à un événement.
- [Rue du Maréchal Foch](https://o-kmer.vercel.app/?sector=axe-nord-01&vue=foch). Les vitrages du soubassement et le rythme des baies reprennent les photos de [La Falaise](https://a.otcdn.com/imglib/hotelphotos/4/8/390/hotel-la-falaise-yaounde-yaunde-20240509024255789100.webp) et du [Djeuga Palace](https://images.trvl-media.com/hotels/2000000/1700000/1690600/1690559/5a71d7cb_z.jpg). Les enseignes sont composées en texte. Les emprises retenues sont 410250760 et 192827372.

Les dates de prise de vue ne sont pas toutes connues. Les hauteurs, accès, aménagements, implantations de mobilier et couleurs sont approximatifs. Les images servent de références visuelles, sans intégration aux textures du jeu. Le second plan est généré par `node tools/warda-background.mjs` à partir des empreintes OpenStreetMap du secteur voisin, hors emprises déjà présentes. Il n’ajoute aucune collision. Les hauteurs sans données sont estimées. Les réglages de brouillard et de qualité influencent sa portée.

## Après Warda, avenue Konrad-Adenauer

Le tronçon suit environ 790 m du tracé nord, du carrefour Warda vers la Maison de la Radio (environ 1,40 à 2,19 km depuis la Poste). Les emprises, les voies et les quatre courts viennent des données OpenStreetMap du projet. Les photos et vues aériennes servent à guider la modélisation. Aucune image de ces sources n’est redistribuée dans le jeu.

- À gauche en remontant, les coursives claires et garde-corps bleus reprennent les teintes visibles sur [la photo du collège de la Retraite](https://www.laretraitecatholicbilingualcollege.org/images/demo/sliderShow/slider2.jpg). Plus loin, les bandeaux vitrés, les piliers et le mur festonné s’inspirent de [la Maison de la Radio](https://agentur-schwimmer.de/fileadmin/_processed_/d/4/csm_29SAM_3920_Crtv_poste_national-bb_0521205a75.jpg).
- À droite, [la CSPH](https://photos.wikimapia.org/p/00/00/83/15/83_big.jpg) guide la façade vitrée. [La photo d’Afriland](https://www.237online.com/wp-content/uploads/2025/04/Afriland-First-Bank.webp) donne une indication de palette sans confirmation de l’agence exacte.
- Vues satellites Esri World Imagery consultées pour les retraits et les espaces libres autour [du collège](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128249/139456), [des bureaux](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128249/139457), [des courts](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128247/139457) et [de la Radio](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128245/139457). Dates de prise de vue inconnues. Hauteurs, accès, plantations et mobilier restent approximatifs.

Pour comparer, ouvrir le jeu avec `?sector=axe-nord-02&vue=retraite` ou remplacer `retraite` par `adenauer`, `tennis` ou `radio`. Pour régénérer les volumes lointains du secteur suivant, lancer `node tools/warda-background.mjs --adenauer`.

## De la Maison de la Radio au rond-point de Nlongkak

Sur le tracé du jeu, du point 2,184 km au point 2,983 km, la route suit l’avenue Konrad-Adenauer puis la rue Albert Ateba Ebé. La traversée souterraine de Djoungolo conserve le transfert existant entre ses deux sorties. Le décor est travaillé en surface. Les voies à sens unique, les quatre quartiers du jardin et la toiture de la station proviennent des données OpenStreetMap du projet.

Les images Esri World Imagery ont guidé la répartition des arbres et des espaces ouverts sur [l’avenue](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128244/139457), à [Djoungolo côté ouest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128243/139457) et [côté est](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128243/139458), sur [la rue Albert Ateba Ebé](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128242/139459) et autour du jardin de Nlongkak [à l’ouest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128241/139459) et [à l’est](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128241/139460). La date de prise de vue est inconnue.

La [photo de Yaoundé publiée par Le Point](https://cloudfront-eu-central-1.images.arcpublishing.com/lepoint/7FIFJMLHC5JXPAFTPYVXMYU3XE.jpg) sert de référence générale pour les lampadaires doubles. Les visuels indexés pour [Nlongkak sur Mindtrip](https://mindtrip.ai/attraction/yaounde-centre-region/rond-point-nlongkak/at-Fjcsewig) divergent. Le bassin à anneaux est une interprétation provisoire. Signalétique, stationnement et couleurs de l’auvent sont estimés.

Vues de contrôle accessibles avec `?sector=axe-nord-03&vue=djoungolo`, `?sector=axe-nord-03&vue=ateba` ou `?sector=axe-nord-03&vue=nlongkak`.

## Après le rond-point de Nlongkak, par le carrefour Bata

Le décor suit les voies 678590687, 1339509592 et 35897066 du relevé OpenStreetMap, du point 2,98 km au point 3,95 km du parcours nord. Les deux chaussées sont traitées dans leur sens de circulation. Les façades donnant sur la rue sont sélectionnées selon leur orientation et leur distance à la route. Le relevé du secteur 04 donne 105 façades candidates, dont huit avec un nom repris des points d’intérêt ou des bâtiments. Pour les points isolés, l’association à la façade voisine reste une hypothèse.

La [photo d’Ariel Nathan Ada Mbita](https://unsplash.com/photos/a-busy-street-with-cars-and-people-xppHOgQBNwU) a guidé le choix des bordures alternées, des silhouettes végétales et des taxis. La [vue de rue avec la pharmacie Moto Georges](https://3.bp.blogspot.com/_k1kL5Jdrqu8/TS4BJ0jWYBI/AAAAAAAABL0/CEH63gk7RUs/s1600/P1120032.jpg) sert de comparaison pour les devantures à Yaoundé. Elle ne localise pas cette pharmacie à Bata.

Vues Esri World Imagery consultées pour les retraits et la densité végétale sur [la remontée depuis Nlongkak](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128240/139461), [le côté ouest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128239/139461), [l’approche de Bata](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128238/139462), [le carrefour](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128237/139462) et [la courbe suivante](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128236/139462). Dates d’acquisition inconnues. L’aspect actuel de chaque enseigne, les matériaux et la disposition précise des arbres restent à confirmer.

Vues de contrôle avec `?sector=axe-nord-04&vue=vitrines`, `?sector=axe-nord-04&vue=bata` et `?sector=axe-nord-04&vue=bouba`.

## De Vallée Nlongkak à Jamot, par Régie

Les voies OpenStreetMap 35897066, 1339509592 et 35897068 prolongent les deux côtés de la route du point 3,95 km au point 4,79 km environ depuis la Poste. Les carrefours Vallée Nlongkak, Régie et Jamot se trouvent respectivement vers 4,06, 4,36 et 4,73 km. Le décor dépasse Jamot en direction de CAMTEL.

Les vues Esri World Imagery consultées couvrent [Vallée Nlongkak](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128235/139462), [la remontée](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128234/139462), [Régie](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128233/139462), [le côté est](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128233/139463), [la rive ouest au nord de Régie](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128232/139462), [la rive opposée](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128232/139463), [les abords du Masque Hôtel](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128231/139463) et [Jamot](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128230/139463). Les dates de capture ne sont pas connues.

Les photos de [l’hôtel Clamantis](https://res.cloudinary.com/doyf6tnc2/image/upload/t_hotel_medium%2Cf_auto/hotel/WhatsApp_Image_2021-01-16_at_00.10.25_dv89dwa.jpg) et du [Yaahot](https://content.skyscnr.com/available/2126745933/2126745933_576x576.jpg) illustrent les équipements de façade, les contrastes d’enduit et les retraits des baies à Yaoundé. La hauteur du Masque Hôtel et ses couleurs sont estimées. Les emplacements des étals, la végétation et les associations entre points de commerce et façades voisines sont interprétés. Les images externes ne sont pas intégrées aux fichiers du jeu.

Vues de contrôle avec `?sector=axe-nord-05&vue=vallee`, puis `regie`, `masque` ou `jamot` comme valeur du paramètre `vue`.

Pour éviter les murs sur la chaussée, le jeu ajuste les contours 192690935, 762834704 et 762838653 à la limite du trottoir. Les données cartographiques sources sont conservées. Le même ajustement est appliqué aux secteurs voisins qui contiennent ces bâtiments.

## Après Jamot, de Mballa II à la pharmacie de Tongolo

Du point 4,79 au point 5,72 km environ depuis la Poste, le parcours quitte les chaussées séparées à Mballa II, puis emprunte les rues 1.897 et 1.677. Entre les voies OpenStreetMap 184345511 et 271427344, le jeu relie deux extrémités distantes de 16 mètres. Ce raccord de surface ne modifie pas les données sources.

La répartition des cours, des alignements de maisons et des zones boisées s’appuie sur les vues Esri World Imagery de [la sortie de Jamot](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128230/139463), de Mballa II [à gauche](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128229/139463) et [à droite](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128229/139464), de [la bifurcation](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128228/139464), des [cours de stationnement](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128227/139464), de [la bande boisée](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128227/139465), du [virage](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128226/139464) et de [la remontée](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128225/139464) vers [Tongolo](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128224/139464). Dates des prises de vue inconnues.

Le modèle d’autocar reprend la livrée et les vitrages visibles sur [la photographie de General Express Voyages](https://generalexpressvoyages.com/). Sa position à l’arrêt cartographié est une mise en scène. La [photo de maison publiée sur Koutchoumi](https://storage.googleapis.com/koutchoumi-listings-original-pictures/orig_6745d53b89f42.jpeg) sert de référence pour les grilles, le soubassement et la véranda. Les façades, la présence actuelle des commerces et les emplacements des étals ne sont pas vérifiés individuellement. Les images externes ne sont pas embarquées dans le jeu.

Les vues de comparaison utilisent `?sector=axe-nord-06&vue=mballa`, puis `rolis`, `agence` ou `tongolo` comme valeur de `vue`.

Au-delà de la pharmacie, 516 volumes de fond prolongent la vue à partir des contours OpenStreetMap du secteur suivant. La commande `node tools/warda-background.mjs --tongolo` régénère ce fichier. Ces volumes lointains ne créent pas de collisions.

## De Tongolo au marché d’Étoudi

Entre les repères 5,72 et 6,64 km du parcours nord, les deux rives suivent les voies du secteur 07. Les vues de contrôle sont [l’agence](https://o-kmer.vercel.app/?sector=axe-nord-07&vue=mezam), [le virage](https://o-kmer.vercel.app/?sector=axe-nord-07&vue=virage) et [l’entrée du marché](https://o-kmer.vercel.app/?sector=axe-nord-07&vue=etoudi). Le jeu démarre toujours à la Poste centrale.

Les vues Esri World Imagery de [Tongolo](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128224/139464), de [l’agence](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128223/139464), du [couvert boisé à l’ouest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128221/139463), des [toitures près de la route](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128221/139464) et du [marché](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128219/139464) ont guidé la répartition des arbres et des étals. La date de prise de vue reste inconnue.

La [photo de l’enseigne](https://ayilaa.s3.eu-west-1.amazonaws.com/attraction/14544/media/67b88fa68cbb3_1740148646_2024-02-15.jpg) et celle de [l’autocar](https://ayilaa.s3.eu-west-1.amazonaws.com/attraction/14541/media/67b88e2445026_1740148260_original_a582b5a9-5907-45fe-b16a-5b545ddb9fb0_IMG_20210714_115239_4.jpg) servent de références pour les couleurs et les matériaux d’Amour Mezam. Le lieu précis de ces photos reste à confirmer. Les devantures, les enseignes associées à des points proches et les étals sont des reconstitutions. Aucune photo ni tuile satellite n’est embarquée.

La commande `node tools/warda-background.mjs --etoudi` génère 710 volumes lointains à partir des empreintes OpenStreetMap du secteur suivant.

## Du marché d’Étoudi vers Émana

Le parcours suit les rues 5.777, 5.769, 5.760 et 5.767 entre les repères 6,64 et 7,70 km. La dernière portion est divisée en deux chaussées. Les étals, arbres et stationnements sont placés sur leurs bords extérieurs. Vues de contrôle du [carrefour Étoudi](https://o-kmer.vercel.app/?sector=axe-nord-08&vue=carrefour), du [virage vers Émana](https://o-kmer.vercel.app/?sector=axe-nord-08&vue=emana) et de la [Boulangerie du Palais](https://o-kmer.vercel.app/?sector=axe-nord-08&vue=palais).

Les vues Esri World Imagery du [carrefour](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128218/139463), de la [rue commerçante](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128217/139462), du [virage](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128217/139461) et des [chaussées séparées](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128216/139460) ont guidé la répartition des arbres et des commerces. Date de prise de vue inconnue.

La [photographie de Financial House Étoudi](https://www.financialhouse.cm/images/gallery/etoudi/DSC_0213.JPG) inspire les tons pêche et crème, les garde-corps et les vitrages verts de certains étages. L’adresse de la [Pharmacie d’Étoudi](https://maligah.com/entreprises/details/pharmacie-d-etoudi?id=97942) confirme la rue 5.769. Les empreintes et les trois commerces proviennent des données OpenStreetMap du jeu. L’aspect des enseignes, les hauteurs et les étals sont interprétés.

La commande `node tools/warda-background.mjs --emana` génère 970 volumes de fond au nord et à l’ouest depuis les empreintes du secteur suivant.

## Bonne Fontaine et Tradex Émana

Du repère 7,70 km au repère 8,74 km, les aménagements suivent les bords extérieurs des deux chaussées. Vues de comparaison du [carrefour Bonne Fontaine](https://o-kmer.vercel.app/?sector=axe-nord-09&vue=fontaine), de [Nezafi](https://o-kmer.vercel.app/?sector=axe-nord-09&vue=nezafi), de [Tradex Émana](https://o-kmer.vercel.app/?sector=axe-nord-10&vue=tradex) et de [Quifeutou](https://o-kmer.vercel.app/?sector=axe-nord-10&vue=quifeutou).

Les vues Esri World Imagery de [l’ouest du carrefour](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128213/139459), du [côté est](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128213/139460), du [virage](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128211/139460), de [la station](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128210/139460) et de [la sortie nord](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128208/139460) servent à distinguer les zones de stationnement, les toitures serrées et les parties boisées. Leur date est inconnue. La [photo résidentielle d’Émana](https://storage.googleapis.com/koutchoumi-listings-original-pictures/orig_667454e19254c.jpeg) guide les tôles, les fermetures bleues et les bananiers des parcelles en retrait.

L’emprise allongée OpenStreetMap 218222040 correspond à l’auvent présumé de la station. Les trois îlots, les poteaux et le bandeau sont une interprétation inspirée de la [photo de Tradex à Ekorezok](https://i0.wp.com/bougna.net/wp-content/uploads/2020/04/Station-service-Tradex-EKOREZOK_1.jpg?fit=700%2C423&ssl=1). Cette photo montre une autre station. Le point Quifeutou est associé à une façade voisine, son emplacement précis reste à confirmer. Aucune image externe n’est incorporée au jeu.

Les commandes `node tools/warda-background.mjs --fontaine` et `node tools/warda-background.mjs --tradex` génèrent respectivement 713 et 418 volumes de fond à partir des empreintes OpenStreetMap des secteurs voisins.

## Après Quifeutou, jusqu’aux 10 km du parcours nord

Le trajet rejoint la [bifurcation](https://o-kmer.vercel.app/?sector=axe-nord-11&vue=bifurcation) vers les rues en terre, passe près de la [chapelle d’Okolo](https://o-kmer.vercel.app/?sector=axe-nord-11&vue=okolo), longe les [cours résidentielles](https://o-kmer.vercel.app/?sector=axe-nord-11&vue=cours) et atteint le [repère des 10 km](https://o-kmer.vercel.app/?sector=axe-nord-11&vue=km10). Ce dernier point correspond à une distance de parcours dans le jeu, sans borne physique supposée.

L’extrait OSRM indiquait 9 735,9 m. Son dernier point portait le repère 9 785 m avec la projection utilisée par le jeu. Le générateur conserve les repères précédents et suit ensuite les voies OpenStreetMap 224301440, 610807881 et 610807884 jusqu’à 10 000 m. Deux raccords d’environ 50 m relient les extrémités des chaussées avant le virage. Les extraits originaux restent intacts.

Les images Esri World Imagery du [grand axe](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128207/139460), de la [bifurcation](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128206/139460), des [premières cours](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128206/139461), du [secteur de la chapelle](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128205/139461), de la [rue transversale](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128205/139462), du [virage boisé](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128205/139463) et de [la fin du parcours](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/128203/139464) guident les densités. Leur date de prise de vue est inconnue. Les [clôtures et arcades](https://storage.googleapis.com/koutchoumi-listings-original-pictures/orig_667454de80575.jpeg) et les [tôles et bananiers](https://storage.googleapis.com/koutchoumi-listings-original-pictures/orig_667454e19254c.jpeg) sont inspirés de photos résidentielles d’Émana. Les photos ne permettent pas de vérifier chaque adresse. Les modèles et couleurs restent des interprétations.

## Depuis la Poste centrale vers le sud sur 10 km

Le tracé OpenStreetMap déjà installé sert de référence pour la distance parcourue. Les 170 premiers mètres conservent le décor de départ. Le décor complémentaire suit chaque chaussée et les changements de direction. Les liens ci-dessous ouvrent des vues de contrôle sans changer le départ normal.

| Portion | Repères observés et choix de rendu |
| --- | --- |
| [OCAM](https://o-kmer.vercel.app/?sector=axe-sud-01&vue=ocam) et [Mfoundassi](https://o-kmer.vercel.app/?sector=axe-sud-02&vue=mfoundassi) | Alternance entre alignements plantés et commerces serrés. [Vue satellite](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34865) et [photo du secteur Mvog Atangana Mballa](https://storage.canalblog.com/56/10/828954/113854883_o.png). |
| OUA et [route de Mbalmayo](https://o-kmer.vercel.app/?sector=axe-sud-04&vue=mbalmayo) | Grands volumes, portails métalliques et cours dégagées devant les entrepôts, d’après les [emprises visibles du ciel](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34864). |
| [Mvan](https://o-kmer.vercel.app/?sector=axe-sud-06&vue=mvan) et Tropicana | Cars blancs, taxis et étals près des agences puis retour de la végétation. [Photo de Global Voyages](https://econuma.com/storage/articles/1630956786OfJkUw8TLtmIhYKWM10ux6iy2XEoNI4E.jpg), [agences](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32070/34864) et [couloir végétal](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32071/34865). |
| [Odza](https://o-kmer.vercel.app/?sector=axe-sud-10&vue=marche) et [Messamendongo jusqu’au km 10](https://o-kmer.vercel.app/?sector=axe-sud-12&vue=km10) | Kiosques jaunes, bordures de terre et bananiers inspirés de la [route](https://dukwat.com/uploads/1002606278.jpg) et des [voies latérales](https://www.homecm.online/common/uploads/2024/03/IMG_1709827173396-scaled.jpg). Vues satellites du [marché](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32075/34867) et de la [fin du parcours](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32077/34865). |

Les images Esri World Imagery et les photos servent de références visuelles. Leur date de prise de vue n’est pas garantie. Les enseignes ponctuelles sont rapprochées des bâtiments voisins. Les couleurs, les étals, les véhicules et la végétation sont des reconstitutions. Les vues des secteurs se chevauchent et ne doivent pas être additionnées pour compter les objets.

Le test `node --test tests/south-route.test.mjs` échantillonne la route à chaque mètre, vérifie les bâtiments cartographiés, les deux bords du parcours et les vues de contrôle.

## Depuis la Poste centrale vers l’est sur 10 km

Le parcours suit la distance routière du fichier axe-est.json. Les 170 premiers mètres gardent la scène de départ. Le boulevard de l’OCAM partage son décor avec le sud. Le raccord de la rue de Kondengui, entre les mètres 1 751 et 1 766, relie deux tronçons disjoints de la carte. Les liens ouvrent des vues de contrôle sans ajouter de menu au jeu.

| Portion du trajet | Références et interprétation |
| --- | --- |
| [Nkoldongo](https://o-kmer.vercel.app/?sector=axe-est-01&vue=nkoldongo) et [rue Ze Mendouga](https://o-kmer.vercel.app/?sector=axe-est-02&vue=mendouga) | Des [toits serrés autour des rues commerçantes](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34866) et une [poche de végétation](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34866) ont guidé la répartition des étals, kiosques et arbres. |
| [Kondengui](https://o-kmer.vercel.app/?sector=axe-est-03&vue=kondengui) et [enceinte](https://o-kmer.vercel.app/?sector=axe-est-04&vue=enceinte) | Le soubassement gris et la partie haute crème reprennent les tons de la [photo extérieure](https://ichef.bbci.co.uk/news/640/cpsprodpb/1D0F/production/_107993470_kondenguiprisonwehanglophonesprionersdedstrikejpg.jpg). Le recul et la répartition des volumes suivent la [vue aérienne](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34869). |
| [Essomba](https://o-kmer.vercel.app/?sector=axe-est-05&vue=essomba) et [Sous-Manguiers](https://o-kmer.vercel.app/?sector=axe-est-07&vue=manguiers) | [Commerces et cours](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34870) alternent avec des [parcelles boisées](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34870). Les enseignes reprennent des noms cartographiés. |
| [Biteng](https://o-kmer.vercel.app/?sector=axe-est-08&vue=biteng) et [Maetur](https://o-kmer.vercel.app/?sector=axe-est-09&vue=maetur) | [Bordures](https://boncoin.cm/sites/default/files/styles/watermark_bc_for_slider/public/gallery_photo/creer_publier_ad/img-20221111-wa0084creer_publier_ad1892144738.jpg?itok=VpfBgaYR), [caniveaux à dalles trouées](https://boncoin.cm/sites/default/files/styles/watermark_bc_for_slider/public/gallery_photo/creer_publier_ad/img-20221111-wa0070creer_publier_ad82880152.jpg?itok=x0nQshdB) et [accotements en terre](https://boncoin.cm/sites/default/files/styles/watermark_bc_colorbox/public/gallery_photo/creer_publier_ad/received_640561838130880creer_publier_ad218810082.jpeg?itok=C4NFlqT8) guident les détails au sol. Les [espaces boisés](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34874) restent ouverts. La station reprend le contour du toit cartographié à Biteng. |
| [Vers Nkoabang](https://o-kmer.vercel.app/?sector=axe-est-11&vue=liberte) et [arrivée au km 10](https://o-kmer.vercel.app/?sector=axe-est-12&vue=nkoabang) | La [photo du carrefour](https://menouactuweb.com/uploads/img/1587.jpeg) et les [dernières parcelles](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32064/34877) inspirent les façades basses et les abords commerçants. |

Les 21 vues Esri World Imagery consultées suivent le tracé. Les photos de rue sont ponctuelles et leur date varie. Les positions des boutiques signalées par un point, les couleurs des enseignes, le mobilier et la végétation restent approximatifs. Les références ne sont pas redistribuées dans le jeu.

Les contrôles partagés du sud et de l’est se lancent avec `node --test tests/south-route.test.mjs`. Ils vérifient le tracé à chaque mètre, les bâtiments de la carte, le décor des deux côtés et les vues de contrôle.

### Contrôle du parcours ouest jusqu’au km 10

Les vues de contrôle ci-dessous laissent le départ normal à la Poste centrale. Le décor existant du boulevard du 20 Mai est conservé jusqu’à la place. Au-delà, les commerces et les plantations suivent les voies de la carte. Les distances correspondent au parcours dans le jeu.

| Portion | Observations et choix de rendu |
| --- | --- |
| [Place du 20 Mai](https://o-kmer.vercel.app/?sector=axe-ouest-01&vue=mai) et [lac](https://o-kmer.vercel.app/?sector=axe-ouest-02&vue=lac) | Les vues du [boulevard](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32064/34864) et du [lac municipal](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32063/34863) ont guidé la transition entre les tribunes, les rives dégagées et les arbres. |
| [Lissouck](https://o-kmer.vercel.app/?sector=axe-ouest-03&vue=lissouck) et [Élig-Effa](https://o-kmer.vercel.app/?sector=axe-ouest-04&vue=elig-effa) | Les [arcades et étals de Mokolo](https://kalarahebdo.net/wp-content/uploads/2023/03/marche-mokolo.jpg) et les [toitures proches de la voie](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34861) servent de référence pour les galeries, les tissus et les parasols. |
| [Melen](https://o-kmer.vercel.app/?sector=axe-ouest-05&vue=melen) et [Mvog-Betsi](https://o-kmer.vercel.app/?sector=axe-ouest-07&vue=mvog-betsi) | [Marché de Melen](https://www.237online.com/wp-content/smush-webp/2021/09/marche-Melen-detruit.jpg.webp), [station en 2014](https://upload.wikimedia.org/wikipedia/commons/7/7b/Total_Melen_Yaound%C3%A9_2014.JPG), [photo publiée lors des travaux à Mvog-Betsi](https://actucameroun-media.fra1.digitaloceanspaces.com/wp-content/uploads/2026/03/26213610/luc-messi-atangana-1.jpg) et [vue aérienne](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32063/34858). Les stands en bois et tôle complètent les boutiques. Les installations temporaires des travaux ne sont pas reproduites. |
| [MEEC](https://o-kmer.vercel.app/?sector=axe-ouest-08&vue=meec) et [ateliers de la route de Douala](https://o-kmer.vercel.app/?sector=axe-ouest-09&vue=garages) | Le [couvert végétal au nord de la route](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34856) se prolonge derrière les bâtiments. Des présentoirs de pneus signalent la zone des garages répertoriés sur la carte. |
| [Oyom-Abang](https://o-kmer.vercel.app/?sector=axe-ouest-11&vue=oyom-abang) et [Nkolbisson](https://o-kmer.vercel.app/?sector=axe-ouest-12&vue=nkolbisson) | La [bande boisée au sud](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34854), le [carrefour](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34853), la [fin du parcours](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34852) et une [voie secondaire du secteur](https://dukwat.com/uploads/IMG-20231118-WA0002-wm-77560.69999998808_watermarked.jpg) guident les plantations et les clôtures. Les interruptions du fond routier vers 9,02 et 9,87 km sont raccordées au niveau du sol dans le jeu. |

Les 20 vues Esri World Imagery et les photos ponctuelles sont des références visuelles de dates différentes. La position des étals, les couleurs des commerces et la forme des façades restent des interprétations. La carte source est conservée. Le moteur ajuste les bâtiments qui chevauchent la largeur jouable de la chaussée.

## Depuis la Poste centrale vers le nord-est sur 10 km

Le tracé suit les rues de la carte OpenStreetMap jusqu’à Nkolfoulou I. Le départ conserve le décor de la Poste sur les 365 premiers mètres. Les références ci-dessous ont servi à différencier les secteurs et les abords de la chaussée. Les photos de rue sont ponctuelles, de dates différentes. La date de chaque prise de vue satellite Esri World Imagery reste inconnue.

| Portion | Repères et choix de rendu |
| --- | --- |
| [Mvog-Ada](https://o-kmer.vercel.app/?sector=axe-ne-01&vue=mvog-ada) et [commerces automobiles](https://o-kmer.vercel.app/?sector=axe-ne-02&vue=autos) | Le [marché](https://pbs.twimg.com/media/DuyVoY3W4AE5kf6.jpg) et les [étals de produits frais](https://gdb.voanews.com/01630000-0aff-0242-c467-08da7ec8d069_w1200_h630.jpg) inspirent les parasols et les paniers de produits. Le bâti suit les [rues serrées du quartier](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32063/34866). |
| [Carrefour Germaine](https://o-kmer.vercel.app/?sector=axe-ne-03&vue=germaine) et [Essos](https://o-kmer.vercel.app/?sector=axe-ne-04&vue=essos) | La [vue du carrefour](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34867) et celle des [îlots commerçants](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34868) guident les plantations et les étals. Un raccord rétablit la chaussée de l’avenue Marc-Vivien-Foé entre les mètres 3 428 et 3 447. |
| [Omnisports](https://o-kmer.vercel.app/?sector=axe-ne-05&vue=omnisports) et [boulevard du Cinquantenaire](https://o-kmer.vercel.app/?sector=axe-ne-06&vue=cinquantenaire) | La [photo du stade](https://yaoundeblog.top/wp-content/uploads/2024/08/le-stade-ahmadou-ahidjo-de-yaoun.jpg) guide les couleurs du débord de toiture et des tribunes. Les [abords du stade](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32060/34868) et les [terrains annexes](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32059/34869) conservent leurs dégagements. |
| [Santa Lucia](https://o-kmer.vercel.app/?sector=axe-ne-07&vue=santa-lucia) et [Ngousso](https://o-kmer.vercel.app/?sector=axe-ne-08&vue=ngousso) | L’emprise cartographiée 527204580 reprend des éléments du [vitrage bleu de l’enseigne](https://pbs.twimg.com/media/Ef8W5owWkAAHJ2F.jpg). La hauteur, l’entrée et les couleurs sont estimées, la succursale photographiée reste à confirmer. Les commerces s’appuient sur les [alignements de Ngousso](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32057/34870). |
| [Ateliers](https://o-kmer.vercel.app/?sector=axe-ne-10&vue=ateliers), [Ngoulmekong](https://o-kmer.vercel.app/?sector=axe-ne-11&vue=ngoulmekong) et [Nkolfoulou I](https://o-kmer.vercel.app/?sector=axe-ne-12&vue=nkolfoulou) | Les [rues latérales](https://storage.googleapis.com/koutchoumi-listings-original-pictures/orig_6786b57ab6472.jpeg), [dalles de drainage](https://storage.googleapis.com/koutchoumi-listings-original-pictures/orig_66d5b992e4817.jpeg) et [espaces boisés](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32054/34874) guident les accotements et la transition vers le km 10. |

Les emplacements de vendeurs et les couleurs sont interprétés. Certaines enseignes correspondent à des points proches des bâtiments. Les liens de contrôle ne changent pas le démarrage du jeu à la Poste centrale.

## Nord-ouest · de la Poste centrale à Fébé

Le parcours de 10 000 m suit le tracé existant OpenStreetMap / OSRM. Le premier tronçon reste commun aux autres départs du boulevard du 20 Mai. Les vues de contrôle suivantes permettent de comparer le décor aux références sans changer l’accueil du jeu.

| Secteur jouable | Indices visuels et choix de reconstitution |
| --- | --- |
| [Warda](https://o-kmer.vercel.app/?sector=axe-no-02&vue=warda) et [Briqueterie](https://o-kmer.vercel.app/?sector=axe-no-03&vue=briqueterie) | Les [abords du carrefour](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34864) laissent place aux [îlots serrés](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32061/34863). Les [grillades photographiées par Africa24](https://i0.wp.com/africa24tv.com/wp-content/uploads/2022/01/brique.png?fit=796%2C429&ssl=1) inspirent les braseros, les brochettes et les comptoirs sous tôle. |
| [Tsinga](https://o-kmer.vercel.app/?sector=axe-no-04&vue=tsinga) et [Socropole](https://o-kmer.vercel.app/?sector=axe-no-05&vue=socropole) | [Toitures rapprochées](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32060/34862), étals et caniveaux, puis [ouverture du boulevard](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32059/34861). Les [lampadaires et arbres de l’avenue Jean-Paul II](https://i.pinimg.com/736x/77/6c/2d/776c2dd48efddb6b92ce74ac84f7df3f.jpg) guident les alignements. |
| [Ntougou](https://o-kmer.vercel.app/?sector=axe-no-06&vue=ntougou) et [Golf](https://o-kmer.vercel.app/?sector=axe-no-07&vue=golf) | Alternance de [grandes parcelles](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32058/34861) et de [fronts plus denses](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32057/34860). Repères commerciaux issus des emprises cartographiées. |
| [Mbankolo](https://o-kmer.vercel.app/?sector=axe-no-08&vue=mbankolo) et [Jean Tsanga Manga](https://o-kmer.vercel.app/?sector=axe-no-09&vue=tsanga) | Densités distinctes de chaque côté aux [lisières](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32058/34859) et dans les [courbes](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32056/34859). Les [maisons au pied de la colline](https://afriquefuture.org/wp-content/uploads/2020/11/Centre-daccueil-Mbankolo-0-600x600.jpg) et la [végétation basse](https://www.expat.com/upload/housing/789857/1748946035_789857_1.jpg) inspirent les plantations à plusieurs profondeurs. |
| [Vatican](https://o-kmer.vercel.app/?sector=axe-no-10&vue=vatican), [école](https://o-kmer.vercel.app/?sector=axe-no-11&vue=ecole) et [Fébé](https://o-kmer.vercel.app/?sector=axe-no-12&vue=febe) | [Noyaux d’habitation](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32055/34858) puis [parcelles espacées](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32053/34857). Les [jardins clos](https://storage.googleapis.com/koutchoumi-listings-original-pictures/orig_6a0d92d7aeffc.jpg) et [accotements de terre](https://www.blog-trotting.fr/media/cache/picture_content_step/uploads/media/3454/block/21468/colline-fb-61d344132481b.jpeg) inspirent les derniers kilomètres. |

Les vues satellites Esri World Imagery et les photos ont servi de références visuelles. Leur date de prise de vue varie ou reste inconnue. Les couleurs, les vendeurs, les clôtures et les plantations sont des interprétations. Quelques bâtiments de fond entre la Briqueterie et Tsinga sont reconstitués pour retrouver la densité visible sur les vues aériennes. Ils sont marqués comme tels dans le jeu en interne. La couverture photographique est partielle sur les deux rives.

## Sud-est · de la Poste centrale au km 10 par Ekounou

Le trajet suit les 10 000 m du fichier axe-se.json (OpenStreetMap / OSRM). Le début du boulevard de l’OCAM est partagé avec le sud. Les liens ouvrent des vues de contrôle sans modifier le départ habituel.

| Secteurs jouables | Références et interprétation |
| --- | --- |
| [OCAM](https://o-kmer.vercel.app/?sector=axe-se-01&vue=ocam) et [Mvog-Mbi](https://o-kmer.vercel.app/?sector=axe-se-02&vue=mvog-mbi) | Les alignements de commerces suivent le boulevard jusqu’à la bifurcation vers la rue André Amougou. |
| [Rue André Amougou](https://o-kmer.vercel.app/?sector=axe-se-03&vue=amougou) et [palais de justice](https://o-kmer.vercel.app/?sector=axe-se-04&vue=justice) | Des constructions de fond reprennent les îlots serrés. Une rive conserve davantage de végétation aux abords des terrains dégagés. |
| [Marché d’Ekounou](https://o-kmer.vercel.app/?sector=axe-se-05&vue=ekounou) | Le [complexe commercial](https://www.yaounde4.cm/ova_por/marche-ekounou/), sa [toiture](https://cvuc-uccc.com/wp-content/uploads/2022/11/WhatsApp-Image-2022-11-17-at-12.09.14.jpeg) et les [arcades vues depuis la rue](https://pbs.twimg.com/media/GCcid7TXsAAfH5I.jpg) guident les teintes et le dessin des baies sur l’emprise 192866062. Les [étals](https://commons.wikimedia.org/wiki/File%3AMarch%C3%A9_d%27Ekounou_%28Yaound%C3%A9%29_%282%29.jpg) inspirent les abords. |
| [Abéga](https://o-kmer.vercel.app/?sector=axe-se-06&vue=abega) et [Nkomo](https://o-kmer.vercel.app/?sector=axe-se-07&vue=nkomo) | L’espace ouvert côté stade contraste avec les boutiques en vis-à-vis. Les [devantures de Nkomo](https://www.arabnews.fr/sites/default/files/styles/670x395/public/2023-03/337E8FN-preview_0.jpeg?h=4362216e) servent de référence pour les rideaux métalliques et vitrines. |
| [Résidence](https://o-kmer.vercel.app/?sector=axe-se-08&vue=residence), [Awaé](https://o-kmer.vercel.app/?sector=axe-se-09&vue=awae) et [Nkolanga](https://o-kmer.vercel.app/?sector=axe-se-10&vue=nkolanga) | Boutiques, ateliers, clôtures et cours en retrait. Les [couleurs des maisons d’Awaé](https://boncoin.cm/sites/default/files/styles/watermark_bc_for_slider/public/gallery_photo/creer_publier_ad/img-20230401-wa0006creer_publier_ad633482928.jpg?itok=-D9oI-rQ) sont indicatives. |
| [Jardins](https://o-kmer.vercel.app/?sector=axe-se-11&vue=jardins) et [km 10](https://o-kmer.vercel.app/?sector=axe-se-12&vue=km10) | Les plantations suivent les poches boisées et les maisons réapparaissent dans les derniers îlots de la rue 4.250. |

Les photos couvrent une partie du parcours. Les vues satellites Esri World Imagery ont servi à comparer les densités et les zones boisées. Les dates varient. Les bâtiments ajoutés en arrière-plan, les étals et les couleurs sont estimés. Les images ne sont pas embarquées dans le jeu.

Vues satellites consultées dans le sens du trajet · [1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32064/34865) · [2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34865) · [3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34865) · [4](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34865) · [5](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34866) · [6](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34867) · [7](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34868) · [8](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34869) · [9](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34870) · [10](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34870) · [11](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32069/34870) · [12](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32069/34871) · [13](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32070/34870) · [14](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32070/34871) · [15](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32071/34871) · [16](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32071/34872) · [17](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32072/34872) · [18](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32072/34873) · [19](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32072/34874)

## Sud-ouest · de la Poste centrale à Mendong

La route de 10 000 m suit le tracé OpenStreetMap / OSRM du fichier axe-so.json. Après les 1 296 premiers mètres communs sur le boulevard de l’OCAM, elle bifurque vers Mvog-Atangana-Mballa. Deux raccords reprennent les extrémités des voies existantes sur les avenues de Mvolyé et de Biyem-Assi.

| Vues dans le jeu | Références et choix visuels |
| --- | --- |
| [Mvog-Atangana-Mballa](https://o-kmer.vercel.app/?sector=axe-so-02&vue=mvog) et [Trois Statues](https://o-kmer.vercel.app/?sector=axe-so-03&vue=statues) | Les [alignements de toits](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34864) et la [vallée](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34864) guident la transition entre les étals et les espaces ouverts. |
| [Mvolyé](https://o-kmer.vercel.app/?sector=axe-so-04&vue=mvolye) et [Efoulan](https://o-kmer.vercel.app/?sector=axe-so-05&vue=efoulan) | Les [parcelles boisées](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34862) et les [abords de la basilique](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/18/95/04/35/basilique-marie-reine.jpg?h=1200&s=1&w=1200) inspirent les plantations. La [vue du palais Charles Atangana](https://pbs.twimg.com/media/FCzzxJgWEAIyzYZ.jpg) guide les arcades, le toit vert et les escaliers extérieurs sur le bâtiment 207197253. |
| [Avenue de Mvolyé](https://o-kmer.vercel.app/?sector=axe-so-06&vue=avenue) et [Le Relais](https://o-kmer.vercel.app/?sector=axe-so-07&vue=relais) | Les [espaces plantés](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34861) laissent place à un [tissu commercial dense](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34860). |
| [Acacias](https://o-kmer.vercel.app/?sector=axe-so-08&vue=acacias) et [rond-point Express](https://o-kmer.vercel.app/?sector=axe-so-09&vue=express) | Les étals suivent les [îlots commerçants](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34859). La [photo du rond-point Express](https://commons.wikimedia.org/wiki/File:Rond_point_express_21.jpg) inspire les arbres élancés et la structure métallique centrale. |
| [Biyem-Assi](https://o-kmer.vercel.app/?sector=axe-so-10&vue=biyem-assi), [Jouvence](https://o-kmer.vercel.app/?sector=axe-so-11&vue=jouvence) et [Mendong](https://o-kmer.vercel.app/?sector=axe-so-12&vue=mendong) | Les [parcelles autour de Jouvence](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32070/34857) et le [dernier carrefour](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32069/34856) guident les bâtiments de fond. Les couleurs de [Dôvv](https://pbs.twimg.com/media/GVgM9rwWQAAJBEG.jpg) sont adaptées à l’emprise 971965944. La photo ne permet pas de confirmer la façade exacte de cette succursale. |

Les photos et les vues satellites Esri World Imagery ont servi de références visuelles. Leur couverture et leur ancienneté varient. Les dimensions des façades, le mobilier, les étals et les bâtiments complémentaires sont estimés. Les liens de contrôle ne changent pas le point de départ du jeu.

Vues satellites consultées dans le sens du trajet · [1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32064/34865) · [2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34865) · [3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34865) · [4](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34864) · [5](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34864) · [6](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34863) · [7](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34862) · [8](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34863) · [9](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34862) · [10](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32069/34862) · [11](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32069/34861) · [12](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34861) · [13](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34860) · [14](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34859) · [15](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34858) · [16](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32069/34858) · [17](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32070/34858) · [18](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32070/34857) · [19](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32070/34856) · [20](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32069/34856)

## Liaisons entre quartiers

Les pointillés verts sur la carte indiquent des rues permettant de changer d’axe sans retourner à la Poste centrale. Les panneaux indiquent la direction du quartier ou de la voie au bout de la liaison. Le guidage des missions garde la priorité sur la carte.

Les liens ouvrent une vue du jeu depuis chaque extrémité. Les distances sont mesurées sur les lignes centrales des rues issues des extraits OpenStreetMap du jeu. Lorsque les sens uniques imposent deux itinéraires, la seconde valeur correspond au retour.

| Rues parcourues | Départ | Retour | Distance en mètres | Esri World Imagery |
| --- | --- | --- | ---: | --- |
| Rues 4.075 et 4.028 | [Rue 4.036](https://o-kmer.vercel.app/?sector=axe-est-01&vue=rue-est-se0) | [OCAM](https://o-kmer.vercel.app/?sector=axe-se-01&vue=rue-est-se0) | 345 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34865) |
| Rue Joseph Ayissi et rue 4.116 | [Nkolndongo](https://o-kmer.vercel.app/?sector=axe-est-01&vue=rue-est-se1) | [Mvog-Mbi](https://o-kmer.vercel.app/?sector=axe-se-01&vue=rue-est-se1) | 662 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34866) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32065/34865) · [Vue 3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34865) |
| Rues 4.054, 4.055 et 8.011 | [Kondengui](https://o-kmer.vercel.app/?sector=axe-est-03&vue=rue-est-se2) | [Ekounou](https://o-kmer.vercel.app/?sector=axe-se-04&vue=rue-est-se2) | 1032 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34867) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34867) |
| Rues 4.077 et 8.751 | [Kondengui](https://o-kmer.vercel.app/?sector=axe-est-03&vue=rue-est-se3) | [Ekounou](https://o-kmer.vercel.app/?sector=axe-se-05&vue=rue-est-se3) | 1060 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34868) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34868) · [Vue 3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34869) |
| Rues 8.778, 8.772, 8.804 et 8.769 | [Rue 4.509](https://o-kmer.vercel.app/?sector=axe-est-06&vue=rue-est-se4) | [Nkomo](https://o-kmer.vercel.app/?sector=axe-se-06&vue=rue-est-se4) | 1353 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34871) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34870) · [Vue 3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34870) |
| Rues 8.005, 8.032 et 8.001 | [Ekounou](https://o-kmer.vercel.app/?sector=axe-se-03&vue=rue-se-sud0) | [Bd de l’OUA](https://o-kmer.vercel.app/?sector=axe-sud-02&vue=rue-se-sud0) | 1264 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34866) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34865) · [Vue 3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34864) |
| Rue 4.016 | [Mfoundassi](https://o-kmer.vercel.app/?sector=axe-sud-02&vue=rue-sud-so0) | [Mvog-Mbi](https://o-kmer.vercel.app/?sector=axe-so-02&vue=rue-sud-so0) | 219 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34865) |
| Rue 4.002 | [Bd de l’OUA](https://o-kmer.vercel.app/?sector=axe-sud-03&vue=rue-sud-so1) | [Trois Statues](https://o-kmer.vercel.app/?sector=axe-so-03&vue=rue-sud-so1) | 964 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34864) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32068/34863) · [Vue 3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32067/34864) · [Vue 4](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32066/34864) |
| Avenue du Dr Eugène Jamot | [Lac municipal](https://o-kmer.vercel.app/?sector=axe-ouest-02&vue=rue-ouest-no0) | [Warda](https://o-kmer.vercel.app/?sector=axe-no-02&vue=rue-ouest-no0) | 364 / 422 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32063/34863) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32063/34864) |
| Rue 2.011 et rue de la Briqueterie | [Mokolo](https://o-kmer.vercel.app/?sector=axe-ouest-03&vue=rue-ouest-no1) | [Briqueterie](https://o-kmer.vercel.app/?sector=axe-no-03&vue=rue-ouest-no1) | 893 / 909 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34862) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34863) |
| Boulevard Sultan Njoya Ibrahim | [Mokolo](https://o-kmer.vercel.app/?sector=axe-ouest-04&vue=rue-ouest-no2) | [Tsinga](https://o-kmer.vercel.app/?sector=axe-no-04&vue=rue-ouest-no2) | 1333 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32062/34861) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32061/34861) · [Vue 3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32060/34861) · [Vue 4](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32060/34862) |
| Rues 2.037 et 1.032, Djoungolo et retour par Nlongkak | [Briqueterie](https://o-kmer.vercel.app/?sector=axe-no-03&vue=rue-no-nord0) | [Djoungolo](https://o-kmer.vercel.app/?sector=axe-nord-03&vue=rue-no-nord0) | 1109 / 1607 | [Vue 1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32061/34863) · [Vue 2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32061/34864) · [Vue 3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/32060/34864) |

Les [panneaux verts photographiés à Yaoundé](https://www.mousonturm.de/images/2023_07_LIGNA-Yaounde-Frankfurt-WalkAvant-Scene-6-scaled.jpg?w=1600) inspirent les indications. Les [étals de Mokolo](https://www.cameroon-tribune.cm/administrateur/photo/normal_dbc79a4.jpg), [tissus imprimés](https://www.pressafrik.com/photo/art/grande/66094831-47029745.jpg?v=1657993227) et [commerces de Mvog-Mbi](https://www.homecm.online/common/uploads/2024/06/352505251_2759362380931029_7978770881343910189_n-3.jpg) guident les présentoirs et parasols. Les [façades de Nkolndongo](https://media.bazarafrique.com/upload/post/6231ca2d1bf8f040645549.png) et [abords du marché d’Ekounou](https://cvuc-uccc.com/wp-content/uploads/2022/11/WhatsApp-Image-2022-11-17-at-12.09.14.jpeg) complètent les références aériennes.

Ces images d’époques différentes servent de références visuelles. Les panneaux, les produits exposés et les constructions de fond sont reconstitués. Le réseau utilise les rues couvertes par deux secteurs voisins. Les zones sans continuité cartographique ne reçoivent pas de raccourci artificiel.

### Traversées de Mvog-Ada et de la Réunification

Les trois parcours ci-dessous complètent les douze premières liaisons. Les distances sont arrondies sur les lignes centrales OSM. Les deux sens empruntent des rues différentes à certains carrefours. Les secteurs intermédiaires se préparent en arrière-plan, sans nouvelle sélection à l’accueil.

| Itinéraire | Aller | Retour | Repères et vues dans le jeu |
| --- | ---: | ---: | --- |
| Mvog-Ada – Nkolndongo | 1 125 m | 1 137 m | [Rue Ze Mendouga](https://o-kmer.vercel.app/?sector=ze-mendouga&vue=rue-ne-est1), pièces automobiles, carrefour Eldorado |
| Mvog-Ada – Warda | 2 350 m | 2 376 m | [Pont de la Gare](https://o-kmer.vercel.app/?sector=axe-ne-02&vue=rue-ne-nord0), [Kennedy](https://o-kmer.vercel.app/?sector=pont-gare&vue=rue-ne-nord1), rue du Maréchal Foch |
| Olézoa – Melen | 3 258 m | 3 116 m | Rue Joseph Atemengue, [place de la Réunification](https://o-kmer.vercel.app/?sector=atemengue&vue=rue-monument), [EMIA et rue de Melen](https://o-kmer.vercel.app/?sector=reunification&vue=rue-so-ouest2) |

Les nouvelles emprises, les rues et les commerces proviennent des [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright). Les deux ponts sont représentés par des chaussées continues avec garde-corps. La circulation à plusieurs niveaux sous les tabliers reste simplifiée. Le relief provient des [données Terrarium](https://registry.opendata.aws/terrain-tiles/).

Les photos de [Mvog-Ada](https://x.com/ngimbis/status/1075398949270372354), de [Kennedy](https://tdkuich.mondoblog.org/files/2014/10/Avenue-kennedy-yde.jpg) et du [monument de la Réunification](https://commons.wikimedia.org/wiki/File:Monument_Reunification_6.JPG) servent de références d’ambiance et de silhouette. Les étals, les couleurs des façades et la double spirale sont des interprétations. La statuaire de la place reste à modéliser. Ces sources ne fournissent pas de relevé photographique continu des deux côtés.

Vues Esri World Imagery consultées le long des parcours, regroupées par zone géographique

- Olézoa – Melen · [69721-64128](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64128/69721) · [69722-64128](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64128/69722) · [69723-64128](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64128/69723) · [69724-64128](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64128/69724) · [69724-64129](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64129/69724) · [69725-64129](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64129/69725) · [69725-64130](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64130/69725) · [69726-64130](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64130/69726) · [69726-64131](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64131/69726) · [69727-64131](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64131/69727) · [69727-64132](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64132/69727) · [69727-64133](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64133/69727) · [69728-64132](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64132/69728) · [69728-64133](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64133/69728) · [69728-64134](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64134/69728)

- Mvog-Ada – Warda · [69728-64125](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64125/69728) · [69729-64125](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64125/69729) · [69729-64126](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64126/69729) · [69730-64126](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64126/69730) · [69730-64127](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64127/69730) · [69731-64126](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64126/69731) · [69732-64126](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64126/69732) · [69732-64127](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64127/69732) · [69733-64127](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64127/69733)

- Ze Mendouga · [69733-64128](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64128/69733) · [69733-64130](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64130/69733) · [69734-64128](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64128/69734) · [69734-64129](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64129/69734) · [69734-64130](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64130/69734)

### Devantures et commerces

Les noms des enseignes sont issus des points de commerce [OpenStreetMap](https://www.openstreetmap.org/copyright) situés dans les bâtiments relevés. Le jeu sélectionne jusqu’à trois commerces proches de la façade. La position exacte de chaque porte, les couleurs et les panneaux sont reconstitués. Les étals ajoutés pour le décor portent des indications génériques. La [vue de Kennedy](https://tdkuich.mondoblog.org/files/2014/10/Avenue-kennedy-yde.jpg) et la [devanture de Melen EMIA](https://www.peoplefinance.cm/media/agence/media/f990f80e-1e0c-465b-9007-1dc78187502a.jpg) servent de références visuelles. Les relevés ne garantissent pas que les établissements soient toujours en activité.

Vues à hauteur de rue dans le jeu · [Carrefour EMIA](https://o-kmer.vercel.app/?sector=reunification&vue=rue-emia) · [Librairie](https://o-kmer.vercel.app/?sector=reunification&vue=rue-librairie) · [Informatique](https://o-kmer.vercel.app/?sector=pont-gare&vue=rue-informatique) · [Pièces automobiles](https://o-kmer.vercel.app/?sector=ze-mendouga&vue=rue-pieces)

## Rues secondaires de proximité

Les tracés proviennent des extraits OpenStreetMap déjà présents dans les secteurs. Des vues [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) au niveau 17 ont servi à distinguer les îlots serrés, emprises végétales et grandes toitures. La date de prise de vue est inconnue. Les liens photographiques donnent un contexte de quartier, sans garantie sur les deux faces de chaque rue. Les décors ajoutés sont des estimations. Les images ne sont pas redistribuées.

| Rue et voie OSM | Vue de travail | Tuiles colonne / ligne | Contexte |
|---|---|---|---|
| Rue 3.386 · 205344096 | reunification / rue-3386 | 69724 / 64128–29 et 69723 / 64129 | Début dense, puis allée et parcelles végétalisées. [Melen, ONU-Habitat](https://unhabitat.org/news/16-jul-2019/how-one-man-from-the-slums-of-yaounde-turned-waste-into-a-business) |
| Rue 4.104 · 198744768 | ze-mendouga / rue-4104 | 69734 / 64128–29 et 69735 / 64128 | Petites toitures, étals et commerces. Façades estimées. |
| Rue du Mfoundi · 199028528 | pont-gare / rue-mfoundi | 69731 / 64127–28 et 69732 / 64126 | Végétation puis zone de vente, [marché en 2025](https://actucameroun.com/2025/07/23/yaounde-fermeture-momentanee-du-marche-du-mfoundi/). Le tracé atteint la limite de l’extrait. |
| Avenue de France · 229912561 | atemengue / rue-france | 69727 / 64132 | Préservation des grands retraits et des arbres. [Entrée de l’université](https://commons.wikimedia.org/wiki/File:Entr%C3%A9e_universit%C3%A9_de_Yaound%C3%A9_1.jpg) |

Les vues de travail utilisent les paramètres sector et vue. Ces rues enrichissent les quartiers existants sans provoquer de bascule de secteur supplémentaire.
