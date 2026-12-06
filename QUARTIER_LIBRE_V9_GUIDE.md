# Quartier Libre V9 — intégration des fichiers fournis

Base : V8. Tous les neuf modèles reçus sont conservés dans `dist/assets/expansion/` ; catalogue dans `dist/data/expansion-assets.json`. Lancer `node serve.cjs` puis ouvrir http://localhost:8081/ ; galerie : http://localhost:8081/model-review.html.

- Corolla KE80 et Corolla 2008 : variantes dans la circulation et au stationnement. Attribution CC BY 4.0 issue des métadonnées GLB.
- Hiace : modèle stationné en aperçu local uniquement ; pas de conduite, attribution à confirmer.
- Trois femmes adultes (jeune femme, femme âgée, femme avec hijab) : vendeuses stationnaires en aperçu local. Les fichiers ne contiennent ni squelette ni clips. Aucun mouvement de marche simulé artificiellement. Les personnages ambulants existants sont conservés.
- Policière et tête de femme : galerie uniquement. La tête est incomplète ; la policière nécessite un rôle spécifique et une animation adaptée.
- Corolla Wagon : conversion glTF + BIN en GLB autonome, attribution CC BY 4.0 jointe. Galerie uniquement : 1 475 521 triangles, optimisation nécessaire avant duplication dans le monde.
- Palette de façades élargie, appliquée par le générateur commun de tous les secteurs. Ce n'est pas une reproduction photographique de chaque quartier.

Les ressources de licence non renseignée sont chargées dans le jeu uniquement sur localhost/127.0.0.1/::1 et signalées comme provisoires. Ne pas publier ni redistribuer cette archive avant vérification des droits ; ce garde-fou logiciel ne constitue pas un contrôle d'accès au fichier.

Validation : 99 tests Node réussis. Vérification des maillages et contacts sur les GLB de deux Corolla et trois femmes, avec décodage image simulé dans Node. Aucun test visuel WebGL ni validation de l'orientation réelle des voitures dans le navigateur. Les trois femmes ne sont pas encore animables, aucun modèle enfant, moto utilitaire, son local ni bâtiment emblématique supplémentaire n'a été fourni dans cet envoi. Les données géographiques des nouveaux quartiers restent à importer.
