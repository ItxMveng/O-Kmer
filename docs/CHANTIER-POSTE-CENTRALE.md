# O-Kmer · Chantier visuel de la Poste Centrale de Yaoundé

Travail sur `prototype/poste-centrale` uniquement. La branche principale, Vercel et la copie historique du joueur ne font pas partie du chantier. Voir [le guide du pilote](PILOTE-POSTE-CENTRALE.md) pour les commandes, les sources et les passes antérieures.

## Ordre du chantier

| Lot | État | Contrôle restant ou prochain geste |
| --- | --- | --- |
| 1. Camtel et CAA, vus du rond-point | Le bandeau Blue recouvre l'aile basse cartographiée. La CAA a sa rotonde vitrée sous le toit et un socle redessiné. | Vérifier les proportions et les raccords du podium aux abords. La tour Camtel et les parties arrière restent à vérifier. |
| 2. Terre-pleins, chaussée et angles du carrefour | Relief, végétation, feux visuels et trafic sont en place. | Vérifier les bordures, clôtures basses, traversées et continuité piétonne depuis les images réelles et le maillage. |
| 3. Façade et abords de la Poste | Emprise en place, pas de validation visuelle complète. | Comparer la [photo de la Poste](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) avec un angle jeu aligné avant de reprendre l'entrée. |
| 4. Boulevard du 20 Mai, côté Moulin et pharmacie | Moulin comparé à sa vraie photo ; pavage raccordé sur le côté visible. | Rechercher une vue de l'autre côté et de la pharmacie. Le fond indéterminé ne doit pas être présenté comme fidèle. |
| 5. Ambiance et validation d'ensemble | Taxis, étals et passants déjà présents dans le pilote. | Essai en mouvement et contrôle des volumes, des angles, du trafic et de la lisibilité à hauteur de joueur. |
| 6. Extension de rue en rue | À ouvrir après la revue du cœur. | Partir du carrefour et aller jusqu'au premier repère identifiable par rue. Commencer par le boulevard du 20 Mai, puis vérifier les raccords OSM côté avenue Ahmadou Ahidjo, avenue Mgr François Xavier Vogt et rue Many Ewondo avant de traiter leurs sections. |

Ne pas déclarer une zone complète à partir d'une seule vue partielle. Pour chaque lot, conserver photo réelle et source, dater la référence lorsque c'est possible, distinguer les détails visibles des interprétations, contrôler la circulation et les points jouables. Une zone bloquée par les images n'empêche pas de commencer une autre zone documentée. Ne pas élargir le périmètre au-delà du premier repère par voie sans un bilan du pilote.

## Lot du 8 décembre : aile basse de Camtel

- La [photo du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg), Tchoumegni, montre une bâche Blue solidaire du volume bas. La [vue rapprochée publiée par SankofArchives](https://fr.linkedin.com/posts/sankofa-archives-afrique_architecturecamerounaise-patrimoinemoderne-activity-7392316058436751360-BIn3) permet de lire le bandeau pâle à pointes et la galerie de colonnes.
- Le visuel publicitaire du jeu est redessiné. L'emprise reste cartographique ; la hauteur du bandeau et les proportions de la galerie sont interprétées. L'ancien panneau indépendant disparaît quand la façade est active.
- `/?sector=poste-centrale&vue=photo&camtel=avant` remet l'ancien panneau et la façade précédente à la même caméra. `F8` revient aux commandes.

### Références préparées pour le lot suivant

- CAA : [photo sur Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Caisse_Autonome_d%27Amortissement,_Yaounde.jpg), [photo du siège en couverture du rapport CAA](https://caa.cm/wp-content/uploads/2025/01/Rapport-Annuel-CAA-2023.pdf#page=1), et [angle sur le socle, Cameroon Tribune](https://www.cameroon-tribune.cm/article.html/72069/fr.html/details_2). Comparer les dates et ne pas recopier une décoration événementielle comme si elle était permanente.


## Lot du 8 décembre : CAA côté boulevard

- La [photo de Bile rene du 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Caisse_Autonome_d%27Amortissement,_Yaounde.jpg), CC BY-SA 4.0, et la [photo publiée par Cameroon Tribune en août 2025](https://www.cameroon-tribune.cm/article.html/72069/fr.html/details_2) montrent le volume vitré en saillie **sous** le haut de l'immeuble. Le jeu le plaçait au-dessus du toit. La nouvelle géométrie l'accroche au coin côté boulevard, avec un pilier clair, le repère CAA, un cadre de toiture épaissi et un bandeau au-dessus du socle.
- Les proportions et la position précise du détail restent des estimations. L'emprise cartographique, la chaussée et les commerces adjacents sont inchangés. Le pied de l'immeuble reste une interprétation, notamment les accès de part et d'autre.
- Revoir le même cadre avec `/?sector=poste-centrale&vue=caa` et ajouter `&caa=avant` pour retrouver l'ancien volume. Le prochain lot concerne les bordures, le mobilier et la continuité piétonne du rond-point.
