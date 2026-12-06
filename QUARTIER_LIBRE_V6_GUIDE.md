# Quartier Libre V6 — Vie quotidienne et progression

## Lancement
Arrêter le serveur précédent, ouvrir le dossier contenant `serve.cjs`, lancer `node serve.cjs`, ouvrir http://localhost:8081 et recharger avec Ctrl+F5. Le patch est relatif à la racine du projet V5 et préserve les secteurs importés localement. Les sauvegardes V5 restent compatibles ; copier ou exporter les sauvegardes avant toute manipulation importante.

## Intérieurs
Choisir Lycéen ou Étudiant. Le journal de vie (menu Pause) indique la maison et l'établissement scolaire lorsque disponibles dans le secteur. Se rapprocher du repère, E pour entrer. Dans les intérieurs 3D fictifs, ZQSD et souris/flèches pour marcher et regarder, E près des repères verts. Revenir près de la porte pour sortir. Les intérieurs sont des scènes séparées en première personne, pas des reproductions de logements réels. Recharger la page ramène à la position extérieure sauvegardée. La maison est un espace aménagé ouvert avec lit, table, armoire, coin toilette, salon ; il ne s'agit pas encore d'une maison complète avec plusieurs pièces fermées.

## Éducation
Se laver, mettre la tenue scolaire pour le lycéen, rejoindre l'établissement entre 07h et 15h30, entrer et approcher le repère du cours. Répondre à un exercice de multiplication. Une réponse incorrecte n'empêche pas de terminer le cours, mais n'ajoute pas le bonus d'études. Une séance par journée. Les devoirs restent une activité domestique.

## Taxi
Choisir Chauffeur, parler à un PNJ mobile et proposer une course. Accepter le tarif ou tenter un supplément de 50 FCFA (certains passagers le refusent). Réservation simulée, sans embarquement visuel. Monter dans une voiture disponible avec E, rouler vers le repère, s'arrêter à moins de 12 m et appuyer sur E pour terminer la course. Une course exige au moins 25 m parcourus. Le journal permet de retrouver ou annuler une réservation. Le service automobile est situé près d'une station cartographiée ou d'un point fictif de repli ; descendre du véhicule pour interagir. Carburant et état mécanique sont des compteurs simplifiés propres au profil chauffeur, non par véhicule. Tous les tarifs sont fictifs.

## Progression
Jeune actif et Commerçant : travail ponctuel de deux heures dans un commerce ouvert, une fois par jour. Achats à emporter, puis consommation depuis le journal. Les achats consommés immédiatement de la V5 restent disponibles. Les connaissances rencontrées au moins deux jours peuvent partager une activité sociale. Dans la maison, le repère logement permet d'épargner, retirer l'épargne et acheter un ensemble mobilier visible. Pas encore d'achat immobilier ni de famille simulée complète.

## Validation
92 tests Node.js réussis (83 existants + 9 nouveaux), avec tests d'accessibilité des stations dans trois configurations de scène Three.js, simulation économique, scolaire et sociale. Syntaxe des modules vérifiée. Serveur HTTP testé (200). Chromium refuse la navigation locale avec ERR_BLOCKED_BY_ADMINISTRATOR : aucune validation visuelle ni E2E réelle n'est revendiquée. Le trafic et les quartiers de V5 sont conservés, aucune nouvelle donnée géographique n'est importée dans cette version.
