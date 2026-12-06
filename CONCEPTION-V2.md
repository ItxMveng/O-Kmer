# Quartier Libre — direction validée

## Produit

Jeu en monde ouvert original au Cameroun, rendu réaliste, jouable directement dans le navigateur sur ordinateur, smartphone et tablette. Clavier/souris, tactile et manette. Yaoundé est la ville candidate retenue pour l'étude, pas encore une reconstitution acquise. L'état actuel du territoire est recherché, sans prétention de mise à jour en direct.

Le prototype dans dist reste une ancienne maquette rejetée pour son rendu. Ne pas le publier comme réponse au nouveau cahier des charges. Le module src/input.mjs prépare la prochaine version ; il n'est pas encore intégré à un nouveau jeu.

## Données et fidélité

Sources à croiser, consultées le 3 décembre 2026 :

| Source | Usage prévu | Limites |
|---|---|---|
| https://download.geofabrik.de/africa/cameroon.html | Tracé des voies, emprises et lieux OSM | Date d'extraction différente de la date de relevé ; complétude variable |
| https://portal.transport-data.org/@tumi/geodata-yaounde-cameroon | Base structurée de Yaoundé | Extraction d'avril 2025 ; comparer aux sources récentes |
| https://docs.overturemaps.org/getting-data/cloud-sources/ | Comparaison des bâtiments et lieux | Éditions mensuelles ; vérifier provenance et observation de chaque objet |
| https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2 | Changements étendus, végétation, urbanisation | Meilleures bandes à 10 m ; nuages ; pas de détails de façade |
| https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1 | Complément de volumes et hauteurs estimées | Série 2016–2023 ; ne prouve pas l'état actuel |

Pour chaque zone : conserver source, licence, date de publication, date d'acquisition quand connue, résolution, couverture nuageuse, confiance et corrections manuelles. Les contradictions donnent lieu à revue ; pas de fusion aveugle. Photos au sol autorisées nécessaires pour enseignes, revêtements, mobilier, façades et identité locale. Aucun relevé satellitaire récent de Yaoundé n'a encore été téléchargé ou validé.

## Architecture cible

Rendu local dans le navigateur. WebGL2 comme base de compatibilité ; WebGPU éventuel après mesure. Le changement de moteur seul ne corrige pas la qualité des ressources. Réutiliser modèles glTF, animations, matériaux PBR et physique existants. Découper le monde en secteurs chargés autour du joueur, avec niveaux de détail, textures compressées, géométrie répétée mutualisée et téléchargement progressif.

Même progression et mêmes missions sur tous les appareils. Adapter résolution, ombres, portée d'affichage, végétation et figurants sans supprimer les personnages nécessaires aux missions. Cibles à mesurer, pas garanties : 30 images/s sur appareils mobiles de référence à sélectionner, 60 images/s sur PC de référence. Mesurer aussi mémoire, chauffe, stabilité prolongée et volume de téléchargement.

## Commandes

| Support | Déplacement et caméra | Actions |
|---|---|---|
| PC | Touches physiques ZQSD/WASD ; souris pour caméra | Interagir, courir, entrer/sortir, pause ; remappage prévu |
| Mobile/tablette | Stick gauche ; geste caméra à droite ; multitouch | Boutons contextuels accessibles, conduite dédiée, zones sûres écran |
| Manette standard | Stick gauche déplacer/diriger ; stick droit caméra | A/croix interagir, gâchettes accélérer/freiner, Start pause |

Détection manette à chaque image, zone morte contre la dérive, reconnexion, adaptation des indications. Les manettes sans mapping standard demandent une configuration explicite. HTTPS en production. Tester une vraie manette et de vrais appareils avant d'annoncer leur compatibilité. Annuler les commandes sur perte de focus et interruption tactile. Menus navigables avec chaque dispositif, pas uniquement la scène 3D.

## Profondeur du jeu

Objectif final : plusieurs quartiers reliés, histoire à embranchements, activités rejouables, relations et réputation, véhicules et économie persistante. Séparer moteur de missions, données narratives, circulation, habitants et sauvegarde versionnée. La génération de variantes doit modifier destinations, contraintes et conséquences ; éviter de promettre des heures de jeu sur la seule répétition de livraisons.

## Ordre de réalisation

1. Auditer la couverture et dater les données d'une zone de Yaoundé ; sélectionner les références au sol.
2. Construire une scène représentative réaliste avec ressources réutilisées et comparer le résultat aux références.
3. Vérifier déplacement, caméra, conduite et menus au tactile, clavier/souris et manette ; mesurer les performances sur appareils réels.
4. Construire un quartier complet avec plusieurs activités et une progression sauvegardée.
5. Étendre en secteurs et tester la variété, la durée de jeu et la stabilité de sessions longues.

La scène de référence est un jalon de qualité, pas une réduction de la portée finale. Pas de publication de remplacement tant que la nouvelle direction visuelle n'est pas démontrée.
