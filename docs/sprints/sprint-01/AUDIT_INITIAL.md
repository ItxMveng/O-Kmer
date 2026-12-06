# Audit initial — Sprint 01

## Résultats mesurés

- 239 routes, dont 105 routes avec surface `asphalt`, 73 avec surface `ground` et 17 routes `service`.
- 2562 empreintes de bâtiments.
- Détection initiale : 132 croisements proches avec surfaces différentes.
- Aucun segment exactement dupliqué (`a/b` identique) n'a été détecté.

## Causes probables vérifiées

- Superposition d'une route en terre sur une route goudronnée à proximité.
- Géométrie routière basée sur des segments joints de largeur constante.
- `groundY()` appliqué seulement au point central des routes avant cette correction.
- Bâtiments placés à partir du centre, sans contrôle de la pente de l'empreinte.
- Poteaux alignés sur l'accotement mais câbles maintenus à hauteur mondiale fixe.

## Anomalies de cette baseline

- Risque de recouvrement terre/goudron aux intersections.
- Fondations non adaptées à la pente de l'empreinte.
- Bâtiments surélevés sans escalier procédural garanti.
- Interfaces locales non montrées dans un mode de diagnostic.

## Audit approfondi du Sprint 1.1

- Cause routière confirmée : chaque segment courbe était rendu comme un quadrilatère indépendant, avec direction normale recalculée segment par segment.
- Correction appliquée : génération continue de bandes routières suivant une tangente locale issue des points précédent/suivant.
- Cause des poteaux : placement latéral fondé uniquement sur les coordonnées du segment central, sans vérification du polygone routier ni des bâtiments.
- Correction appliquée : index spatial des chaussées, rejet des points dans la chaussée, les intersections et les bâtiments.
- Cause des câbles invisibles : points d'ancrage partiellement non structurés et épaisseur de `0.012 m` ; réseau converti en nœuds/connexions avec câbles de `0.035 m`.
