# O-Kmer V12 — studio et simulation urbaine

## Lancer localement
Dans la racine du dossier, lancer `node tools/install-meshopt.mjs` (internet nécessaire) puis `node serve.cjs` et ouvrir http://localhost:8081. Le jeu peut fonctionner sans le décodeur, mais les animaux compressés ne seront pas chargés. Le studio présente le modèle original animé, pas une ressemblance de célébrité. La rotation se fait par glisser, le zoom par molette ou boutons, et le bouton Marche alterne repos et marche. Les six variantes vestimentaires existantes sont conservées dans la partie. La petite carte correspond au secteur effectivement chargé.

## État
- Studio WebGL intégré à l'accueil; mêmes textures et modèle dans la partie. Les personnalités Nyangono du Sud et Grand Barack sont indiquées comme modèles à créer, non sélectionnables.
- Motos sur le graphe routier avec conducteur articulé et posture procédurale expérimentale; pas de capture de mouvement, d'IK ni d'embarquement moto. Vérifier visuellement selle, mains, orientation et pieds pour chaque modèle.
- Animaux: choix de destination locale, évitement de la route et des obstacles, marche/picorage/battement d'ailes et queue par rotations procédurales de certains os. Pas de clips professionnels. Décodeur Meshopt nécessaire.
- Bâtiments: garde-fou de saillie sur neuf points, sans déplacement arbitraire des emprises OSM. Les recouvrements des emprises elles-mêmes nécessitent un relevé/correctif dédié. `dist/data/landmarks-survey.json` contient des références photographiques et des coordonnées de deux monuments. Aucun monument n'est annoncé comme reconstruit.
- Audio: moteur lié aux véhicules mobiles, possibilité d'associer des fichiers sonores aux pas et aux espèces. Pas d'enregistrements authentiques ajoutés; les effets et la voix de synthèse antérieurs restent des solutions provisoires.
- Tous les secteurs installés bénéficient du code commun. Le catalogue embarqué ne contient toujours que le secteur initial; importer d'autres secteurs via les outils existants. 

## Enregistrements à ajouter
Dans `dist/assets/expansion/`, placer un fichier WAV/OGG/MP3 autorisé et ajouter son entrée dans `dist/data/expansion-assets.json`. Champs: id, role (`ambience` ou `voice`), file, license, author, source. Pour un effet ponctuel, ajouter `event` parmi `dog`, `rooster`, `hen`, `bird`, `footstep-dirt`, `footstep-asphalt`. Pour une voix, ajouter `text` correspondant exactement à la réplique. Pour une boucle d'ambiance, ne pas préciser `event`. Le volume des effets ponctuels dépend de la distance; pas encore de HRTF binaurale.

## GitHub et Vercel
Le dépôt O-Kmer n'a pas été modifié. Vérifier les licences de toutes les ressources et garder le dépôt privé jusqu'à autorisation. `.gitignore` exclut les modèles explicitement en attente, les archives sources Blender et le build public. Cela ne supprime pas les fichiers déjà suivis dans un ancien dépôt. Le projet complet local conserve ces modèles. `node tools/prepare-deploy.mjs` produit `public-build/`, exclut les 14 entrées privées/en attente et leurs fichiers. Le fichier `vercel.json` fixe le build et son dossier de sortie. Installer Meshopt localement avant le push si les animaux doivent fonctionner en production, et conserver son attribution. La configuration ne représente pas un déploiement effectué. Les tests de ressources locales peuvent échouer dans un clone sans les assets privés: le build public n'exécute pas cette suite.

## Validation
`node --test tests/*.test.mjs` : 110 tests passés. Les tests de déplacement des animaux utilisent des géométries simulées; la circulation intégrée est testée avec données OSM et maillages de substitution. Contrôle du build public effectué: 11 entrées restantes, 14 exclues. Aucune validation visuelle WebGL de cette version n'a été effectuée. Le téléchargement Meshopt est bloqué dans l'environnement de travail. Ne pas considérer les animations et la reconstruction artistique comme finalisées.
