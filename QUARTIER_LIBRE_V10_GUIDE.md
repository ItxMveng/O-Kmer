# Quartier Libre V10 — Bibliothèque de modèles élargie

Base : V9. Les 18 ressources fournies sont conservées (16 GLB + 2 archives Blender).

## Lancer
`node serve.cjs` puis http://localhost:8081. Galerie : http://localhost:8081/model-review.html.

## Modèles supplémentaires
- Les cinq véhicules (berline grise, compacte hybride, pickup, fourgon blanc, taxi van jaune) rejoignent le catalogue de stationnement et de circulation. Les modèles sans licence embarquée sont réservés au localhost, comme en V9. Les longueurs sont des valeurs de jeu estimées.
- Les deux motos (scrambler et red commuter) rejoignent le stationnement ; pas de conducteurs animés ni de circulation moto réactivée.
- Le jeune homme réaliste sans rig peut être utilisé comme PNJ stationnaire local. Les trois adultes et l'enfant Rocketbox restent en galerie : rig présent, clips absents. Aucune animation réaliste nouvelle n'est revendiquée.
- Les quatre animaux Rocketbox (chien, moineau, coq, poule) disposent d'un placement statique réparti sur les voies secondaires, hors chaussée et trottoir, avec exclusion des obstacles et des emplacements occupés. Ils ne sont affichés que si leur modèle est chargé. Pas de locomotion ni d'animation de vol.

## Décodeur nécessaire pour Rocketbox
Les huit GLB Rocketbox utilisent EXT_meshopt_compression. Le décodeur n'a pas pu être téléchargé ici (réseau bloqué). Sur un PC connecté, depuis le projet :

```powershell
node tools/install-meshopt.mjs
node serve.cjs
```

Le script installe le décodeur MIT meshoptimizer 0.22 depuis le dépôt officiel, puis la galerie et le catalogue le chargent automatiquement. En son absence les modèles compressés sont ignorés dans le monde, avec un avertissement, sans bloquer le démarrage. L'installation et le décodage réel restent à vérifier. Les fichiers Rocketbox incluent leurs crédits MIT, repris dans ROCKETBOX-LICENSE.txt.

## Végétation
Les deux archives Blender sont préservées sous asset-sources/. Blender est absent de l'environnement : elles ne sont pas converties ni intégrées comme nouveaux modèles. L'arbre et les arbustes existants de V9 restent actifs. Un script d'export GLB est fourni (tools/export-plant.py) à utiliser après extraction des archives avec leurs textures. Les futurs exports devront être optimisés et contrôlés avant instanciation.

## Validation
102 tests passent. Les nouveaux tests vérifient les en-têtes GLB, les dimensions des modèles non compressés, le contact au sol des véhicules et le placement des animaux sur maillages de test. Les modèles compressés n'ont pas été décodés dans cet environnement. Pas de validation visuelle WebGL ni de mesure FPS réelle. Les licences non renseignées doivent être confirmées avant diffusion publique.
