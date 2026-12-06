# Quartier Libre — V4, extension multi-secteurs

## Ce qui est livré

- V3 conservée, archive V1 et données géographiques originales intactes.
- Répartition déterministe des commerces, voitures, motos, piétons, végétation et réseaux électriques par cellules de 200 m. Les budgets globaux ne sont plus consommés prioritairement autour du point de départ. La sélection des commerces favorise les repères commerciaux cartographiés à l'intérieur de chaque cellule.
- Les cinq secteurs nommés de la carte embarquée sont accessibles via les repères du menu Carte. Ces noms sont déduits de la proximité de lieux OSM, pas de limites administratives.
- Importateur `tools/city-import.mjs` sans dépendance npm : génération d'une grille de secteurs, récupération séquentielle des données OSM et SRTM, cache des sources, contrôle des données, manifeste des secteurs installés, import depuis des fichiers locaux. Les bâtiments emblématiques reçoivent un catalogue OSM distinct des modèles procéduraux (ils ne sont pas encore reproduits photographiquement).
- Sélecteur de secteurs à l'accueil et dans le menu Pause. Un seul secteur de 1,3 km × 1,3 km est rendu à la fois pour éviter de charger toute la ville dans le navigateur. Le changement de secteur recharge la page ; il n'est pas encore un streaming continu à pied/en voiture.
- FCFA, respect, progression de vie et profils conservés entre secteurs. Les coordonnées, services locaux et lieux découverts sont mémorisés séparément pour chaque secteur. Les rencontres utilisent une identité préfixée par le secteur.
- Pour les nouvelles zones importées, les empreintes des bâtiments proviennent d'OSM. Aucun remplissage de logements fictifs sur les parcelles non cartographiées n'est ajouté automatiquement ; les accessoires et commerces procéduraux restent des approximations scéniques. Recherche des écoles/universités sur les données du secteur, sans inventer des établissements réels.

## Installation et utilisation

1. Décompresser le projet V4 dans un dossier indépendant. Node.js 22+ (Node 24 convient).
2. Dans le terminal PowerShell, lancer `node serve.cjs` ; ouvrir http://localhost:8081. Si le port est occupé, arrêter le précédent serveur. Aucun npm install nécessaire.
3. Dans la carte (`M`), rechercher Mvog-Mbi, Mvog-Atangana-Mballa, Olézoa, Nkolndongo ou Montée Zoé pour placer un repère approximatif.
4. Pour ajouter de vrais secteurs, ouvrir un second terminal à la racine du projet. Une grille de 80 secteurs supplémentaires est déjà planifiée autour de la carte actuelle (rayon nominal 5 km, carré englobant environ 11,7 km de côté ; ce n'est pas la limite officielle de Yaoundé).

```powershell
node tools/city-import.mjs --next 4
node tools/city-import.mjs --status
```

Répéter l'import si nécessaire. `--next` accepte 1 à 20 secteurs par exécution. Le script s'arrête explicitement sur un échec réseau, sans publier un secteur incomplet. Les secteurs sans routes compatibles sont enregistrés séparément. Actualiser le navigateur avec Ctrl+F5 après une importation réussie, puis choisir le secteur à l'accueil ou dans le menu Pause. La progression du téléchargement est affichée dans le terminal. Les secteurs installés sont réutilisés ; les données et le relief sont mis en cache.

Pour étendre la grille au-delà du premier périmètre :

```powershell
node tools/city-import.mjs --plan 10
node tools/city-import.mjs --next 4
```

Le rayon nominal autorisé est de 1 à 12 km. Le périmètre est une grille carrée, non un contour administratif ; certaines mailles peuvent être hors de la ville ou non jouables. Les anciens secteurs installés ne sont pas supprimés. Une grande extension demande davantage de stockage, de données et de contrôles, et doit respecter les quotas des services.

Pour un quartier précis, à partir de coordonnées vérifiées : `node tools/city-import.mjs --sector IDENTIFIANT "Nom du quartier" LATITUDE LONGITUDE`. `IDENTIFIANT` est en minuscules sans espaces. Le nom est fourni par l'utilisateur ; les noms déduits automatiquement du plan proviennent des nœuds OSM lorsqu'ils existent. Ne pas utiliser un identifiant déjà associé à d'autres coordonnées.

Import hors ligne : la même commande accepte `--osm chemin/overpass.json --dem chemin/elevation.json`. L'OSM doit être un export Overpass JSON avec géométrie des ways (`out geom`), le DEM une grille carrée d'altitudes finies avec `extent:650`, `origin:[longitude,latitude]`, `size`, `grid`. Les coordonnées doivent être identiques à celles du secteur. Les relations OSM complexes ne sont pas rendues par cet importateur ; les bâtiments coupés aux bords du secteur sont ignorés, et les ponts/tunnels ne sont pas convertis en routes de surface. Les routes sont découpées à la bordure pour éviter les longs segments hors carte.

Les endpoints par défaut sont Overpass API et Open Topo Data SRTM 30m. Les téléchargements sont séquentiels, les requêtes DEM limitées à 100 points par lot, avec une pause supérieure à 1 seconde entre lots ; respecter les quotas et conditions publiques. Pour importer massivement, préférer un serveur propre ou des exports locaux ; variables facultatives `QL_OVERPASS_URL` et `QL_ELEVATION_URL`. Références : https://dev.overpass-api.de/overpass-doc/en/full_data/bbox.html ; https://www.opentopodata.org/ ; https://www.openstreetmap.org/copyright. SRTM 30 m est la résolution nominale de la source ; la grille du jeu échantillonne à ~54 m. Aucun relief n'est inventé en cas de donnée manquante.

## Tests et couverture de la carte embarquée

74 tests automatisés réussis. L'intégration utilise les véritables données OSM et le moteur Three.js, avec substituts pour les modèles GLB dépendant du navigateur. Les allocations par quartier (commerces/poteaux/voitures/motos/habitants) : Mvog-Mbi 20/103/18/22/36 ; Mvog-Atangana-Mballa 11/47/15/21/25 ; Olézoa 11/34/12/12/14 ; Nkolndongo 5/31/9/11/10 ; Montée Zoé 11/20/13/10/21 ; autres 27/97/18/34/49. 520 implantations végétales supplémentaires au total. Ces quantités sont des résultats procéduraux, non un recensement. Les positions des pôles sont contrôlées par les tests.

Import hors ligne vérifié à partir du fichier OSM réel embarqué transformé en JSON Overpass et de son DEM existant : 233 voies compatibles, 2537 empreintes, 121 lieux. Le secteur de test est retiré de la livraison pour ne pas présenter une copie du secteur initial comme un nouveau quartier.

## Limites / travaux restant

L'environnement de développement ne résout pas le domaine Overpass et Chromium refuse le localhost (ERR_BLOCKED_BY_ADMINISTRATOR). Le serveur HTTP a répondu 200, les tests de code et de géométrie passent, mais aucun nouveau secteur extérieur n'a pu être téléchargé et le rendu navigateur du sélecteur n'a pas été vérifié ici. La ville entière n'est donc pas déjà installée : seul le secteur initial est fourni et l'extension est automatisée sur le PC de l'utilisateur. La planification ne vaut pas couverture administrative. Les monuments dédiés, façades photographiquement vérifiées, intérieurs, trafic continu, comportements complexes, audio réel et transitions de vie complètes restent à développer. La compatibilité tactile et manette n'a pas été retestée sur matériel physique. Les quartiers importés doivent être inspectés individuellement avant une publication.
