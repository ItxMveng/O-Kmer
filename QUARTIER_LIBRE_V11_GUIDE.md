# Quartier Libre V11 — Vie autonome et direction artistique

Base : V10, modèles et sauvegardes conservés. Les règles s'appliquent à la génération commune de chaque secteur installé. La carte embarquée demeure Mvog-Mbi et environs : les autres secteurs doivent être importés comme auparavant. Les données réelles ne sont pas inventées.

## Implémentation
- `social-agents.js` : profils comportementaux déterministes, horaires individuels, allures et rencontres entre agents, orientation mutuelle et mémoire de rencontres en session. Les échanges ne sont pas encore des dialogues génératifs audibles.
- `residents.js` : maximum 100 marcheurs (70 auparavant), 40 habitants actifs en qualité normale (26 auparavant), visibilité 155 m. Les vendeurs restent liés aux horaires et à leur commerce. Le moteur réutilise le graphe piéton, les chemins accessibles et les collisions.
- `urban-traffic.js`, `taxi-agents.js` : 56 véhicules maximum, circulation dirigée et deux sens lorsque autorisés, taxis sélectionnés parmi les modèles jaunes. Première prise en charge autonome : attente, approche, arrêt, réservation, passager masqué pendant le trajet et remise à un nœud piéton accessible. Pas d'animation de portes, d'installation assise ou de geste d'appel. Une course peut rester en attente de dépose si aucun nœud sûr n'est trouvé.
- `world.js`, `v2.js` : matériaux d'enduit vieilli existants, palettes selon usage, teintes de toits, moins de balcons uniformes et saillies, exclusions des saillies en bord de chaussée. Les conflits OSM d'origine ne sont pas tous résolus ; aucun bâtiment réel déplacé arbitrairement.
- `street-life.js` : suppression des grandes pancartes fictives d'étals ; panneaux réduits et rapprochés des façades pour les commerces nommés sur la carte. Les accessoires détaillés sont conservés.
- `index.html`, `v2.html`, `v2.css`, `v2.js` : écran d'accueil responsive à cartes de parcours, choix de tenue, caméra et secteur conservés ; réduction des libellés flottants hors mission.
- `ambience.js`, `v2.js` : pas synthétiques variables selon le revêtement effectivement rencontré. Sons locaux enregistrés et musiques non fournis ; aucune imitation vocale de personnalité réelle.

## Références de conception
- Wikimedia Commons : https://commons.wikimedia.org/wiki/Category:Streets_in_Yaound%C3%A9
- Commune de Yaoundé IV : https://yaounde4.cm/ova_por/marche-de-mvog-mbi/
- Rue du marché de Mvog-Atangana-Mballa : https://commons.wikimedia.org/wiki/File:Yaound%C3%A9-Mvog_Atangana_Mballa.jpg
Ces références orientent la diversité et la lisibilité des commerces. Elles ne constituent pas une reproduction photographique de chaque façade. Aucun fichier photo tiers n'est incorporé.

## Validation
`node --test` : 107 tests (102 hérités + 5 nouveaux tests de profils, interactions et taxi). Le test d'intégration OSM utilise des GLB simulés, pas le rendu des modèles réels. 56 véhicules générés, 56 avancent de plus de 1 m pendant 10 secondes simulées ; 1 492 segments dirigés. HTTP 200 vérifié. Chromium installé, mais EGL/ANGLE échoue à initialiser WebGL : pas de capture de la V11 ni validation visuelle/audio.

## Lancer
`node serve.cjs` puis http://localhost:8081. Si nécessaire, `node tools/install-meshopt.mjs` sur un ordinateur connecté pour les ressources compressées. Ne pas supprimer les données de secteurs importés ; utiliser le patch si tu as importé des quartiers supplémentaires.

## Restant
- Vérification visuelle de la V11, des animations, du trajet de taxi et de la fluidité réelle.
- Personnages de personnalités publiques : références fiables, modèle ressemblant et rigging, aucune simple substitution par un modèle générique sous leur nom.
- Animation des modèles féminins et Rocketbox ; motos avec conducteurs assis ; animaux animés ; vrais enregistrements (voix de rue, coqs, chiens, moteurs, pas et musique autorisée), qualité sonore spatialisée ; façades géolocalisées et monuments sur références vérifiées. La V10 garde son chargement conditionnel Meshopt, non téléchargeable ici. Les licences en attente demeurent réservées à la prévisualisation locale.
