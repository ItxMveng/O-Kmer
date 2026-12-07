# O-Kmer · Pilote Poste centrale · Yaoundé

## Jouer localement

`node serve.cjs`, puis ouvrir <http://localhost:8081/?sector=poste-centrale> et lancer une partie. Un nouveau joueur arrive sur un point hors de la chaussée, tourné vers l'emprise de la Poste. Une sauvegarde antérieure garde sa position. Le parcours de repérage cohabite avec les autres activités et peut être repris après rechargement.

Suivre le repère vert, entrer dans la boutique avec **E**, prendre le passage à droite, interagir avec le repère dans la cour, puis revenir à la rue par la boutique. Le repère suivant mène au dialogue de taxi vers la montée de la Cathédrale. Le prototype ne transporte pas encore le joueur comme passager et ne facture pas de course.

## Inventaire de référence à vérifier sur place ou en photo

| Priorité | Repère cartographié | À relever avant de remplacer le volume généré |
|---|---|---|
| 1 | [Poste centrale](https://www.openstreetmap.org/way/192838410) | Vue du départ et vue opposée, rythme et hauteur des ouvertures, accès, raccord du bâtiment au trottoir. |
| 1 | [Rond-point Ahmadou Ahidjo](https://www.openstreetmap.org/way/35811035) | Îlot central, bordures, traversées, où les taxis s'arrêtent effectivement. |
| 1 | [Avenue Mgr Vogt](https://www.openstreetmap.org/way/682805745) | Pente au niveau piéton, largeurs utiles, front bâti du premier tronçon. |
| 2 | [PTT](https://www.openstreetmap.org/way/192847164), [Trésor public](https://www.openstreetmap.org/way/192839832) | Séparer les bâtiments et les entrées, confirmer quelle façade est visible depuis le trajet. |
| 2 | [Camtel](https://www.openstreetmap.org/way/192838342) et [Cathédrale](https://www.openstreetmap.org/way/188702599) | Silhouettes, hauteurs et vues dans l'axe de la rue. |

- [Photo de la place, janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg), Tchoumegni, CC BY-SA 4.0. Référence pour le terre-plein, le trafic et les silhouettes en arrière-plan, pas une vue frontale détaillée de la Poste.
- [Vue de l'immeuble Camtel](https://commons.wikimedia.org/wiki/File:Immeuble_Camtel_poste_centrale_Yaound%C3%A9.jpg). Référence à recouper avec une vue récente et une vue de l'autre côté.
- Les images sont des références externes; elles ne sont ni copiées ni intégrées comme textures. Les volumes existants ne sont pas déclarés photoreconstitués. La boutique, le couloir et la cour sont fictifs.
- Prochaine validation visuelle : faire reconnaître le secteur sur 30 secondes sans libellé et noter précisément les détails qui aident ou trahissent le lieu.

## Revue visuelle du rond-point

- `/?sector=poste-centrale&vue=photo` : cadrage de revue, sans HUD. Après avoir lancé le jeu, **F8** permet de revenir à l'exploration ou de reprendre le cadrage.
- `/?sector=poste-centrale&vue=photo&style=original` : même cadrage et éclairage, sans la passe visuelle locale ni le renfort de trafic. Ce mode sert à isoler les changements.
- Les accents visuels sont le terre-plein, les palmiers, les nuances de la circulation de taxis et la trame du bâtiment Camtel. Le trafic est celui du jeu et varie au fil des secondes. Les groupes sont des personnages fictifs et anonymes.
- Le cadrage est estimé et la 3D reste interprétée. La géométrie des façades et le point précis de prise de vue ne sont pas un relevé photogrammétrique. Priorité suivante : le front bâti juste derrière l'îlot, encore trop générique.

## Rue plus animée

- `/?sector=poste-centrale&vue=rue` : cadrage plus bas, tourné vers les taxis et le trottoir. F8 permet de passer du cadrage au jeu. L'ancien cadrage reste disponible avec `vue=photo`.
- Les petits étals sont des compositions fictives inspirées des activités de la rue. Ils laissent les voies et le parcours de mission libres. Les personnages postés sur les étals et ceux qui marchent sont intégrés dans la scène de jeu; il ne s'agit pas d'une image ajoutée au rendu.
- Les arcs de circulation courts du rond-point peuvent désormais recevoir des véhicules. La limite globale des véhicules mobiles est inchangée. À l'heure de pointe, certains véhicules sont simplement plus près du joueur.
