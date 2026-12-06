# Quartier Libre — environnement et première simulation de vie

## Base et périmètre

Reprise de `quartier-libre-corrige.zip` (58 tests). Le monde géographique principal, les fondations, les collisions, l'archive V1 et les sauvegardes existantes ont été préservés. Pas de nouvelle superposition de la zone de référence. Les nouveaux modèles et textures procéduraux sont originaux ; aucun modèle photoréaliste téléchargé ni aucune photo de référence incorporée.

## Changements

- Routes : bandes latérales obtenues par différence polygonale de la même géométrie que la chaussée ; trottoirs de largeur cohérente lorsque cartographiés ; matériau de terre compactée distinct du terrain naturel ; matériau de trottoir original ; marquages indicatifs sur axes goudronnés à nombre de voies connu.
- Architecture : variantes de dimensions des fenêtres, teintes et toits inclinés sur des empreintes rectangulaires compatibles. Aucune modification arbitraire des emprises OSM. Les fondations massives et bâtiments complexes demandent encore une revue artistique.
- Réseau : exclusion accrue des chaussées, des terre-pleins étroits et placement du côté cohérent du corridor ; câbles plus fins. Les connexions procédurales ne représentent pas un plan ENEO relevé.
- Végétation : feuillage des modèles existants, bosquets tropicaux originaux instanciés, textures de végétation et plaques de sol drapées, exclusions routes/bâtiments/zones humides/espaces protégés.
- Commerce : petites tables et parasols Mobile Money avec marchandises, stands de poisson et plantain braisés avec foyer, grille et aliments, beignets avec marmites, enseignes selon catégories, zones commerciales prioritaires, vendeurs stationnaires. Commerces générés et noms inventés distingués des repères cartographiés.
- Population : modèles procéduraux stylisés (silhouettes, coiffures, tenues, carnation et animations), modèles existants conservés en partie, motos utilitaires et voitures compactes/van ; géométries regroupées par partie animée pour limiter les appels de rendu. Marche sur parcours locaux, pas encore de navigation générale par objectifs.
- Avatar : choix d'apparence et de profil, vue troisième ou première personne, caméra avec protection contre le terrain et les bâtiments, animation de marche, changement de tenue scolaire.
- Simulation : journée, besoins, objectifs selon profil, actions à la maison fictive, activité scolaire simplifiée, devoirs, sommeil, rencontres et achats FCFA. Argent et services antérieurs restent disponibles. La progression de vie est conservée séparément selon le profil ; l'économie héritée est encore commune.
- Conduite : contrôle cinématique d'une voiture, accélération/frein/recul, direction, placement sur le relief, contrôle de collisions et sortie à l'arrêt. Pas encore de trafic autonome, de passagers, de carburant ni de missions de chauffeur spécifiques.
- Son : effets synthétiques de moteur, moto et braises selon proximité. Pas de voix camerounaises réelles, musique ou enregistrements locaux intégrés.
- Catalogue des repères OSM : `dist/data/landmarks-catalog.json` ; statut explicite localisation seule ou bâtiment procédural non vérifié.

## Références documentaires

- https://www.yaounde4.cm/ova_por/marche-de-mvog-mbi/ — importance du marché et de la vie commerciale.
- https://archives.yusiip.cm/actualite_presentation.php?actualite=1572&titre=Crackdown+announced+at+Yaound%C3%A9%27s+Mvog-Mbi+market — vue de la rue, commerces, accotement, caniveaux et circulation.
- https://www.homecm.online/properties/terrain-titre-a-vendre-au-carrefour-mvog-mbi/ — carrefour, enseignes, taxis compacts, bâtiments à étages.
- https://camerounmaison.com/web/detail_maison/2463 — façade et activités commerciales du quartier.
- https://commons.wikimedia.org/wiki/Category:Streets_in_Yaound%C3%A9 — références futures, licences à contrôler au niveau de chaque fichier.

Ces pages et images servent uniquement à l'observation. Aucun contenu photographique n'a été extrait dans le jeu. Les trois nouvelles textures `ql-*.jpg` sont générées procéduralement, les autres crédits restent dans le catalogue existant.

## Validation et limites

67/67 tests automatisés réussis. L'intégration Node avec OSM réel, relief et géométries Three.js a généré 85 commerces, 342 poteaux, 272 connexions, 85 voitures, 110 motos, 155 PNJ (vendeurs inclus) et 520 implantations végétales supplémentaires ; les GLB et canvas étaient remplacés par des substituts pour le test, donc ces nombres ne sont pas des mesures du navigateur. Les tests de vie vérifient les transactions, objectifs, sauvegardes, besoins, horaires et le passage au jour suivant. Les tests des modèles vérifient les dimensions, le regroupement des maillages et la géométrie finie. Le serveur répond HTTP 200 ; Chromium a bloqué la navigation locale (ERR_BLOCKED_BY_ADMINISTRATOR). Aucun FPS ni résultat photoréaliste n'est revendiqué.

À vérifier en jouant : formes exactes des intersections et accès, rendu des nouveaux modèles, caméra, interactions, contact des véhicules, continuité de la conduite, compatibilité tactile et manette. Les modèles procéduraux ne remplacent pas la future bibliothèque d'assets détaillés. Les intérieurs, écoles jouables en 3D, familles, carrières, commerce complet, trafic autonome, relations complexes et transitions de vie restent à implémenter. Ne pas considérer les jalons 1A–1E comme validés intégralement.
