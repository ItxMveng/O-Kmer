# Quartier Libre V7 — Cohérence visuelle et végétation

Base : archive V6 transmise par l'utilisateur (`quartier-libre-v6-vie-quotidienne(1).zip`). Les données et le contenu de simulation de cette archive sont conservés.

## Démarrage

```powershell
node serve.cjs
```

Ouvrir http://localhost:8081 puis Ctrl+F5. Pour comparer les modèles historiques, ouvrir http://localhost:8081/model-review.html.

Les besoins détaillés sont consultables dans Menu > Journal de vie. Le curseur sonore est initialisé à 55 %. Le contrôle V change de perspective comme précédemment.

## Modèles détaillés restaurés

- Avatar : modèle original `data/person-original.glb` (copie distribuée `dist/assets/person-hero.glb`, 150 000 triangles dans la géométrie source), avec les animations existantes.
- PNJ : `person-animated.glb` optimisé (28 200 triangles source) ; même morphologie de l'homme âgé, variantes de vêtements et de taille adulte, sans remplacement par des primitives. Les six cartes de couleur dérivées préservent les textures du modèle. La segmentation des vêtements est une approximation colorimétrique, pas une segmentation manuelle validée en rendu.
- Berlines : même géométrie détaillée originale `taxi-sedan.glb` avec peinture jaune d'origine, argent, blanc, bleu, rouge. Les variantes modifient la texture de carrosserie, pas les roues ou les volumes. Ce ne sont pas cinq modèles de carrosserie différents.
- Motos stationnées : restauration du modèle détaillé `motorcycle.glb`. C'est toujours le roadster générique fourni, pas un modèle fidèle de benskin.
- Les parasols, chaises et pneus GLB existants restent utilisés dans les commerces. Suppression du toit cubique sur quatre poteaux des étals ordinaires ; mobilier ajusté, parasol et table. Le petit dépôt de quincaillerie est différencié. La nourriture et les accessoires restent des reconstructions procédurales approximatives.

## Végétation et implantation

- Les arbres et arbustes texturés remplacent les sphères vertes dans la voie de production des bosquets supplémentaires. Les anciens générateurs de primitives restent dans le module pour les tests historiques, mais la scène principale passe les modèles détaillés chargés.
- Les données OSM d'espaces verts guident la densité ; les zones d'eau, sport, militaires, jeux, bâtiments, chaussées et trottoirs sont exclues. Les plantations supplémentaires évitent les arbres cartographiés à proximité. Les jardins et parcs alimentent aussi le couvert végétal. Les zones agricoles et herbeuses privilégient le couvert bas.
- La répartition est déterministe et effectuée par mailles géographiques. Le budget des bosquets supplémentaires reste de 520 emplacements maximum par secteur. Les plantations ajoutées ne sont pas un inventaire réel ni une identification botanique vérifiée.
- Le référentiel de surfaces de `world.js` permet d'écarter la chaussée et les trottoirs lors des implantations ; le stationnement vérifie un ensemble de points de l'empreinte du véhicule, pas uniquement son centre. L'implantation des étals est décalée de la chaussée. Ces contrôles ne sont pas une preuve d'absence de toute collision visuelle.
- Les règles s'appliquent aux secteurs importés ; aucune nouvelle donnée géographique n'est téléchargée par cette version.

## Interface et son

L'affichage des besoins est déplacé vers le journal de vie ; l'écran de jeu conserve le parcours, l'heure et l'objectif. Le niveau d'ambiance est relevé. Les moteurs, klaxons et événements moto ont des niveaux/cadences revus ; un fond sonore filtré varie avec la proximité des habitants. Ce sont des effets synthétisés, pas de vrais enregistrements de Yaoundé ni des dialogues vocaux.

## Références documentaires consultées (observation uniquement)

- Commune de Yaoundé IV, marché de Mvog-Mbi : https://yaounde4.cm/ova_por/marche-de-mvog-mbi/
- Cameroon Tribune, commerce de bord de route : https://www.cameroon-tribune.cm/article.html/40591/fr.html/occupation-anarchique-de-la-chaussee-le-mal-persiste
- Cameroon Tribune, braises et parasol dans la restauration de rue : https://www.cameroon-tribune.cm/article.html/37642/fr.html/details_2
- Photographie de la rue du marché de Mvog-Mbi, Yusiip : https://www.yusiip.cm/actualite_presentation.php?actualite=1572&titre=La+r%C3%A9pression+annonc%C3%A9e+au+march%C3%A9+de+Mvog-Mbi+%C3%A0+Yaound%C3%A9
- Axe commercial Mvog-Atangana-Mballa, photographie historique : https://neoindependance.canalblog.com/archives/2016/12/14/34686677.html
- VOA Afrique, exemple de pente résidentielle et végétation : https://www.voaafrique.com/amp/cameroun-le-calvaire-des-habitants-de-quartiers-de-yaound%C3%A9-difficiles-d-acc%C3%A8s/7675842.html

Ces images ont servi de références, elles ne sont pas redistribuées dans le jeu. Les assets d'origine gardent les crédits Mint CC0, Poly Haven CC0 et Bake3D CC BY 4.0 (voir `dist/data/model-credits.json`).

## Validation

`node --test` : 95 réussites / 95 tests, incluant la construction Three.js avec données OSM/SRTM de production, la circulation, la couverture des cinq quartiers nommés, les véritables géométries GLB, les rigs et les animations. Dans les tests GLB Node, le décodage des images est substitué ; les tests ne valident donc pas l'apparence photographique des textures dans WebGL. Le test d'intégration géographique conserve également ses substituts pour les modèles navigateur. Le serveur HTTP a répondu 200. La tentative de rendu Chromium a échoué à l'initialisation graphique EGL/ANGLE : pas de capture de la V7 ni de partie complète validée.

## Limites importantes / décisions

- Aucun nouveau GLB réaliste distinct de femme, enfant, jeune adulte, camionnette, berline différente ou moto utilitaire locale n'est inclus. L'accès réseau de l'environnement ne permet pas de récupérer et vérifier de nouveaux fichiers 3D. Ne pas confondre variantes de texture et nouveaux modèles. Le modèle d'homme âgé est une base provisoire, y compris pour les profils jeunes.
- La circulation autonome des voitures est conservée. Les motos autonomes ont été temporairement désactivées pour ne pas afficher les anciens conducteurs cubiques ou des motos sans conducteur ; les motos stationnées détaillées restent présentes. Le retour des motos autonomes nécessite un conducteur réaliste en pose assise vérifiée.
- Les uniformes scolaires distincts ne sont pas encore des vêtements modélisés sur l'avatar détaillé. La logique de tenue scolaire de la simulation est conservée.
- Les intérieurs et autres activités V6 restent présents ; aucun chantier de gameplay nouveau n'est annoncé comme terminé.
- Le réalisme des intersections, façades et reliefs demeure perfectible. Le chantier de reconstitution de monuments n'est pas réalisé. Aucune validation visuelle n'a été effectuée dans le navigateur ici ; les FPS réels et la qualité des variantes restent à contrôler.

## Fichiers principaux

`dist/real-assets.js`, `dist/residents.js`, `dist/urban-traffic.js`, `dist/local-visuals.js`, `dist/landscape.js`, `dist/world.js`, `dist/street-life.js`, `dist/ambience.js`, `dist/v2.js`, `dist/v2.css`, `dist/index.html`, `dist/v2.html`, `dist/assets/person-hero.glb`, `dist/assets/variants/`, `scripts/prepare-visual-variants.py`, `tests/real-assets.test.mjs`.
