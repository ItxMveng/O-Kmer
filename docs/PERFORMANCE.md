# O-Kmer · lot de performance navigateur

## Chargement

- Le choix du quartier et le bouton **Commencer à jouer** sont disponibles sans attendre les modèles 3D de l’aperçu.
- Les données du quartier, les matériaux, les personnages et le ciel se chargent en parallèle. Le catalogue des quartiers n’est plus téléchargé une deuxième fois au clic.
- Les deux textures de rugosité aussitôt écartées sur l’asphalte et la latérite ne sont plus demandées. Le modèle de 8,8 Mio de l’habitant original n’est demandé que si ce personnage est sélectionné ; les autres avatars gardent leur propre modèle.
- L’aperçu de l’accueil arrête son animation et libère son contexte WebGL quand le jeu démarre. Les fonctions de sélection, la sauvegarde, le rendu du quartier et le trafic restent disponibles.

## Fluidité

En réglage moyen (y compris le mode automatique sur bureau lorsqu’il choisit moyen), la carte des ombres du soleil est recalculée une image sur deux. Un gros mouvement, une nouvelle vue ou un changement d’éclairage déclenchent un rafraîchissement immédiat. La qualité élevée conserve la cadence d’origine ; la qualité faible ne calcule pas ces ombres.

## Contrôle de régression

Tester l’accueil à cache vide, entrer dans la Poste Centrale et un autre secteur, marcher, puis revenir à une caméra photo. Mesurer séparément le délai avant le bouton Jouer et le délai jusqu’à l’état jouable. Pour une mesure de fluidité comparable, garder le même secteur, cadrage, réglage graphique et appareil ; ne pas assimiler le débit d’images d’un navigateur en rendu logiciel à celui d’un PC joueur.

## Construction du secteur

Le profil de génération a montré de nombreuses recherches répétées du segment de route le plus proche, notamment pour éviter que les façades ne débordent sur la chaussée. L’index garde les vecteurs des segments et réutilise ses marques de visite ; quand la meilleure réponse est déjà plus près que le bord de la zone examinée, il ne parcourt pas les cases suivantes. L’assemblage des routes écarte aussi les triangles dont les emprises ne se touchent pas avant de calculer leurs intersections. La distance, l’ordre aux égalités, la géométrie des rues et les règles de collision restent inchangés.

## Animation de la marche et des virages

Conserver l’amorti, les appuis et le balancement réciproque ajouté dans `3598d00`. Les axes de rotation propres à l’avatar se calculent une fois par pose ; les rotations consécutives du même os ou de deux os frères réutilisent l’orientation du parent. Les modèles déjà animés par cette méthode ne créent pas un deuxième lecteur de clips inutilisé. Le joueur immobile ne lance pas de requête de collision ou de matière pour un pas inexistant. Tester départ, arrêt, virage, marche/course et dialogue sur les cinq morphologies, sans confondre temps de calcul d’une pose et fréquence d’affichage de la scène.

## Qualité automatique et première image

Le mode automatique commence avec une résolution et une distance d’affichage modérées, sans ombres dynamiques coûteuses. Il observe les images lentes, y compris au-delà de 500 ms, adapte la résolution et la distance d’affichage, puis rétablit progressivement les réglages si la machine a de la marge. Une fenêtre masquée, un menu ou une vue photo n’influence pas la mesure ; les vues photo et les réglages manuels gardent leur qualité. La géométrie, les collisions, les axes et les budgets de population ne changent pas.

Les accessoires de rue sont téléchargés pendant l’assemblage du quartier plutôt que dans deux vagues séparées en fin de chargement. Ils restent prêts à l’entrée dans le jeu pour éviter un gel lorsque leurs textures arrivent pendant la marche.

## Tampons des façades et des moulures

Les murs, panneaux et petites moulures remplissent directement des tampons par matériau et par zone. La construction ne crée plus une géométrie indexée Three.js pour chaque rectangle, suivie d’une copie non indexée. Les positions, normales, coordonnées de texture et l’ordre des triangles sont comparés à la construction Three.js précédente. Les emprises, les collisions, les matériaux et la distance d’affichage ne sont pas modifiés.

## Index des cinq axes et des décors de fond (bd70f93)

Les index spatiaux ne changent ni les règles de sélection ni les coordonnées.
Sur 76 887 segments des cinq axes sud/est/ouest/nord-est/nord-ouest, les réponses
du calcul de correspondance sont exactement identiques à bd70f93. Les médianes
de 30 passages Node, construction de l'index incluse, passent respectivement
de 3,06 à 1,71 ms, de 6,62 à 2,60 ms, de 8,47 à 2,95 ms, de 8,86 à 2,95 ms
et de 6,16 à 2,38 ms.

Pour les bâtiments de fond, le contrôle des distances à toutes les routes et
cours d'eau préfiltre maintenant par une grille de 24 m. L'emprise maximale des
parcelles générées est utilisée de façon conservatrice avant le contrôle exact.
Les plans complets (bâtiments, coordonnées, identifiants, parcelles et ordre)
restent strictement identiques dans les quatre secteurs mesurés.

| Secteur | Bâtiments de fond | Médiane avant → après |
| --- | ---: | ---: |
| Poste centrale | 357 | 193,49 → 91,51 ms |
| Nord-ouest 03 | 6 | 12,81 → 6,74 ms |
| Nord-ouest 04 | 15 | 16,37 → 9,25 ms |
| Nord-ouest 05 | 18 | 11,28 → 7,68 ms |

Mesures locales sur 10 passages après 4 chauffes, avec création de l'index.
Ces gains ne constituent pas une mesure de FPS ni du temps de chargement global.

## 23 décembre 2026 — stockage des déploiements
Le build de production contenait 139,74 MiB de fichiers (hors taille des répertoires), dont 70,29 MiB pour les trois données géographiques des 109 secteurs additionnels. Le nouveau build compresse exactement ces 327 fichiers en gzip (niveau 9), les restaure et compare les octets avant de retirer la copie JSON de l'output. Le secteur de base et toutes les sources JSON éditables restent inchangés. Le chargeur utilise DecompressionStream en priorité, avec fflate 0.8.2 (MIT) en secours via import dynamique. Vendoring depuis l'archive npm épinglée, SHA512 base64 cPJU47OaAoCbg0pBvzsgpTPhmhqI5eJjh/JIu8tPj5q+T7iLvW/JAYUqmE7KOB4R1ZyEhzBaIQpQpardBF5z8A== ; avis de licence dans dist/vendor/fflate-LICENSE.txt.
Les 327 fichiers : 73 703 061 → 19 064 663 octets, -74,13 %. Total des fichiers de production : 139,74 → 87,72 MiB, environ -37 %, sans dégrader les textures, le relief, les bâtiments et les voies. Chaque secteur et chaque fichier ont été relus via HTTP local avec le chargeur de production, comparés aux JSON source ; secours testé sur plusieurs secteurs. Le téléchargement de données de ces secteurs est désormais un .json.gz, explicitement indiqué. Les anciens onglets qui précèdent ce changement pourraient nécessiter un rechargement ; vérifier le changement de secteur en vrai navigateur avant mise en production. La taille de transfert est différente du stockage : Vercel compresse déjà les JSON HTTP, donc ne pas promettre un gain de temps de chargement dû à cette seule compression.

## 23 décembre — tranche technique
Les 327 payloads des 109 secteurs additionnels sont compressés en gzip en production; JSON source intact, chaque fichier décompressé identique octet à octet, fflate 0.8.2 MIT pour ancien navigateur. Rendu par défaut : floor de 1 pixel CSS, désactivable via net=0; pas de hausse du cap high. Culling de chunks équivalent à l'ancien seuil, saute les vues immobiles et les cellules hors de portée. Les commerces simulés ne réapparaissent plus sur les mêmes pelouses de la Poste dans les secteurs adjacents. La marche attend un obstacle transitoire au lieu de changer de route et les voitures ne changent pas d'orientation sans déplacement. Caméra du départ tournée vers l'îlot paysager. Références de janvier 2026 et 2017 ajoutées au catalogue, angles visibles seulement. À vérifier sur de vrais appareils : FPS, temps de déplacement, aspect. Pas de modification de l'histoire ni de musique dans cette tranche.
