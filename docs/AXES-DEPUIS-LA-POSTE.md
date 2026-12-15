# Depuis la Poste centrale vers Étoudi

Le premier parcours suit la route choisie par [OSRM](https://router.project-osrm.org/route/v1/driving/11.5203,3.86165;11.5149,3.87389;11.52526,3.91489;11.5242,3.935?overview=full&geometries=geojson&steps=true) sur 9 735,9 m. Les 11 secteurs supplémentaires se recouvrent tous les 850 m en coordonnées locales. Le cumul de la projection du jeu atteint 9 785 m. Les kilomètres du tableau sont ramenés à la distance routière.

Dans le menu de pause à pied, choisir « Suivre le boulevard du 20 Mai ». Les changements de tronçon rechargent le secteur. La carte montre le tracé bleu. Le passage en pointillé au troisième tronçon propose une traversée à l’arrêt sans intérieur modélisé. Le menu permet de revenir à la Poste.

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
