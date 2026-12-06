# 10 — Rapport du Jalon 0

## Résumé

Le Jalon 0 confirme et stabilise principalement les correctifs déjà présents dans l'arbre V2 : navigation hiérarchique, saisies réinitialisées, collisions spatiales, largeurs de voirie, balcons extérieurs uniques et teinte latérite ciblée.

## Problèmes confirmés

- Chevauchement possible des panneaux d'accueil sur petits écrans.
- Double chargement possible de certains assets.
- État Git mixte : modifications suivies anciennes et nombreux fichiers V2 non suivis.
- Archives et assets ont besoin d'un inventaire, pas d'une suppression immédiate.

## Corrections réalisées lors de cette passe

- Ajout des types MIME supplémentaires dans `serve.cjs`.
- Passages du mode d'ambiance résolu à `Ambience.update()`.
- Ajustement du bloc accueil pour résolutions basses (`774 × 695`, viewport mobile).

## Tests

- `node --test tests/*.test.mjs`
- Résultat : 19 tests réussis, 0 échec.
- Vérification HTTP : HTML, JavaScript, JSON, GLB, assets clés.

## Problèmes restant à résoudre

- Validation physique tactile/manette et captures multi-résolutions.
- Mesure FPS fiable sur matériel PC réel.
- Décision finale sur les actifs potentiellement inutilisés.
- Migration effective vers Vite après validation du plan.
