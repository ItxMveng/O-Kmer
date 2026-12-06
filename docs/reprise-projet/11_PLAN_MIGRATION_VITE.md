# 11 — Plan de migration vers Vite

## Objectif

Préparer Vite sans modifier immédiatement la structure V2 ni casser `serve.cjs`.

## Phases

1. Introduire Vite comme outil de développement, avec `dist/` conservé comme sortie en parallèle.
2. Déclarer `src/` comme source des modules JavaScript et `dist/` comme sortie générée.
3. Migrer les modules sans doublons : `input`, `localities`, `world-math`, puis les modules monde.
4. Ajouter des scripts de test et de build.
5. Basculer l'entrée HTML principale après validation navigateur.
6. Nettoyer les doublons V1 seulement après comparaison et sauvegarde.

## Dépendances initiales

- Vite en dépendance de développement.
- Aucun React.
- Aucun TypeScript.

## Risques

- Chemins absolus ou relatifs cassés dans les assets.
- Import map existante incompatible avec un chemin de build différent.
- Chargement GLB, GLTF et HDR à préserver.
- Régression du chargement entre `index.html`, `v2.html` et `model-review.html`.

## Critères d'arrêt

Ne pas migrer si les tests échouent, si des assets clés ne répondent pas ou si les liens du visualiseur de modèles sont cassés.
