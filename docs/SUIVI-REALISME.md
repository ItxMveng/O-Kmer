# Quartier Libre · carnet de production

Commencer chaque reprise par ce fichier et la dernière version de main. Départ par défaut à la Poste centrale. Préserver les parties existantes, les choix et la circulation libre. Travailler une rue dans les deux sens, y compris les arrière-plans. Les vues de contrôle restent hors des menus du joueur.

## Règle de validation

Chaque sprint se termine par une vérification du risque indiqué, des tests ciblés, la suite complète, une publication GitHub et une vérification du site. Distinguer les contrôles automatiques, les essais réellement effectués et les vérifications restant à faire. Toute anomalie visible doit être consignée. Une fonction livrée reste à éprouver sur les appareils non disponibles.

| Sprint | Travail | Point de vigilance | Vérification | Test de sortie |
|---|---|---|---|---|
| 1 · conduite | Braquage, marche arrière, moto, commandes tactiles | Collision avec son propre véhicule, chevauchement en sortie | Suivre les roues, la caméra et le passager, changer de secteur | Virage gauche et droit en marche avant et arrière, arrêt, descente, clavier, tactile et manette |
| 2 · fluidité | Temps par image, rendu adaptatif, piétons et chargement anticipé | À-coups pendant le chargement, appareils modestes | Comparer le même trajet Poste – Kennedy, cache froid puis chaud | Relever médiane et 95e centile des temps d’image sur ordinateur, téléphone et tablette, viser 30 images/s |
| 3 · accueil | Musique locale originale et choix du personnage | Démarrage sonore soumis au navigateur, double lecture | Premier geste, sourdine, changement d’onglet et départ | Deux pistes, bascule puis arrêt en entrant en ville |
| 4 · téléphone | Notification, prise en main, groupe, réponse, vocal, appel | Aucun faux envoi extérieur, respecter le volume | Revoir la scène de Junior et tante Flo en nouvelle partie et en reprise | Ranger, rouvrir, répondre, décrocher, vérifier la sauvegarde et les gestes |
| 5 · diversité | Voitures, taxis, deux-roues, morphologies, vêtements, visages | Répétitions voisines et coût des modèles | Comparer les véhicules successifs et les passants par quartier | Compter les variantes visibles, préserver les textures de peau et les animations. Utiliser des personnages originaux en attendant les références fournies pour les personnalités |
| 6 · voirie | Poteaux, maisons, clôtures, jonctions de largeurs différentes | Ne pas déplacer arbitrairement un bâtiment relevé ni bloquer une rue | Vérifier le gabarit et les accès de part et d’autre | Échantillonner les raccords et rouler dans les deux sens |
| 7 · quartiers | Routes secondaires, arbres, façades et commerces | Distinguer photo datée, relevé et décor estimé | Comparer les vues satellite et de rue, conserver les sources | Captures gauche et droite, vérifier portes, vitrines, continuité et transitions |
| 8 · intérieurs | Mobilier détaillé, matériaux, éclairage, seuils et interactions | Éviter les meubles traversés et les sorties bloquées | Comparer salon, boutique et maison de tante Flo | Entrer, interagir, ressortir, reprendre la mission |
| 9 · intégration | Histoire complète et jeu libre | Sauvegarde, mémoire, autonomie sur mobile | Parcours long sur les huit axes, changements de quartier, dialogues et audio | Tester une partie neuve et une ancienne sauvegarde, publier les mesures et les écarts |

## Journal

Point de départ c0cf22c. Les trois traversées Mvog-Ada – Warda, Mvog-Ada – Nkolndongo et Olézoa – Melen existent. Voir [références et angles de vue](AXES-DEPUIS-LA-POSTE.md). Les 567 tests initiaux ne mesurent ni la fluidité réelle ni la fidélité photographique.

### Livraison 1 · conduite et charge de rendu

- 572 tests réussis, dont cinq nouveaux contrôles de trajectoire et de commandes. Les flèches pilotent maintenant la direction, le stick tactile peut tourner en maintenant Accélérer et la moto utilise son propre gabarit. Le pilote de moto porte un casque et utilise une silhouette compatible avec la pose assise. Sa tenue ne reprend pas encore tous les avatars.
- La définition automatique est plafonnée en mode dégradé et les mises à jour extérieures coûteuses sont suspendues en intérieur. Les sélections de modèles et de tenues sont moins répétitives. Les modèles proviennent du catalogue existant.
- Restent à tester sur appareils physiques la tenue de route en circulation, la reprise entre secteurs et les temps par image. Ne pas conclure sur la fluidité depuis les seuls tests de trajectoire.

### Livraison 2 · accueil et téléphone

- Deux instrumentaux originaux de 32 secondes, inspirés du makossa et du bikutsi. Si le navigateur refuse la lecture automatique, toucher le bouton musical ou ouvrir la personnalisation. Le départ coupe la musique.
- Prise en main simulée en vue subjective, messages locaux et réponse conservée, sonnerie à l’arrivée et répétitions limitées lors de l’appel de tante Flo. La main illustrée est provisoire. L’animation du squelette du personnage et la synchronisation des doigts restent à faire.
- 574 tests réussis, dont la reprise après blocage audio et le rendu sans doublons de la réponse. Le rendu sur téléphone réel et le volume sur haut-parleur restent à vérifier.

### Livraison 3 · quatre secondaires et maison

- Essai sur le site public après la livraison 2. Bascule vers le bikutsi, personnalisation, entrée à la Poste, notification de Junior, réponse dans Les combis, ouverture du vocal et décrochage de tante Flo vérifiés dans le navigateur. Temps d’attente sensible au premier chargement. Le contrôle visuel ne mesure pas le niveau sonore. La sauvegarde utilisée affichait 23 h 59. Vérifier la concordance entre l’heure de la partie et la lumière extérieure.
- Raccords progressifs aux changements de largeur sur les alignements pavés simples. Contrôle du socle des lampadaires. Les jonctions complexes et les clôtures nécessitent encore un passage terrain.
- Quatre tracés secondaires, auvents bicolores sur vitrines en retrait, sélection des marchés et des parcelles plantées. Voir le relevé des rues. Contrôle du centre tous les trois mètres et comptage séparé des éléments de chaque côté à moins de 38 m. Ce contrôle ne garantit pas la fidélité de chaque devanture.
- Maison du mode de vie, avec et sans aménagement. Assises, coussins, textiles, bassine et fruits en volume. Accès aux interactions et à la sortie vérifié. Les intérieurs spécifiques aux missions restent à reprendre.
- Le décor derrière la conversation est limité à dix rendus par seconde. La lecture des commandes et l’animation du téléphone restent indépendantes de cette limite. Prochaine priorité, mesures en déplacement sur appareils physiques et comparaison visuelle de chaque façade.
- 579 tests automatiques réussis, dont quatre contrôles des voies locales et un contrôle des raccords.

### Relecture visuelle des quatre rues

Les quatre points de vue ont été ouverts dans le jeu en ligne. Rue du Mfoundi, un poteau cachait le panneau. Le support dépassait sur le texte dans les autres vues. Le placement électrique exclut maintenant le champ de lecture en approche et le tube s’arrête au bord inférieur. Test sur quatre orientations. Restent visibles des arbres clairsemés, des motifs de sol répétitifs et des façades simplifiées, particulièrement rue 3.386. La fidélité de chaque commerce doit encore être confirmée sur place ou par photos géolocalisées.
Suite complète après correction des panneaux, 580 tests réussis.

### Sprint 2A · chargement et rendu en ligne

- Le menu anticipe les trois fichiers du secteur de départ, sauf économie de données ou réseau déclaré 2G ou 3G. Un échec est retenté à l’entrée. Les objets de carte modifiés ne sont pas remis en cache.
- Les végétaux statiques réutilisent leur découpage lorsque la caméra ne bouge pas. Contrôle du retour des groupes masqués, de la rotation et de la restauration en mode photo. Les modèles lointains sont simplifiés dès le niveau fluide. La définition maximale est recalculée après rotation de l’écran.
- Diagnostic local sur cinq secondes de jeu actif avec [compteur](https://o-kmer.vercel.app/?perf=1) et [profil léger](https://o-kmer.vercel.app/?perf=1&mobile=leger). Le paramètre perf=temoin désactive les nouveaux plafonds, la simplification anticipée et le préchargement. Le cache de végétation reste commun. L’entrée correspond au délai entre le clic et la soumission de la première image. Les pauses et dialogues sont exclus. Aucune mesure transmise.
- 584 tests réussis. Vérifier séparément le coût des téléchargements au menu, le temps de rendu réel et la qualité sur écran étroit.

### Sprint 2B · rues hors champ et animation

- Première lecture en ligne après 2A à la Poste, sans déplacement, dans le navigateur de bureau. Format ordinateur, entrée en 17 s, 7,7 i/s et P95 de 134 ms. Format 390 × 844 avec profil léger, entrée en 16,5 s, 9,7 i/s et P95 de 134 ms. Une fenêtre suivante atteint 26,8 i/s avec un P95 de 117 ms. Essais courts et non reproductibles à l’identique, appareil mobile physique non testé.
- Réduction des cellules de rendu de 160 à 112 m en jeu normal, portée en mode automatique minimal de 190 m ou 165 m en profil léger. Masquage des cellules entièrement hors vue, sans toucher à la carte ni aux bâtiments. Arrêt de la propagation des transformations des squelettes masqués. Ralentissement du décor sous les menus.
- 586 tests réussis. Vérifications de la réapparition des rues, de la restauration de la pose des personnages et du passage en mode photo. Surveiller les apparitions à l’horizon et les temps de compilation initiaux.

### Vérification en ligne du sprint 2B

| Format dans le navigateur de bureau | Entrée | Premier relevé | Dernier relevé sur 5 s après commande de marche | P95 sur cette fenêtre |
|---|---|---|---|---|
| 1280 × 720 | 16,3 s | 3,5 i/s | 36,7 i/s | 33 ms |
| 390 × 844 léger | 14,7 s | 10,6 i/s | 42,9 i/s | 33 ms |

Sur les dernières fenêtres, aucune image au-dessus de 100 ms. Le premier relevé ordinateur inclut un P95 de 3033 ms. Les résultats stabilisés n’excluent pas les blocages à l’entrée. Le navigateur a repris une sauvegarde à la Poste. Essais de marche courts, sans validation thermique, réseau cellulaire, appareil tactile ou trajet complet vers Kennedy. Le cache du navigateur n’a pas été vidé entre essais. Ne pas attribuer les écarts à une optimisation isolée.

### Sprint 5A · population et véhicules

- Empêcher la marche à travers un passant visible, en laissant une sortie si une sauvegarde est déjà en chevauchement. Rotation des tenues dans un voisinage de 32 m de chaque côté. Textures recolorées des passants limitées à 512 px, tenue du joueur préservée.
- Six peintures de carrosserie sur le break Corolla, limitées au matériau de tôle. Les deux Corolla du catalogue complet disposent de versions simplifiées au-delà de 25 et 28 m. Le fichier supplémentaire est chargé seulement avec les extensions automobiles, absentes en profil léger. Pas de nouveau modèle humain ou automobile dans ce lot.
- 589 tests réussis, avec contrôle du dégagement, de la variété des tenues, des matériaux protégés, de la réduction des triangles et du retour aux modèles d’origine. Surveiller les passages étroits et les changements de détail durant les virages.

### Sprint 4B · téléphone en troisième personne

- Pour les cinq personnages articulés, le téléphone accompagne la main droite en lecture et pendant l’appel. Le coude s’adapte aux longueurs de bras du personnage. Caméra rapprochée si la vue est libre. Les contrôles et les messages restent disponibles à droite dès 840 px de largeur. La vue subjective, les écrans étroits et l’avatar original conservent le panneau centré.
- 590 tests réussis. Mesure sur les cinq squelettes de la hauteur de la main, du rapprochement vers la tête, de la longueur d’avant-bras et du retour à la pose de repos. À surveiller, les doigts, l’orientation du poignet et les obstacles à la caméra en situation réelle. Les échanges restent simulés localement.
