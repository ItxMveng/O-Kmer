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

## Construction du secteur

Le profil de génération a montré de nombreuses recherches répétées du segment de route le plus proche, notamment pour éviter que les façades ne débordent sur la chaussée. L’index garde les vecteurs des segments et réutilise ses marques de visite ; quand la meilleure réponse est déjà plus près que le bord de la zone examinée, il ne parcourt pas les cases suivantes. L’assemblage des routes écarte aussi les triangles dont les emprises ne se touchent pas avant de calculer leurs intersections. La distance, l’ordre aux égalités, la géométrie des rues et les règles de collision restent inchangés.

## Animation de la marche et des virages

Conserver l’amorti, les appuis et le balancement réciproque ajouté dans `3598d00`. Les axes de rotation propres à l’avatar se calculent une fois par pose ; les rotations consécutives du même os ou de deux os frères réutilisent l’orientation du parent. Les modèles déjà animés par cette méthode ne créent pas un deuxième lecteur de clips inutilisé. Le joueur immobile ne lance pas de requête de collision ou de matière pour un pas inexistant. Tester départ, arrêt, virage, marche/course et dialogue sur les cinq morphologies, sans confondre temps de calcul d’une pose et fréquence d’affichage de la scène.

## Qualité automatique et première image

Le mode automatique commence avec une résolution et une distance d’affichage modérées, sans ombres dynamiques coûteuses. Il observe les images lentes, y compris au-delà de 500 ms, adapte la résolution et la distance d’affichage, puis rétablit progressivement les réglages si la machine a de la marge. Une fenêtre masquée, un menu ou une vue photo n’influence pas la mesure ; les vues photo et les réglages manuels gardent leur qualité. La géométrie, les collisions, les axes et les budgets de population ne changent pas.

Les accessoires de rue sont téléchargés pendant l’assemblage du quartier plutôt que dans deux vagues séparées en fin de chargement. Ils restent prêts à l’entrée dans le jeu pour éviter un gel lorsque leurs textures arrivent pendant la marche.

## Tampons des façades et des moulures

Les murs, panneaux et petites moulures remplissent directement des tampons par matériau et par zone. La construction ne crée plus une géométrie indexée Three.js pour chaque rectangle, suivie d’une copie non indexée. Les positions, normales, coordonnées de texture et l’ordre des triangles sont comparés à la construction Three.js précédente. Les emprises, les collisions, les matériaux et la distance d’affichage ne sont pas modifiés.
