# Rapport d'implémentation — Sprint 01

## Modifications réalisées

- Priorité asphaltée avant terre dans la construction du monde.
- Subdivision des routes et suppression des tronçons terre recouvrant une route goudronnée proche.
- Strips piétons bétonnés lorsqu'un attribut `sidewalk` est disponible.
- Échantillonnage de l'empreinte des bâtiments et fondations adaptées à la pente.
- Fondations en béton pour les bâtiments situés sur une pente significative.
- Préparation procédurale d'escaliers pour les accès surélevés proches d'une route.
- Câbles électriques suivant désormais les altitudes locales des poteaux.
- Organisation Roadmap mise à jour avec cinq sprints graphiques.

## Correction approfondie après validation

- Les routes sont maintenant construites comme des bandes continues à partir de tangentes et normales locales plutôt que comme des rectangles indépendants.
- Les tronçons terre ne sont plus supprimés par une simple distance au milieu d'une route goudronnée.
- Un index spatial distingue les points sur la chaussée, les accotements et les surfaces parallèles.
- Les poteaux vérifient leur empreinte contre la chaussée, les intersections, les bâtiments et les exclusions.
- Les câbles sont représentés par des nœuds liés, des ancrages réels et des segments courbés visibles.
- Le diagnostic expose les compteurs Three.js ainsi que le nombre de poteaux et câbles.

## Captures

- `captures/sprint01-apres-ecranAccueil.png`
- `captures/sprint01-apres-vueJeu.png`
