# O-Kmer · lot de performance navigateur

## Chargement

- Le choix du quartier et le bouton **Commencer à jouer** sont disponibles sans attendre les modèles 3D de l’aperçu.
- Les données du quartier, les matériaux, les personnages et le ciel se chargent en parallèle. Le catalogue des quartiers n’est plus téléchargé une deuxième fois au clic.
- Les deux textures de rugosité aussitôt écartées sur l’asphalte et la latérite ne sont plus demandées. Le modèle de 8,8 Mio de l’habitant original n’est demandé que si ce personnage est sélectionné ; les autres avatars gardent leur propre modèle.
- L’aperçu de l’accueil arrête son animation et libère son contexte WebGL quand le jeu démarre. Les fonctions de sélection, la sauvegarde, le rendu du quartier et le trafic restent disponibles.

## Fluidité

En réglage moyen (y compris le mode automatique sur bureau lorsqu’il choisit moyen), la carte des ombres du soleil est recalculée une image sur deux. Un gros mouvement, une nouvelle vue ou un changement d’éclairage déclenchent un rafraîchissement immédiat. La qualité élevée conserve la cadence d’origine ; la qualité faible ne calcule pas ces ombres.

## Contrôle de régression

Tester l’accueil à cache vide, entrer dans la Poste Centrale et un autre secteur, marcher, puis revenir à une caméra photo. Mesurer séparément le délai avant le bouton Jouer et le délai jusqu’à l’état jouable. Pour une mesure de fluidité comparable, garder le même secteur, cadrage, réglage graphique et appareil ; ne pas assimiler le débit d’images d’un navigateur en rendu logiciel à celui d’un PC joueur.
