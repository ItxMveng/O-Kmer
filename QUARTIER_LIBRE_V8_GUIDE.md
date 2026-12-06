# Quartier Libre V8 — intégration de ressources réalistes (intermédiaire)

Cette version conserve la V7. Aucun nouveau modèle de femme, enfant, automobile ou moto, ni enregistrement camerounais, n'a été téléchargé : DNS externe indisponible dans le conteneur. Aucun monument n'a été reproduit à l'identique. Le catalogue est vide au départ. Les ressources existantes restent la solution de repli, pas une prétendue finition artistique.

## Nouveautés utilisables

- Les rencontres et négociations de taxi peuvent être lues à haute voix par le navigateur (voix fr-CM si installée, sinon voix francophone installée). Ce n'est pas un enregistrement camerounais. Le volume et la fermeture du dialogue interrompent la lecture.
- Catalogue d'assets locaux, attribution obligatoire, sélection par rôle et chargement GLB. Les personnages doivent posséder un squelette et les clips `Idle` et `Walk` ; les enfants ne sont pas sélectionnés pour les vendeurs. Les modèles originaux restent en repli.
- Les voitures et motos stationnées peuvent utiliser de nouvelles géométries importées, à côté des originales. Les voitures autonomes peuvent les utiliser également. Les motos autonomes restent désactivées en l'absence de conducteur assis validé.
- Les bâtiments avec un modèle dédié sont associés à leur identifiant OSM et secteur, et remplacent la géométrie générique plutôt que de s'y superposer. Le modèle est ajusté uniformément à la boîte de l'empreinte et posé sur la fondation existante ; les empreintes irrégulières et accès doivent encore être vérifiés manuellement.
- Boucle d'ambiance enregistrée facultative et répliques audio associées à un texte exact. Les attributions sont affichées dans le panneau Sources.

## Démarrer

`node serve.cjs` puis http://localhost:8081. `node --test` pour les tests.

## Importer un asset téléchargé légalement sur ton PC

Créer un fichier JSON à côté du GLB autonome (textures incluses). Exemple de configuration à compléter avec les véritables informations de l'auteur :

```json
{"id":"femme-01","role":"woman","localFile":"femme.glb","author":"Auteur réel","source":"URL réelle","license":"CC-BY-4.0","height":1.65,"yaw":0}
```

`node tools/import-asset.mjs chemin/asset.json`

Rôles : `woman`, `child`, `man`, `car`, `utility-bike`, `landmark`, `ambience`, `voice`. Pour une voiture ou moto, `length` (mètres) est facultatif. Pour un bâtiment, renseigner `sector`, `osmId` et `yaw` (radians) selon les données du secteur, sans inventer d'identifiant. Pour une voix, fournir `text` correspondant exactement à la réplique. Les fichiers audio acceptés sont WAV, OGG et MP3. Les modèles doivent être exportés avec textures intégrées et vérifier leur échelle, leur axe et leurs animations. Les licences déclarées doivent être contrôlées auprès de la source ; l'importateur ne peut pas authentifier les droits.

## Sources candidates (non téléchargées, compatibilité à vérifier)

- Personnages distincts homme/femme/enfant : MakeHuman/MPFB, assets de base CC0 : https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.ASSETS.md ; créer des personnages habillés et exporter avec rig et animations. Ne pas redimensionner un visage d'homme âgé pour simuler un enfant.
- Femme animée, candidate à examiner : https://sketchfab.com/3d-models/anna-ipati-animated-9ef7dbea47854f49b496e8c0a8332157
- Corolla KE80 : https://sketchfab.com/3d-models/toyota-corolla-ke80-2b30faa611e64177a94a69098d27d1fb
- Corolla 2004 : https://sketchfab.com/3d-models/2004-toyota-corolla-03e44e4ecbf944a58e4c0aaa68a3b57e
- Moto classique 125cc, référence technique candidate, pas une réplique vérifiée de benskin : https://sketchfab.com/3d-models/classic-motorcycle-f246ff1a68d3459892f9420b744a58b6
- Ambiance routière ouest-africaine, pas une prise de son vérifiée à Yaoundé : https://freesound.org/people/babybus/sounds/823522/ ; privilégier des prises de son originales autorisées de Mvog-Mbi, marché, moteurs, conversations, pluie et braises.
- Architecture de Yaoundé : https://commons.wikimedia.org/wiki/Category:Architecture_of_Yaound%C3%A9 ; bâtiment SNI : https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg ; monuments : https://commons.wikimedia.org/wiki/Category:Monuments_and_memorials_in_Yaound%C3%A9 . Documentation de modélisation, pas des textures autorisées par défaut. Les monuments hors carte doivent attendre l'importation des secteurs OSM correspondants.

## Validation

97 tests Node réussis lors du contrôle intermédiaire. Les nouveaux tests vérifient le filtrage des entrées du catalogue et le placement métrique d'un modèle de bâtiment. Aucune preuve de rendu WebGL ou d'authenticité photographique n'est fournie. Les cinq chantiers artistiques restent partiels jusqu'à l'acquisition, l'intégration et la validation des véritables ressources.
