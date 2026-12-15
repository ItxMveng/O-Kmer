# O-Kmer · Chantier visuel de la Poste Centrale de Yaoundé

Développement et comparaison sur `prototype/poste-centrale`. Les lots vérifiés sont intégrés sans réécriture à `main`, puis contrôlés sur Vercel. Ne pas modifier la copie historique du joueur. Voir [le guide du pilote](PILOTE-POSTE-CENTRALE.md) pour les commandes, les sources et les passes antérieures.

## Ordre du chantier

| Lot | État | Contrôle restant ou prochain geste |
| --- | --- | --- |
| 1. Camtel et CAA, vus du rond-point | Le bandeau Blue recouvre l'aile basse cartographiée. La CAA a sa rotonde vitrée sous le toit et un socle redessiné. | Vérifier les proportions et les raccords du podium aux abords. La tour Camtel et les parties arrière restent à vérifier. |
| 2. Terre-pleins, chaussée et angles du carrefour | Bordures des îlots, barrières basses et traversée de la rue 3.010 ajoutées. | Examiner les autres traversées et vérifier la continuité piétonne sur les angles encore non documentés. |
| 3. Façade et abords de la Poste | Façade PTT reconstruite d'après deux photos. Le perron suit le terrain du jeu. | Confirmer les abords latéraux, les garde-corps et le relief à hauteur de rue. |
| 4. Boulevard du 20 Mai, côté Moulin et pharmacie | Moulin comparé à sa vraie photo ; pavage raccordé sur le côté visible. | Rechercher une vue de l'autre côté et de la pharmacie. Le fond indéterminé ne doit pas être présenté comme fidèle. |
| 5. Ambiance et validation d'ensemble | Taxis, étals et passants déjà présents dans le pilote. | Essai en mouvement et contrôle des volumes, des angles, du trafic et de la lisibilité à hauteur de joueur. |
| 6. Extension de rue en rue | À ouvrir après la revue du cœur. | Suivre le [contrôle 360°, puis 1 km et 2 km](POSTE-CENTRALE-360.md) : les deux côtés de chaque voie, une voie à la fois, depuis la Poste. |

Ne pas déclarer une zone complète à partir d'une seule vue partielle. Pour chaque lot, conserver photo réelle et source, dater la référence lorsque c'est possible, distinguer les détails visibles des interprétations, contrôler la circulation et les points jouables. Une zone bloquée par les images n'empêche pas de commencer une autre zone documentée. Ne pas passer à 2 km tant que toutes les sorties ne sont pas couvertes sur leur premier kilomètre.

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

## Lot du 8 décembre : bordures et traversée cartographiée

- La [photo du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg), Tchoumegni, montre une bordure claire et, derrière le terre-plein, des barrières basses à croisillons. Une [vue aérienne publiée par Le360 Afrique](https://afrique.le360.ma/societe/cameroun-plus-de-44-milliards-de-francs-cfa-de-prejudice-en-2021-du-fait-de-la-corruption_QHUWYUD6X5EKRDIZCL4QIJCJB4/) complète la lecture du profil rouge et clair. Les bordures sont ajustées aux trois polygones de jardin existants ; les barrières sont limitées au bord extérieur et ne ferment pas les accès.
- Un seul passage zébré est ajouté : [nœud OSM 11761383759](https://www.openstreetmap.org/node/11761383759) sur la rue 3.010, marqué `crossing:markings=zebra`. Les bandes sont uniquement projetées sur sa chaussée. Cette localisation vient du relevé OSM, pas de la photo de janvier. Pas de marquage déduit aux autres entrées.
- `/?sector=poste-centrale&vue=photo&bordures=avant` remet l'ancien état ; `vue=passage` cadre la traversée. Les marquages ne modifient pas les priorités des véhicules. Le prochain lot traite la façade de la Poste à partir d'une photo identifiable.

## Lot du 8 décembre : la Poste centrale, façade PTT

- Les [photos publiées par Le360 Afrique en décembre 2024](https://afrique.le360.ma/societe/cameroun-la-capitale-politique-yaounde-a-135-ans_GLIVI3R3OVHRJLKOQ2FHK5WZPY/) et la [vue de rue publiée par Cameroon Tribune](https://www.cameroon-tribune.cm/article.html/35604/fr.html/boites-postales-un-service-en-quete-dattractivite) montrent le bâtiment postal arrondi, le carrelage clair, l'inscription « POSTES – TELEGRAPHE – TELEPHONE » et la date 1939, les baies rondes, les piliers et l'auvent. Le siège vitré de CAMPOST, le bureau d'épargne et les bâtiments voisins ne sont pas des références pour cette façade.
- Les éléments sont modélisés sur l'[emprise OSM 192838410](https://www.openstreetmap.org/way/192838410) conservée. Le perron est adapté au sol du jeu et n'empiète pas sur les voies. Les dimensions et le nombre de marches ne sont pas relevés. Les photos ne couvrent pas les arrières, ni l'aménagement actuel des abords ; aucune photo n'est utilisée comme texture ou intégrée aux assets.
- Comparer avec `/?sector=poste-centrale&vue=poste` et ajouter `&poste=avant` pour voir l'ancien bâtiment dans le même cadre. `F8` restaure la vue jouable. La photo publiée en 2024 et la caméra du jeu ont des angles proches, sans coïncider exactement.

## Lot du 8 décembre : l'Émergence derrière la Poste

- La [vue de rue de Jean-Paul Mbia, publiée par Le360 Afrique en décembre 2024](https://afrique.le360.ma/societe/cameroun-la-capitale-politique-yaounde-a-135-ans_GLIVI3R3OVHRJLKOQ2FHK5WZPY/) révèle la tour cuivrée et les volumes étagés à gauche. La [CNPS, dossier immobilier p. 12–13](https://www.cnps.cm/images/icnps/I-CNPS_SPECIAL_IMMOBILIER.pdf#page=12) identifie l'ensemble comme l'immeuble ministériel n°1, dit de l'Émergence. Les deux photos permettent de distinguer les trois grands champs vitrés de la tour et la ligne de toiture des ailes.
- Le jeu conserve les emprises [tour OSM 198990014](https://www.openstreetmap.org/way/198990014) et [bâtiment B OSM 192839551](https://www.openstreetmap.org/way/192839551). L'aile est répartie en trois volumes étagés à l'intérieur de son emprise. Les hauteurs ne sont pas un relevé : elles sont ajustées à la lecture des photos. Les façades sont géométriques, sans image importée dans le jeu. Les chaussées, collisions et points jouables restent inchangés.
- Comparaison : `/?sector=poste-centrale&vue=emergence`, et `&emergence=avant` pour retrouver les volumes génériques depuis le même angle jeu. Les photos et la caméra du jeu ne sont pas prises au point exact. La tour claire à gauche et le mobilier des abords ne font pas partie de cette passe.

## Lot du 8 décembre : tour de la SNI

- La [photo de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg), CC BY-SA 4.0, et la [vue du siège publiée par Osidimbea](https://www.osidimbea.cm/entreprises/a-capitaux-publics/sni/) confirment les ailettes claires qui dépassent du toit, les vitrages sombres en retrait et le long socle à deux registres. La [vue de rue publiée par Le360 Afrique en 2024](https://afrique.le360.ma/societe/cameroun-la-capitale-politique-yaounde-a-135-ans_GLIVI3R3OVHRJLKOQ2FHK5WZPY/) situe la tour par rapport à la Poste et à l'Émergence.
- Le socle conserve l'[emprise OSM 192839074](https://www.openstreetmap.org/way/192839074), où se trouve la SNI. La tour en retrait et ses hauteurs sont des estimations visuelles, pas un relevé des étages. Les ailettes sont des volumes 3D et les vitrages sont générés par le jeu, sans photo importée. Les accès, les clôtures et les abords ne sont pas modifiés dans ce lot.
- Comparer `/?sector=poste-centrale&vue=sni` au même cadrage avec `&sni=avant`. `F8` restaure la vue jouable. Le point de vue du jeu et celui de la photo ne coïncident pas.

## Lot du 8 décembre : haies et entrée de la SNI

- Dans la [photo de rue de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg), CC BY-SA 4.0, une haie taillée et un soubassement sombre bordent la rue. Un muret brun porte un panneau blanc, à côté de l'ouverture du parking. Le panneau est redessiné et le feuillage est généré par le jeu.
- Les brins de haie s'appuient sur les tracés [221789070](https://www.openstreetmap.org/way/221789070) et [221791142](https://www.openstreetmap.org/way/221791142) ; leur continuité et la reprise près de l'entrée sont des interprétations de la photo, en préservant la [voie de service 1546904658](https://www.openstreetmap.org/way/1546904658). Les portions qui empiètent sur les surfaces routières ou les points jouables sont écartées. Les pavés suivent le relief déjà présent, sans modifier la pente ni la largeur des voies.
- Vue de comparaison : `/?sector=poste-centrale&vue=entree-sni`. Ajouter `&abords-sni=avant` remet l'ancien sol autour de la SNI, sans retirer la tour. L'alignement exact, l'intérieur du parking et l'état actuel ne sont pas certifiés par la photo.

### Reprise des proportions et de la profondeur

- En comparant à nouveau l'[image de rue de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg), le vide entre les murets était trop grand et la terre nue se prolongeait derrière l'entrée. Le jeu réduit l'ouverture d'environ 15 à 9 m, épaissit visuellement le front et ajoute le fond végétal et une cour minérale avec des véhicules garés. Ce sont des proportions de jeu, pas des dimensions mesurées sur place.
- La haie arrière reprend une partie du tracé [188703334](https://www.openstreetmap.org/way/188703334). Les voitures et le sol sont bornés par les emprises et voies existantes : ni stationnement ni décor bloquant sur la voie de service. Nombre et modèles des véhicules, revêtement et plantations sont des interprétations de ce que la photo montre, et non un inventaire.
- Comparer `/?sector=poste-centrale&vue=entree-sni` à `&fini-sni=avant` pour retrouver la version antérieure, au même point de vue du jeu. La pente de la rue n'a pas été modifiée en l'absence de relevé assez fin. Tester la voie de service, le retour en jeu (`F8`) et la boutique pilote.

## Lot du 8 décembre : circulation devant la SNI

- Le premier plan de la [photo de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg) montre surtout des taxis jaunes parmi d'autres voitures. La simulation place des véhicules au départ sur les deux chaussées à sens unique cartographiées de la rue Many Ewondo ([OSM 48801969](https://www.openstreetmap.org/way/48801969), [OSM 204406544](https://www.openstreetmap.org/way/204406544)). Ils suivent les voies existantes et ne stationnent pas en décor sur la chaussée. Le budget de circulation du secteur reste inchangé.
- Les trottoirs déjà tracés sur ces deux voies sont rendus moins clairs, sans nouvelle géométrie. Le relevé OSM les décrit comme pavés. Ni le profil du sol ni l'accès au parking ne sont modifiés ; la photo seule ne donne pas une mesure de la pente.
- Comparer `/?sector=poste-centrale&vue=entree-sni` et `&flux-sni=avant` au même cadrage. La position des véhicules évolue ; ne pas lire l'instantané du jeu comme un comptage réel.

## Rue Many Ewondo : piétons devant la SNI

- Le premier plan de la [photo de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg) montre aussi des personnes près de l'entrée et des taxis. Des habitants fictifs animent désormais les trottoirs déjà cartographiés. Leur nombre, leurs tenues et leurs déplacements ne reproduisent pas les individus de la photo.
- Les départs et chemins sont échantillonnés sur le pavage existant. Les piétons ne coupent pas par une chaussée ou une portion manquante du trottoir. Ils comptent dans le budget de population existant. Aucun passage piéton ni aménagement privé n'est inventé.
- `/?sector=poste-centrale&vue=entree-sni` montre le nouveau rendu. Ajouter `&pietons-sni=avant` remet la population précédente dans le même cadre, sans retirer le trafic ni les aménagements de la SNI. Le profil de la rue reste inchangé.

### Tenues du premier plan

- La [photo réelle de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg) montre notamment une tenue jaune parmi d'autres plus sombres. Les passants fictifs utilisent désormais une gamme ocre, crème, bordeaux, denim bleu et costume sombre, à partir de trois modèles déjà distribués. Les couleurs servent de repères visuels et ne cherchent pas à reproduire les personnes photographiées.
- Les variantes ciblent les zones de tissu des textures, sans modifier les visages ni teinter l'ensemble du personnage. Les trajets, le nombre de passants et le trafic restent identiques. Dans `/?sector=poste-centrale&vue=entree-sni`, ajouter `&tenues-sni=avant` remet les vêtements précédents sans masquer les passants. Le relief n'a pas été modifié.

### Les arbres qui cadrent l'entrée

- La [photo de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg) montre un arbre haut et étroit devant le bord de la tour, des palmes visibles derrière l'entrée et une masse de feuillage plus large à droite. Le jeu ajoute ces silhouettes avec des troncs, des branches et des feuilles; les anciennes petites plantations cèdent la place seulement lorsqu'elles doublonnent.
- Les emplacements et hauteurs sont des estimations pour restituer la silhouette, pas un inventaire d'arbres ou d'espèces. Les troncs sont écartés des voies et de l'entrée; ni le terrain, ni les murets, ni la circulation ne sont modifiés.
- Comparer `/?sector=poste-centrale&vue=entree-sni` à `&arbres-sni=avant` depuis la même caméra. Les deux chaussées et le parking restent identiques. La pente demande encore une source indépendante de l'angle de prise de vue.

### Une vue de rue calée sur la photo

- La [photo 4:3 de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg) montre à la fois la crête et le pied de la tour, ainsi que l'enseigne de l'entrée. L'ancienne caméra cadrait surtout la chaussée et coupait la tour. La nouvelle vue de référence se décale sur le bord de la rue et relève son regard pour retrouver ces repères ensemble. Elle préserve l'écart horizontal entre tour et enseigne même sur un écran vertical.
- Les points de repère de la photo sont projetés sur les volumes déjà modélisés. Le cadrage améliore la comparaison, mais ne certifie ni la position du photographe ni la pente réelle. Aucun maillage, bâtiment ou profil de voirie n'a été changé.
- Ouvrir `/?sector=poste-centrale&vue=sni-reference`. Ajouter `&cadrage-sni=avant` pour voir exactement l'ancien cadrage, ou utiliser `vue=entree-sni` pour garder la vue de détail. `F8` revient aux commandes.

### Dégager l’enseigne SNI

- Dans la [photo de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg), CC BY-SA 4.0, l’enseigne blanche n’est pas coupée par un poteau. Un poteau généré par le jeu la masquait. Il est décalé le long du même bord de rue; sa position est une correction visuelle, pas un relevé du mobilier. Les câbles suivent le poteau déplacé. Le pied du poteau reste hors voie, et la voie de service et le relief ne changent pas.
- Comparer `/?sector=poste-centrale&vue=sni-reference` et le même lien avec `&poteaux-sni=avant`. La largeur apparente de la tour et la pente réelle demandent encore une vérification indépendante.

### Tour SNI : façade principale et flanc

- Sur la [vue de rue de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg) (CC BY-SA 4.0) et la [photo de la tour publiée par Osidimbea](https://www.osidimbea.cm/entreprises/a-capitaux-publics/sni/), les grandes travées vitrées occupent la façade et le flanc à droite se lit en retrait. Le prototype donnait l’impression inverse. Le volume supérieur est redistribué à l’intérieur du même socle : façade à travées plus large, retour plus court. Les proportions sont ajustées à la lecture des photos, pas issues d’un relevé des étages.
- Le socle cartographié, la hauteur, le terrain, la voirie et l’enseigne sont inchangés. Dans `/?sector=poste-centrale&vue=sni-reference`, ajouter `&tour-sni=avant` pour comparer la version précédente à caméra identique.

### Tour SNI : contraste des vitres et des ailettes

- La [photo de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg) et la [vue publiée par Osidimbea](https://www.osidimbea.cm/entreprises/a-capitaux-publics/sni/) montrent des vitres sombres, de petites variations de teinte par étage et les ailettes claires. Le jeu réduit les reflets des vitres, redessine ces variations et amincit les ailettes pour mieux lire les travées. Cela ne reproduit pas toutes les conditions de lumière des photos. Les textures restent générées, sans photo importée.
- Dans `/?sector=poste-centrale&vue=sni-reference`, ajouter `&vitrage-sni=avant` pour retrouver le rendu précédent, sans modifier la caméra, le socle ni la géométrie principale de la tour.

### Rue Many Ewondo : lampadaire à deux bras

- À gauche sur la [photo de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg), un lampadaire à deux bras se détache devant la haie. Le prototype reprend son mât fin et ses deux bras courbes. Son implantation est une estimation visuelle, limitée à l’accotement sans encombrer le trottoir, la chaussée ni l’accès au parking. L’état réel de fonctionnement du lampadaire n’est pas établi par la photo.
- Comparer `/?sector=poste-centrale&vue=sni-reference` et le même lien avec `&mobilier-sni=avant`. Les câbles et le relief ne changent pas.

### Rue Many Ewondo : câbles devant la SNI

- Dans la [photo de Martyns Notemi](https://commons.wikimedia.org/wiki/File:Immeuble_SNI_a_Yaound%C3%A9.jpg), les fils se lisent comme des lignes fines et relativement horizontales devant l’entrée. Le premier plan du jeu s’en écartait : les fils étaient plus épais et fortement en diagonale. Trois points d’attache du réseau décoratif ont été ajustés en hauteur, sans déplacer leur pied, et les fils autour de ces supports ont été affinés.
- Le réseau reste relié aux mêmes supports. Ces hauteurs sont des choix de rendu, pas des mesures du réseau réel. Le terrain, le passage routier et le lampadaire ne changent pas. Comparer `/?sector=poste-centrale&vue=sni-reference` et le même lien avec `&cables-sni=avant`.

## En face de la SNI : façade de l’Hôtel Mérina

- La [photo de jour publiée sur Tripadvisor](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/30/b7/ca/14/caption.jpg?h=-1&s=1&w=1000) montre les cinq bandes de fenêtres, le parement clair, le portail sombre, les vitrages chauds du rez-de-chaussée et l’enseigne dorée. La [galerie officielle de l’hôtel](https://hotel-merina.com/fr/galerie) donne des vues complémentaires de l’entrée. Le repère se trouve de l’autre côté de la rue au niveau de la SNI, sur l’[emprise OSM 192838868](https://www.openstreetmap.org/way/192838868).
- L’emprise cartographiée est conservée. Le relief et la voirie restent inchangés. La première passe modélise le pan visible sur la photo, pas le détail des ailes latérales ni les intérieurs. La hauteur et la position précise des éléments restent des estimations. Les photos ne sont pas importées dans les ressources du jeu.
- Comparer `/?sector=poste-centrale&vue=merina` au même cadrage avec `&merina=avant`. `F8` restaure la vue jouable.

### Devant l’Hôtel Mérina : grille, parvis et auvent

- La [photo de jour](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/30/b7/ca/14/caption.jpg?h=-1&s=1&w=1000) montre une grille noire sur un muret bas ponctué de rectangles clairs et un panneau « MERINA HOTEL ». La [galerie officielle](https://hotel-merina.com/fr/galerie) complète la vue du toit translucide et de l’ossature de la terrasse. Le jeu ajoute ces repères et un sol pavé qui suit le terrain. L’ouverture devant le portail est conservée.
- Les distances du parvis et les matériaux sont estimés à partir des vues, sans empiéter sur le trottoir ni la chaussée. Le parking, les escaliers précis et les intérieurs ne sont pas modélisés dans cette passe.
- Comparer `/?sector=poste-centrale&vue=merina` au même cadrage avec `&parvis-merina=avant`. La façade ne change pas.

### Hôtel Mérina : marches et voitures stationnées

- La [photo de rue](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/30/b7/ca/14/caption.jpg?h=-1&s=1&w=1000) montre un petit escalier sous le portail sombre et des voitures derrière la grille. La [galerie officielle](https://hotel-merina.com/fr/galerie) donne des vues de l’entrée. Le jeu ajoute une volée extérieure et deux voitures de décor, choisies pour remplir la zone visible sans fermer le passage. Le nombre de marches, les dimensions et les véhicules sont des estimations, pas un relevé.
- Le contact au sol du personnage suit les marches jusqu’au seuil. L’intérieur demeure fermé. Les voitures ne sont ni sur le trottoir, ni sur la chaussée, ni dans l’ouverture de la grille. Comparer `/?sector=poste-centrale&vue=merina` au même cadrage avec `&seuil-merina=avant`.

### Du parvis du Mérina au bord de la rue

- La [photo de rue](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/30/b7/ca/14/caption.jpg?h=-1&s=1&w=1000) montre une bordure pâle et une bande de trottoir chaude au pied de la grille. Le jeu prolonge ce motif jusqu’à une courte portion de la [chaussée Many Ewondo cartographiée](https://www.openstreetmap.org/way/204406544) et relie cette bande à l’ouverture du parvis à pied.
- La longueur, la bande de liaison et le bord du trottoir sont interprétés à partir de la photo et bornés par les surfaces existantes. Aucun passage sur la chaussée n’est ajouté. Le trottoir suit le relief du jeu, sans modifier la pente de la rue.
- La vue `/?sector=poste-centrale&vue=merina-rue` cadre l’approche du trottoir; ajouter `&liaison-merina=avant` remet les abords antérieurs sans changer la façade.

### Mérina : correction de l’orientation après lecture aérienne

- **Cette passe corrige l’implantation des sections Mérina précédentes.** Le [fond satellite Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9), comparé à l’[emprise OSM 192838868](https://www.openstreetmap.org/way/192838868) et à la [photo de rue](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/30/b7/ca/14/caption.jpg?h=-1&s=1&w=1000), montre qu’une rue latérale longe le flanc ouest, alors que le premier modèle présentait la façade vers le fond en retrait de Many Ewondo. Le pan photographié est réinterprété côté [rue 1.031](https://www.openstreetmap.org/way/816266272), sans modifier ni l’emprise ni la route.
- Les abords s’appuient désormais sur le trottoir existant de la rue latérale. La bande inventée vers Many Ewondo n’apparaît plus dans le rendu par défaut. Les distances et l’identification précise du seuil restent une lecture d’images, pas un relevé.
- `/?sector=poste-centrale&vue=merina-rue` permet d’inspecter le côté rue. Ajouter `&implantation-merina=avant` pour voir l’ancienne implantation depuis ce même point.
- La version compacte conserve la grille, l’auvent, les marches et l’accès piéton. Les voitures de la passe précédente sont retirées : leur placement n’est pas validé dans la bande plus étroite.

### Mérina : plantations basses au bord de l’entrée

- La [photo de rue](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/30/b7/ca/14/caption.jpg?h=-1&s=1&w=1000) montre de la verdure basse derrière la grille à gauche du portail et des pots près de l’escalier. La [galerie officielle](https://hotel-merina.com/fr/galerie) complète les références végétales. Le prototype matérialise des bacs étroits et des pots à feuilles séparées. Les espèces, dimensions et nombre de plants ne sont pas un inventaire.
- Les plantations sont limitées à l’espace entre façade et grille. Le trottoir, l’ouverture et les marches restent dégagés. La vue `/?sector=poste-centrale&vue=merina-rue` se compare au même point avec `&plantes-merina=avant`.

### Rue 1.031 : deuxième point de vue et continuité vers Many Ewondo

- L’[image aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) situe le raccord de la [rue 1.031](https://www.openstreetmap.org/way/816266272) à Many Ewondo. La [photo de rue du Mérina](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/30/b7/ca/14/caption.jpg?h=-1&s=1&w=1000) sert à choisir le ton chaud et la bordure claire; elle ne documente pas chaque dalle jusqu’au carrefour.
- Le détail s’applique uniquement au trottoir existant sur le flanc hôtel. Les segments dépourvus de trottoir ne sont pas comblés et aucun passage sur route n’est ajouté. Le tracé, les hauteurs de marche du joueur et la circulation ne changent pas.
- `/?sector=poste-centrale&vue=coin-merina` regarde de la sortie de Many Ewondo vers l’hôtel; `vue=retour-merina` regarde vers le débouché. `&coin-merina=avant` remet le style précédent depuis le même angle. Garder les deux vues et le parcours au sol dans les vérifications suivantes.
- Le [retour latéral visible sur la photo](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/30/b7/ca/14/caption.jpg?h=-1&s=1&w=1000) conserve l’emprise mais reprend le quadrillage du parement de façade. Cette finition évite la rupture entre façade et mur uni dans la vue en oblique, sans inventer des fenêtres non photographiées.

### Rue 1.031 : parvis de l’Émergence en face du Mérina

- L’[image aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9), recoupée avec les emprises de [l’Immeuble ministériel n°1](https://www.openstreetmap.org/way/198990014), du [Mérina](https://www.openstreetmap.org/way/192838868) et la [rue 1.031](https://www.openstreetmap.org/way/816266272), montre que le terrain nu du prototype est en réalité majoritairement couvert de surfaces claires structurées avec des bandes végétalisées.
- Le prototype remplace l’aplat de terre sur ce versant par un sol minéral continu avec des bandes vertes basses. Il suit le relief existant, sans recouvrir la chaussée, les trottoirs, les marches déjà jouables ni le bâti. Le dessin du dallage est interprété : la photo aérienne ne permet pas de confirmer sa finition, les hauteurs, le mobilier ou d’éventuelles clôtures au niveau de la rue.
- Comparer `/?sector=poste-centrale&vue=retour-merina` au même cadrage avec `&parvis-emergence=avant`. Vérifier aussi `vue=coin-merina` depuis Many Ewondo pour voir le raccord dans l’autre sens.

### Rue 1.031 : les deux résidences referment l’horizon derrière le Mérina

- La [photo du constructeur publiée par ENR en 2022](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) montre deux bâtiments clairs de même gabarit devant la tour cuivrée de l’Émergence et la SNI. La disposition des volumes et du bassin sur la [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) permet de recouper les emprises distinctes [816266271](https://www.openstreetmap.org/way/816266271) et [816266270](https://www.openstreetmap.org/way/816266270).
- Les deux blocs bas génériques reprennent leur rôle de repères verticaux : soubassement beige, piliers clairs, rangées de baies et volumes de toiture. La hauteur est une estimation (environ 35 m hors couronnement). Les balcons de la photo sont repris côté sud uniquement ; les faces côté rue restent simplifiées. Aucun troisième bâtiment, aménagement intérieur, ou accès résidentiel n’est ajouté. Les deux emprises au sol et la circulation ne changent pas.
- `/?sector=poste-centrale&vue=horizon-merina` cadre les deux gabarits depuis le parvis. Ajouter `&residences=avant` remet les volumes génériques depuis le même angle. Vérifier également l’approche `vue=coin-merina` depuis Many Ewondo.
- `vue=residences-photo` est une vue d’inspection en hauteur, orientée depuis le sud pour comparer la silhouette à la photo du constructeur ; le bassin et le jardin du complexe ne sont pas reconstruits dans ce lot.

### Résidences : passage central et jardin au pied des façades

- La [photo du constructeur publiée par ENR](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) montre une cour pavée entre les deux blocs, une allée grise en pied de façade et des bandes plantées. Leur orientation est recoupée avec la [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9).
- Le lot ajoute les revêtements et de petits palmiers et massifs sans remplacer les surfaces routières, les volumes existants ni le relief. Le chemin entre les blocs reste libre ; la circulation automobile n’est pas raccordée à la cour. Position précise des plantations et dessin des joints interprétés. Bassin, fontaine et clôture ne sont pas inclus.
- Comparer `/?sector=poste-centrale&vue=residences-photo` avec `&cour-residences=avant` et descendre à hauteur de joueur avec `vue=cour-residences`. F8 rend la main au joueur.

### Résidences : bassin et plage

- Le rectangle d’eau et la bordure claire visibles sur la [photo du constructeur publiée par ENR](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) sont placés d’après la [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9), devant la résidence ouest. Le bassin est horizontal ; les abords rejoignent progressivement le terrain existant.
- Le passage entre les tours reste inchangé. La plage est praticable à pied, la nage n’est pas implémentée. Dimensions, motif du carrelage et pente des raccords sont approximatifs. Les petits bassins, la fontaine et la clôture ne sont pas inclus.
- `/?sector=poste-centrale&vue=piscine-ensemble` présente la vue d’ensemble, `vue=cour-piscine` cadre depuis le bord de la plage et `&piscine-residences=avant` remet la cour sans piscine sans changer le cadrage.

### Résidences : fontaine octogonale et allée côté piscine

- Le [panorama du constructeur publié par ENR en 2022](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) montre un bassin bas octogonal, une vasque au centre, une haie basse et une allée claire à l'est de la piscine. La [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) confirme l'emplacement et l'orientation. Le bassin, sa vasque et la largeur du chemin restent des estimations ; l'eau est statique.
- Le pourtour rejoint le relief de la cour. La collision protège le bassin et sa haie, pas l'allée, la chaussée ni le passage entre les tours. L'allée ouest s'arrête avant la plage de la piscine, sans nouvelle entrée. La clôture, les raccords du côté est et la limite sud restent à traiter.
- Comparer `/?sector=poste-centrale&vue=fontaine-ensemble` avec `&fontaine-residences=avant` ; `vue=cour-fontaine` montre l'approche à hauteur de joueur. F8 reprend la marche.

### Résidences : esplanade entre la piscine et la fontaine

- La [photo du constructeur publiée par ENR en 2022](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) et la [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) montrent une esplanade claire au bout de la piscine, une liaison vers la fontaine et des bandes plantées. On raccorde les deux parcours avec un sol clair et on pose les pelouses basses en bordure, sans avancer sur les routes ni les bassins.
- Le revêtement suit le relief jouable existant : aucune nouvelle hauteur de marche ou collision. Les limites précises des massifs et le dessin des dalles sont interprétés. Clôture, plantations hautes et accès côté est non couverts par ce lot.
- Comparer `/?sector=poste-centrale&vue=fontaine-ensemble` avec `&jardin-residences=avant`. `vue=jardin-residences` montre le raccord depuis la plage de la piscine. F8 reprend la marche.

### Résidences : limite sud du jardin d’après le panorama de 2022

- Le [panorama du constructeur, publié par ENR en 2022](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) montre des panneaux gris-bleu et des montants réguliers au premier plan. La [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) permet de situer la limite sud. La permanence de ces panneaux et le détail des accès aux deux bouts ne sont pas établis. Le prototype reprend uniquement le tronçon visible, sans inventer de portail ni fermer un retour.
- Les panneaux suivent la pente au sol ; les pelouses s’arrêtent avant la limite. Seul le panneau représenté bloque le passage. Le trajet piscine-fontaine, le passage entre les tours et les voies cartographiées restent libres. Hauteur et trame estimées.
- Comparer `/?sector=poste-centrale&vue=fontaine-ensemble` avec `&cloture-residences=avant`. `vue=cloture-residences` montre le tronçon depuis l’extérieur de la cour ; F8 reprend la marche.

### Résidences : allée intérieure du côté de la rue 1.163

- Le [panorama du constructeur, publié par ENR en 2022](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) montre une voie grise derrière le jardin de la fontaine, à l'intérieur du complexe, parallèle à la rue publique. La [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) permet de recouper le tracé visible. L'allée apparaît sur le relief actuel, avec un court raccord clair depuis la fontaine.
- Le revêtement est approximatif, limité aux surfaces dégagées. Il ne modifie ni la hauteur de marche, ni le trafic, ni la [rue 1.163](https://www.openstreetmap.org/way/613790631). Aucun portail, raccord automobile à la rue ou annexe bâtie n'est ajouté dans ce lot.
- Comparer `/?sector=poste-centrale&vue=residences-est` avec `&allee-est-residences=avant`. `vue=residences-est-sol` montre le tracé à hauteur de joueur. F8 reprend la marche.

### Résidences : bâtiment bas à l’est

- Le [panorama du constructeur publié par ENR en 2022](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) documente le bâtiment bas entre la tour résidentielle est et la rue. La [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) contraint son emprise approximative. Le prototype reprend le toit plat, le parement beige, les deux portes rouge sombre et les petites fenêtres visibles côté cour.
- L’emprise et la hauteur restent des estimations. Les faces non visibles n’ont pas d’ouvertures inventées. Les portes sont décoratives et le rôle du bâtiment n’est pas confirmé. L’allée intérieure et la rue 1.163 restent inchangées.
- Comparer `/?sector=poste-centrale&vue=annexe-residences` avec `&annexe-residences=avant`. `vue=annexe-residences-sol` présente la façade depuis l’allée. F8 reprend la marche.

### Résidences : du sol de l’allée jusqu’aux portes du bâtiment bas

- Le [panorama du constructeur publié par ENR en 2022](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) montre une bande claire au pied du bâtiment, qui tourne devant les portes rouges, l’allée grise entre les volumes et des points lumineux fins. Cette passe reprend ces éléments visibles, avec largeur, dalles et positions estimées.
- Les surfaces épousent le relief et s’interrompent avant les surfaces cartographiées et le bâti. Ni nouveau portail, ni traversée vers la rue 1.163, ni modification du trafic ou des collisions du parcours. Les deux portes restent décoratives.
- Comparer `/?sector=poste-centrale&vue=abords-annexe` avec `&abords-annexe=avant`. `vue=abords-annexe-sol` présente la liaison à hauteur de joueur. F8 reprend la marche.

### Wisdom City : arcades d’entrée côté cour

- Le [gros plan de Cameroon Tribune (juin 2022)](https://www.cameroon-tribune.cm/article.html/48792/fr.html/yaounde-la-communaute-urbaine-appartements) montre un portail vitré sous une arche, deux pilastres clairs, un bandeau horizontal et le soubassement beige. Le [panorama CCCC/ENR (2022)](https://www.enr.com/articles/55556-award-of-merit-retail-mixed-use-development-cameroon-yaounde-urban-complex-phase-1) confirme une arcade centrée sur chacune des façades sud. Les dimensions et les tons restent approximatifs. Le gros plan est recoupé pour les détails communs, pas pour assigner une photo à un bloc avec certitude.
- La pierre habille aussi le soubassement apparent jusqu’au sol existant. Uniquement des reliefs de façade : le tracé, les hauteurs, la fontaine, les collisions et les accès ne changent pas. Les entrées vitrées ne sont pas interactives. Aucun accès sur la rue 1.163 n’est présumé.
- Comparer `/?sector=poste-centrale&vue=arcades-residences` avec `&arcades-residences=avant`. Le cadrage `vue=arcades-residences-large` montre le raccord entre le socle, le parvis et les étages. F8 reprend la marche.

### Rue 3.014 vers Marcel Jezouin : premier repère, le monument Leclerc–Éboué

- Le [nœud OpenStreetMap](https://www.openstreetmap.org/node/2292701978) et la [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) situent l’obélisque dans le jardin le long de la [rue 3.014](https://www.openstreetmap.org/way/199028554), sur la liaison entre la place et la rue Marcel Jezouin. La [photo de Kondah, mars 2017, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Monument_du_Colonel_Leclerc-Yaound%C3%A9.jpg) montre le socle gris à deux niveaux, la colonne claire à ressauts, la plaque et les mâts. La taille et l’axe exact restent des estimations. La plaque reste illisible plutôt que de lui inventer une inscription.
- Cette passe modélise uniquement l’obélisque et son socle. Le relief, les voies, les limites du jardin et l’escalier ne sont pas modifiés. Le socle bloque le passage à son emplacement, pas dans la rue. Aucun quai, abribus, accès ou itinéraire de minibus n’a été ajouté : le terminus demande encore une photo dont l’angle est confirmé.
- Comparer `/?sector=poste-centrale&vue=monument-leclerc` avec `&monument-leclerc=avant`. `vue=monument-leclerc-rue` donne un angle en retrait ; F8 reprend la marche.

### Jardin Leclerc–Éboué : terrasse haute devant l’obélisque

- La [photo de Kondah (2017)](https://commons.wikimedia.org/wiki/File:Monument_du_Colonel_Leclerc-Yaound%C3%A9.jpg) montre un parvis terracotta et des massifs de chaque côté de l’approche. La [vue de Z (2013)](https://commons.wikimedia.org/wiki/File:Monument_Leclerc-Ebou%C3%A9_02.JPG) documente la disposition des haies et l’escalier, et la [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) situe les surfaces autour du monument.
- Cette passe modélise le dallage, une bordure pâle et des haies basses par tronçons. Les proportions, joints de dalles et plantations sont des estimations. Le dallage suit le terrain existant et laisse l’axe piéton libre. L’escalier complet, le portail et la clôture ne sont pas inclus ; la rue 3.014 et le terminus ne changent pas.
- Comparer `/?sector=poste-centrale&vue=monument-leclerc` avec `&terrasse-leclerc=avant`. `vue=monument-leclerc-rue` permet de juger les abords en retrait.

### Jardin Leclerc–Éboué : talus engazonnés

- La [photo de Z (2013, CC BY-SA 3.0)](https://commons.wikimedia.org/wiki/File:Monument_Leclerc-Ebou%C3%A9_02.JPG) montre une large pelouse en pente à gauche de l’approche et un second massif de l’autre côté ; la [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) contraint leur emplacement. Le tracé détaillé et les nuances d’herbe sont interprétés.
- Deux surfaces végétales épousent le relief existant et s’arrêtent avant le dallage et la rue. Aucune collision, nouvelle marche ou modification du terrain de jeu. L’escalier, le portail et le terminus restent hors de cette passe.
- Comparer `/?sector=poste-centrale&vue=monument-leclerc-rue` avec `&pelouses-leclerc=avant`.

### Contrôle 360° : raccord du perron PTT avec la chaussée

- Voir le [plan 360° → 1 km → 2 km](POSTE-CENTRALE-360.md) : la progression sur les rues est mise après le contrôle complet du carrefour.
- Les [deux vues de Jean-Paul Mbia publiées en décembre 2024](https://afrique.le360.ma/societe/cameroun-la-capitale-politique-yaounde-a-135-ans_GLIVI3R3OVHRJLKOQ2FHK5WZPY/) montrent un espace minéral entre le perron et la chaussée. Le recul du bâtiment est conservé. Le revêtement est prolongé jusqu’au trottoir ou à la bordure existante ; texture et teinte sont des approximations, pas un relevé des dalles.
- Les trottoirs de la double chaussée Rue 3.007 sont rendus du bon côté du sens de référence OSM (l’axe Z du jeu augmente vers le sud). Aucun déplacement d’axe, de façade ni de marches. Cette correction est limitée aux deux voies documentées.
- Comparer `/?sector=poste-centrale&vue=poste` avec `&raccord-poste=avant`.

### Contrôle 360° : l’aile basse Camtel le long du boulevard du 20 Mai

- [La photo d’ADAMBITA de 2015](https://commons.wikimedia.org/wiki/File:Immeuble_Camtel_poste_centrale_Yaound%C3%A9.jpg) montre, face au Casino, l’espace aménagé entre la galerie et la chaussée : un bord piéton bordé et un retrait minéral où se garent des véhicules. [La vue du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg) confirme la position de l’aile actuelle, mais masque une partie du sol. La [vue aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) recoupe le recul. Aucune affirmation sur le matériau exact ou les places de stationnement actuelles.
- Reprendre uniquement le sol visible le long de la façade du boulevard : bande piétonne claire près de l’aile et large parvis plus sombre. Conserver le retrait d’environ 18 m constaté dans la géométrie actuelle, et repositionner le trottoir de la [voie OSM 1240405040](https://www.openstreetmap.org/way/1240405040) du côté Camtel conformément à son sens de référence. Ni nouveau stationnement, ni modification de l’axe, de la chaussée ou des hauteurs.
- Comparer `/?sector=poste-centrale&vue=raccord-camtel` avec `&raccord-camtel=avant`. Le retour vers la rue 3.010, les abords de la CAA et la traversée restent à vérifier.

### Raccord CAA au boulevard du 20 Mai

- Référence de sol : [photo de Bile rene, 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Caisse_Autonome_d%27Amortissement,_Yaounde.jpg), CC BY-SA 4.0. Le revêtement clair est visible entre la devanture basse, le stationnement et la bordure. Le matériau exact sous les véhicules reste indéterminé.
- Le parvis se cale sur le bord extérieur de l'[auvent cartographié](https://www.openstreetmap.org/way/886697878) et s’arrête au trottoir ou à la chaussée existants. La bande claire raccorde le bord du parvis sans recouvrir l’asphalte. Le retrait réel, l’accès de service et la pente ne sont pas modifiés.
- Comparaison : `?sector=poste-centrale&vue=raccord-caa`. Ajouter `&raccord-caa=avant` pour retrouver le même cadrage sans le nouveau parvis. Ce cadrage vise la zone de sol, pas la reproduction exacte de la position du photographe.

- Correction de l’auvent de la CAA : la même emprise OSM, explicitement classée `building=roof`, n’est plus transformée en mur continu avec fondation. La couverture basse et ses appuis suivent le terrain ; seules les petites emprises des poteaux bloquent le passage sous la partie extérieure. Leur espacement et la hauteur sont des estimations, pas des mesures sur place. Les commerces et la toiture colorée visible plus loin sur la photo ne sont pas reconstitués dans ce lot.
- Comparaison de l’auvent avec le parvis conservé : `?sector=poste-centrale&vue=raccord-caa&auvent-caa=avant` réactive le volume générique.

### Sol sous l’auvent frontal de la CAA

- La [photo du boulevard de Bile rene (nov. 2026)](https://commons.wikimedia.org/wiki/File:Caisse_Autonome_d%27Amortissement,_Yaounde.jpg) documente la continuité minérale du parvis à la galerie ; les [images de l’inauguration du 24 août 2022](https://actucameroun.com/2022/08/24/dion-ngute-inaugure-ce-mercredi-le-siege-du-fonds-autonome-pour-le-compte-de-paul-biya/) montrent un sol et un seuil minéraux au porche, sans prouver le matériau ni l’état actuel de chaque travée. La teinte est une approximation, pas un relevé de dalles.
- Continuité de sol sous la partie frontale déjà cartographiée, sur le relief existant. Les poteaux, la chaussée, les murs, les accès et le stationnement ne bougent pas. Vue rapprochée `?sector=poste-centrale&vue=galerie-caa` ; ajouter `&sol-caa=avant` pour la terre d’origine.
- Le [dossier officiel CAA 2025, p. 80](https://pridesoft.armp.cm/_lib/file/doc/0903/2025/02/04/CAA/DAO%2000038%20CAA.pdf#page=80) confirme le retour partiel de la galerie côté Hilton et la rampe vers le porche. Les deux photos ne permettent pas de caler ce retour ni la rampe sur le relief et l’emprise cartographiée. Ils restent à documenter, non modélisés dans cette passe.

### Pied de la galerie Camtel, façade du boulevard

- La [vue de 2015 d’ADAMBITA](https://commons.wikimedia.org/wiki/File:Immeuble_Camtel_poste_centrale_Yaound%C3%A9.jpg) montre les travées du socle au contact du parvis. La [vue de janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg) confirme la galerie sombre sous la bâche Blue et son petit retour visible, avec une partie des pieds cachée. [Le cliché de mai 2025 présenté par SankofArchives](https://fr.linkedin.com/posts/sankofa-archives-afrique_architecturecamerounaise-patrimoinemoderne-activity-7392316058436751360-BIn3) documente la galerie couverte, pas le tracé du trottoir derrière l’aile.
- Les travées et les montants visibles descendent au niveau du parvis local plutôt que de s’arrêter à la cote du point haut de l’emprise. Le relief, l’emprise et la collision du bâtiment, la chaussée et la hauteur du panneau Blue sont inchangés. Les vitrages sombres représentent un rythme de façade, pas des entrées repérées ou jouables.
- Comparaison rapprochée : `?sector=poste-centrale&vue=socle-camtel`, ajouter `&socle-camtel=avant`. Le côté arrière et le raccord avec la rue 3.010 restent à documenter séparément.

### Jardin Leclerc–Éboué : vue vers la Poste et grille

- [La photo de Kondah, 13 mars 2017, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Yaound%C3%A9-Centre_ville.jpg), est prise depuis le jardin vers le carrefour : les grilles foncées, leur soubassement clair et l’ouverture encadrée sont visibles au premier plan. La [vue de Z. Ngnogue en 2013](https://commons.wikimedia.org/wiki/File:Monument_Leclerc-Ebou%C3%A9_02.JPG) apporte le contrechamp autour de l’escalier. L’[aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) contraint le bord du jardin, pas la ligne précise des barreaux.
- Deux courts panneaux de clôture ajourée encadrent l’axe, en dehors de la chaussée. Le tracé, la hauteur et le dessin exact sont des interprétations de ces archives ; le portail, l’escalier et leur état actuel n’ont pas été reconstruits. Ne pas fermer le parcours du joueur sur la base de cette archive.
- Comparaison depuis le jardin : `?sector=poste-centrale&vue=jardin-leclerc-vue`, puis `&grille-leclerc=avant`. Même caméra dans le jeu, pas de prétention à reproduire exactement la prise de vue.
- À recouper pour une vue récente du portail et des marches : [commémoration du 8 mai 2026, MINDEF](https://mindef.gov.cm/anciens-combattants/2026/05/25/armistice-du-8-mai-1945-le-cameroun-et-la-france-unis-dans-le-devoir-de-memoire/) (article indexé, photos indisponibles lors du contrôle) et [journal CRTV sur Dailymotion, 8 mai 2023, séquence vers 19:14](https://www.dailymotion.com/video/x8ksi5z) (lieu identifié dans la transcription ; grille non vérifiée à l’image).
- Autres angles à examiner sans étendre encore les routes : [reportage photo de Financial Afrik, publié en avril 2025](https://www.financialafrik.com/2025/04/14/cameroun-yaounde-va-abriter-la-premiere-bourse-africaine-du-cacao/) (vue générale, date de prise de vue non vérifiée), [Mfoundi → Poste sur YouTube](https://www.youtube.com/watch?v=pnRLgVovobk) et [Poste → Avenue des Banques](https://www.youtube.com/watch?v=OSEMgsk7WPU) (itinéraires annoncés, plans de rue à géolocaliser avant usage). Les références sans licence de réutilisation confirmée restent des liens ; pas de copie dans le jeu.

### Jardin Leclerc–Éboué : allée, depuis la terrasse jusqu’aux grilles

- La [vue de Kondah, mars 2017](https://commons.wikimedia.org/wiki/File:Yaound%C3%A9-Centre_ville.jpg) montre un sol clair devant une haie taillée et un seuil plus chaud vers le portail. La [vue de Z. Ngnogue, 2013](https://commons.wikimedia.org/wiki/File:Monument_Leclerc-Ebou%C3%A9_02.JPG) recoupe les haies basses et l’organisation par paliers. Ni le matériau exact de chaque zone, ni l’état actuel du portail et des marches ne se déduisent de ces photos.
- L’allée se prolonge sur le relief du jeu, de la terrasse haute vers les grilles, avec des haies taillées en retour. Le chemin central, le relief, les revêtements de la chaussée et les accès existants sont conservés. Le dessin des haies et du revêtement est interprété ; pas de nouvelles marches ni d’ouverture inventée.
- Comparaison : `?sector=poste-centrale&vue=jardin-leclerc-vue`, puis `&allee-leclerc=avant`. Les grilles restent visibles dans les deux cadres.

### Jardin Leclerc–Éboué : seuil des grilles côté carrefour

- La [vue de Kondah du 13 mars 2017](https://commons.wikimedia.org/wiki/File:Yaound%C3%A9-Centre_ville.jpg) montre un petit sol plus chaud au droit de la grille, distinct de la terre du jardin. Le nouveau seuil est une approximation bornée à cet espace visible, environ 4 m de profondeur en jeu. Il n’implique ni un portail ouvert aujourd’hui, ni une rampe, un escalier ou un trottoir précis.
- L’[aérienne Esri](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) et le tracé OSM séparent le jardin de la rue 3.014 et de la montée de l’École du Centre (rue 3.010, identifiée dans le [journal des marchés publics, p. 78](https://armp.cm/AbonnesJDM/Jdm1848.pdf#page=78)). À l’axe des grilles, le modèle conserve près de 19 m jusqu’à la bordure routière la plus proche : c’est une distance du modèle, pas un relevé de terrain. Le chemin entre le seuil et cette bordure demeure à confirmer. [Cameroon Tribune, août 2025](https://www.cameroon-tribune.cm/article.html/72109/fr.html/mobilite-urbaine-yaounde-le-ministre-dans) signale une remise en état de voirie, mais ne permet pas de localiser ce raccord piéton.
- La photo [Circulation au camtel](https://commons.wikimedia.org/wiki/File:Circulation_au_camtel.jpg) est géolocalisée ailleurs : ne pas s’y fier pour la Poste centrale malgré son nom.
- Vue rapprochée : `?sector=poste-centrale&vue=seuil-leclerc`, ajouter `&seuil-leclerc=avant`. Les grilles, l’allée et la chaussée ne changent pas entre les deux vues.

### Émergence : contraste des trois panneaux depuis le carrefour

- La [photo de terrain d’ADA MBITA, 11 novembre 2020, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) montre trois panneaux distincts : du bronze plus sombre en bas, de l’ambre au-dessus, un retour moins lumineux et des cadres épais. Malgré son nom, l’image montre surtout Émergence. La [vue de Kondah, 2017](https://commons.wikimedia.org/wiki/File:Yaound%C3%A9-Centre_ville.jpg) confirme la silhouette dans l’axe depuis le jardin ; elle ne permet pas de mesurer la couleur actuelle des vitres.
- Les teintes et ombres sont procédurales, sans réutiliser la photo comme texture. Chaque tiers du vitrage a sa teinte et son encadrement plus marqué. L’aspect varie avec le côté ; ce n’est pas une simulation de reflets réels. Ni le gabarit, ni la voirie, ni le parvis ne bougent.
- Comparaison : `?sector=poste-centrale&vue=emergence`, ajouter `&vitrage-emergence=avant`. La comparaison porte sur les façades visibles depuis la place, pas sur les autres faces ou l’accès au pied de la tour.

### Émergence : soubassement de l’aile basse côté carrefour

- La [photo d’ADA MBITA du 11 novembre 2020, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) montre les travées sombres sous le vitrage et leurs poteaux clairs. Le [dossier immobilier de la CNPS, pp. 12 et 17](https://www.cnps.cm/images/icnps/I-CNPS_SPECIAL_IMMOBILIER.pdf#page=12) recoupe la structure du pied au niveau de la rue et en hauteur ; dates de prise de vue non documentées. Le [cadrage de Frederic PAPY, 2015](https://commons.wikimedia.org/wiki/File:L%27Emergence.jpg) confirme les proportions des vitrages mais coupe le niveau du sol.
- Sur les deux faces visibles de l’aile basse, la bande de vitrage générique est remplacée par des travées en retrait apparent, des poteaux et une poutre de béton. Les dimensions et le nombre de travées en jeu sont des approximations des zones visibles, pas un relevé. Le tracé, le relief, les collisions et les accès sont inchangés ; aucune entrée jouable ajoutée. La liaison avec les terrasses et l’escalier visible en partie reste à documenter.
- Comparaison : `?sector=poste-centrale&vue=socle-emergence`, ajouter `&socle-emergence=avant`. Le rendu avant/après partage la même caméra, distincte du cadrage réel.

### Émergence : assise du volume bas sur la pente

- La [photo d’ADA MBITA du 11 novembre 2020, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) et la [CNPS p. 12](https://www.cnps.cm/images/icnps/I-CNPS_SPECIAL_IMMOBILIER.pdf#page=12) montrent les travées du volume bas nettement plus proches de l’espace public que dans l’ancien rendu. Elles ne donnent pas sa cote altimétrique exacte.
- Diagnostic : le jeu posait les trois volumes de l’aile sur le point haut de l’emprise entière. L’assise avant descend de 2,8 m au plus, au-dessus du terrain échantillonné dans sa propre emprise ; les deux volumes arrière, la tour, la chaussée, les collisions et le tracé du terrain ne bougent pas. Le gabarit propre du volume bas est conservé. C’est une correction visuelle calibrée sur le relief du jeu, pas un relevé de l’ouvrage.
- Comparaison : `?sector=poste-centrale&vue=socle-emergence`, ajouter `&assise-emergence=avant`. Les arcades sont présentes dans les deux vues. La géométrie des terrasses et de l’escalier, et la hauteur du mur sur rue, restent à recouper.

### Émergence : raccord minéral entre l’aile et la tour

- L'[aérienne Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9), sans date de capture vérifiée, montre une aire claire entre l’aile (OSM 192839551), la tour (198990014) et la rue 1.031. Contrôle du tracé au zoom 19 avec les tuiles 256516/278923 à 256517/278924, en alignant les emprises OSM. Les deux bâtiments et la rue suffisent à identifier la zone ; le relief fin et les matériaux exacts n’en sont pas déductibles.
- La [photo d’ADA MBITA du 11 novembre 2020](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) montre les terrasses claires au pied du complexe sous un angle différent. Le [dossier CNPS pp. 12 et 17](https://www.cnps.cm/images/icnps/I-CNPS_SPECIAL_IMMOBILIER.pdf#page=17) et l’[archive CNPS de l’inauguration, pp. 22–24 (2014)](https://www.cnps.cm/images/icnps/icnps14.pdf#page=22) recoupent l’existence de niveaux en terrasse ; ni la hauteur du palier ni le raccord exact de l’escalier ne sont vérifiés.
- Le nouveau dallage est une approximation de teinte sur le terrain existant, bornée à l’aire visible de l’aérienne. Il respecte les surfaces et obstacles existants et exclut les bandes plantées. Aucun escalier, niveau surélevé, portail, accès ou nouveau passage n’a été ajouté. Ni la chaussée ni les collisions ne changent.
- Comparaison : `?sector=poste-centrale&vue=terrasse-emergence`, ajouter `&terrasse-emergence=avant`. La comparaison du jeu se fait à caméra fixe, depuis un point haut au-dessus de la rue 1.031. Ne pas confondre ce point avec celui de la photo de 2020.

### Émergence : lecture du dallage et limite des preuves

- Une [vue rapprochée du restaurant Le Premium](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/11/66/2f/70/le-restaurant-vue-de.jpg?h=500&s=1&w=900), non datée, montre des carreaux carrés clairs ponctués de carreaux chauds peu nombreux, un seuil devant des vitrages à montants bronze et une frise. La [vue d’ADA MBITA de novembre 2020](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) recoupe la frise du complexe depuis la place, mais ne permet pas de localiser au mètre l’angle vu de près. Référence Le Premium liée, non reproduite, et pas de copie des motifs de la frise.
- Sur la seule surface de terrasse déjà recoupée avec l’aérienne Esri, le jeu remplace les pavés uniformément ocre par une interprétation du damier minéral clair. Les carreaux chauds ne sont pas un relevé de leur disposition. Les limites, hauteurs, sols de rue, passages et collisions sont inchangés. Ne pas transférer la petite marche du restaurant, dont l’emplacement précis n’est pas établi. Le retour côté place et la liaison de l’escalier au trottoir restent à documenter.
- Pour isoler le matériau : `?sector=poste-centrale&vue=terrasse-emergence` avec et sans `&carreaux-emergence=avant`. Dans les deux cas, le raccord de sol du lot précédent demeure présent.

### Camtel : écran sur colonne et affiche verticale

- Dans la [photo de Tchoumegni du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg), l’écran sombre à cadre gris et la face verticale verte se détachent devant le raccord entre l’aile Blue et la tour CAA. Le [pan de 2017 de Frederic PAPY](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_2.jpg) précise la direction du boulevard mais ne documente pas cet équipement récent. L’aérienne Esri sert à distinguer chaussée et accotement, pas à dater ou mesurer le panneau.
- Le prototype remplace l’ancien panneau « Mobilité » générique de ce secteur par une silhouette à deux faces avec colonne grise et graphisme original. L’implantation côté bâtiments, le gabarit et l’orientation sont des estimations ; aucun visuel publicitaire d’origine n’est reproduit. Le choix du support exclut chaussée, trottoir modélisé et volumes occupés. Le panneau ne modifie ni le réseau routier ni le passage piéton de la rue 3.010, et ne touche pas à la bâche Blue.
- Comparer `?sector=poste-centrale&vue=photo` à `&ecran-camtel=avant` avec la même caméra de jeu. L’angle de la photo reste indicatif.
- Le [reportage du MINHDU sur la visite du 23 juin 2026](https://www.minhdu.gov.cm/engagement-public-resultats-concrets-letat-et-ses-partenaires-en-action-pour-la-mobilite-urbaine-dans-la-ville-de-yaounde/) atteste des interventions derrière la Trésorerie. La série illustre plusieurs quartiers sans localiser précisément chaque image ; aucun changement de tracé, d’arrêt ou de revêtement n’en a été déduit autour de la Poste.

### CAA : impostes à pointe sur les arcades du boulevard

- La [photo de l’inauguration du 24 août 2022](https://actucameroun.com/2022/08/24/dion-ngute-inaugure-ce-mercredi-le-siege-du-fonds-autonome-pour-le-compte-de-paul-biya/) montre le parement clair en panneaux et les ouvertures à sommet pointu au-dessus de l’entrée. La [vue réelle de Bile rene du 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Caisse_Autonome_d%27Amortissement,_Yaounde.jpg) laisse voir la même forme sous l’auvent sur plusieurs travées, malgré les véhicules. Les tapis de cérémonie et le profil précis des marches ne sont pas repris.
- Les impostes et leurs retours d’ombre reprennent ce profil sur le bord frontal déjà cartographié ; les espacements du prototype et les joints sont des approximations. Le sol, la hauteur du toit, les appuis et les collisions ne changent pas. Le passage est conservé sous les ouvertures. Comparaison à caméra fixe : `?sector=poste-centrale&vue=galerie-caa`, ajouter `&arcades-caa=avant` pour retrouver le bandeau droit.
- L’existence du retour côté Hilton et de la rampe est recoupée par [deux dossiers CAA, 2023 p. 53](https://pridesoft.armp.cm/_lib/file/doc/0903/2023/02/09/CAA/DAO%2001829%20CAA.pdf#page=53) et [2025 p. 80](https://pridesoft.armp.cm/_lib/file/doc/0903/2025/02/04/CAA/DAO%2000038%20CAA.pdf#page=80). Aucun des deux ne permet de dessiner leur géométrie à partir de ces pages ; les arcades n’ont donc pas été prolongées derrière le coin.

### Camtel : silhouette du mât depuis le rond-point

- Le [cliché géolocalisé de Gilles van Leeuwen du 27 septembre 2018](https://commons.wikimedia.org/wiki/File:Yaounde_Centre_Ville.jpg) montre le mât en treillis au-dessus de Camtel, façade brique et claire au premier plan. La [vue de Tchoumegni du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg) confirme la silhouette rouge et claire au-dessus de l’aile Blue. Les deux photos ne donnent pas sa hauteur exacte, ni le détail de ses équipements.
- Le mât très court du prototype devient une structure ajourée sur la seule emprise du toit. Il s’agit d’un repère architectural stylisé ; aucune plaque de toit, limite de bâtiment, chaussée ou collision modifiée. Comparer à caméra fixe via `?sector=poste-centrale&vue=photo` et ajouter `&mat-camtel=avant`.

### CAA : bande vitrée au pied du pilier d’angle

- La [vue de Bile rene du 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Caisse_Autonome_d%27Amortissement,_Yaounde.jpg), CC BY-SA 4.0, rend lisible la rangée de vitrages étroits séparés par des montants clairs entre le pilier CAA et la couverture basse. La [vue publiée par Cameroon Tribune en août 2025](https://www.cameroon-tribune.cm/article.html/72069/fr.html/details_2) montre l’autre orientation, la corniche claire et le bandeau sombre au même niveau, sans permettre de compter toutes les divisions.
- Le bandeau uniforme de l’angle est segmenté et encadré par deux minces liserés clairs ; nombre et largeurs des vitrages restent des estimations. Cette intervention n’ajoute ni surface au sol, ni marche, ni rampe. Comparer à caméra fixe : `?sector=poste-centrale&vue=caa` avec ou sans `&bandeau-caa=avant`.
- Le retour de galerie côté Hilton reste masqué derrière la pente et les palmiers dans ces images. [La presse de 2022](https://www.afrik.com/cameroun-la-caisse-d-autonomie-d-amortissement-a-son-immeuble-siege-a-yaounde) distingue l’accès principal sur le boulevard de l’entrée arrière entre Hilton et Camtel ; la rampe attestée par le dossier CAA p. 80 concerne le porche principal, et n’est pas assimilée à la voie arrière.

### Camtel : lettrage clair sur les deux pans du toit

- Le [cliché de Tchoumegni du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg), CC BY-SA 4.0, montre deux lettrages clairs en relief et un repère bleu au-dessus du coin brique. Le [cliché géolocalisé de Gilles van Leeuwen du 27 septembre 2018](https://commons.wikimedia.org/wiki/File:Yaounde_Centre_Ville.jpg), pris depuis un autre axe, corrobore la silhouette des lettres et leur hauteur relative au mât. Les proportions, la typographie et les fixations restent stylisées.
- Deux enseignes non lumineuses sont posées en retrait sur les arêtes orientées vers la place, à la hauteur du toit existant. Le mât, les emprises, les sols et les collisions ne bougent pas. Comparer à caméra fixe via `?sector=poste-centrale&vue=photo` et ajouter `&enseigne-camtel=avant`.
- Écarter la photo [« Circulation au camtel » de juin 2026](https://commons.wikimedia.org/wiki/File:Circulation_au_camtel.jpg) pour le raccord piéton Rue 3.010 : l’appareil était géolocalisé à 3,851442 N, 11,553831 E, hors du carrefour. L’état actuel de ce retour reste à documenter.

### Poste PTT : deux baies sous l’auvent, mur plein au milieu

- La [photo de Jean-Paul Mbia publiée en décembre 2024](https://afrique.le360.ma/societe/cameroun-la-capitale-politique-yaounde-a-135-ans_GLIVI3R3OVHRJLKOQ2FHK5WZPY/) montre deux grandes ouvertures distinctes sous les lettres PTT, un pan de carrelage clair au milieu et des bandes bleu-gris horizontales sur les montants. La [vue de Cameroon Tribune publiée en octobre 2020](https://www.cameroon-tribune.cm/article.html/35604/fr.html/boites-postales-un-service-en-quete-dattractivite) confirme cette composition de plus près. Les dates précises de prise de vue ne sont pas établies ; voir les liens, images de presse non embarquées.
- Le prototype remplace ses trois fausses portes par deux baies et conserve le milieu plein. Gabarit, seuil, perron, poteaux, surface du parvis et collisions sont inchangés. Aucun accès intérieur n’est ajouté. Comparer à caméra fixe via `?sector=poste-centrale&vue=poste` et ajouter `&entree-ptt=avant`.
- La [photo de Bile rene du 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Avenue_Kennedy,_Yaounde.jpg) documente une rive commerciale de Kennedy, non le départ exact de la bretelle depuis le carrefour : garder comme piste pour la phase des rues, sans en déduire le profil de la Rue 3.007.

### Poste PTT : raccord architectural entre l’auvent et le perron

- Les [deux angles publiés par Le360 Afrique en décembre 2024](https://afrique.le360.ma/societe/cameroun-la-capitale-politique-yaounde-a-135-ans_GLIVI3R3OVHRJLKOQ2FHK5WZPY/) et la [photo frontale publiée par Cameroon Tribune en octobre 2020](https://www.cameroon-tribune.cm/article.html/35604/fr.html/boites-postales-un-service-en-quete-dattractivite) montrent un rang de carreaux ocre sur le chant, des fûts clairs arrondis et des pieds ocre. Les clichés sont datés par leur publication, non par la prise de vue ; ils ne sont pas redistribués.
- Les quatre axes de poteau et le gabarit d’auvent restent inchangés ; leur finition et le profil arrondi sont recréés. Le carrelage et les cotes sont interprétés, pas relevés. Les deux baies, la volée, le sol et les collisions ne bougent pas. Comparer à caméra fixe via `?sector=poste-centrale&vue=poste` avec ou sans `&auvent-ptt=avant`.
- Les photos laissent deviner des rambardes et bordures, mais le trafic et les personnes masquent leur continuité et la retombée au trottoir. Ne pas prolonger de grille à travers l’entrée sans une vue dégagée du coin. La photo Commons [« Central Post Office-Yaounde.jpg »](https://commons.wikimedia.org/wiki/File:Central_Post_Office-Yaounde.jpg), 12 septembre 2025, est géolocalisée à 3,866744 N, 11,514628 E, hors du carrefour malgré son titre ; elle n’est pas utilisée pour ce raccord.

### Terre-plein principal : bande minérale et seconde bordure claire

- Deux vues réelles de [Bile rene, 27 novembre 2026 à 12 h 13](https://commons.wikimedia.org/wiki/File:Vue_Luminaire_publicitaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg) et [depuis un angle différent](https://commons.wikimedia.org/wiki/File:Luminaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg), CC BY-SA 4.0, montrent trois couches distinctes : bordure rouge et blanche côté route, bande minérale beige, bordure claire continue au pied du gazon. Le panneau temporaire du festival, Camtel et les mâts aident à reconnaître le même îlot ; ils ne sont pas ajoutés par ce lot. La [vue de Tchoumegni du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg) montre le même principe au premier plan, en partie masqué par les taxis.
- Le prototype reprend ce profil sur le seul arc exposé de l’îlot principal OSM `221836650`, côté est/sud-est, à partir de la bordure modélisée. Largeur, hauteur et raccords latéraux estimés, non mesurés. Pas d’extension aux autres îlots ni aux pans masqués. La chaussée, les limites au sol et les collisions ne bougent pas. La photo ne suffit pas à affirmer que la bande est accessible depuis toutes ses extrémités, ni à déplacer la traversée.
- Comparaison à caméra de jeu fixe : `?sector=poste-centrale&vue=photo`, ajouter `&rive-ilot=avant` pour retrouver le profil simple. Le cadrage photo n’est pas un relevé de caméra ; comparer la succession des matériaux plutôt que les positions des voitures.

### Terre-plein : panneaux directionnels près de la pointe

- Les [vues rapprochée](https://commons.wikimedia.org/wiki/File:Vue_Luminaire_publicitaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg), [large](https://commons.wikimedia.org/wiki/File:Luminaire_publicitaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde_1.jpg) et [oblique](https://commons.wikimedia.org/wiki/File:Luminaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg) de Bile rene du 27 novembre 2026 montrent le même groupe au bout de l’îlot : disque bleu à flèche blanche sur un mât fin distinct, et plaques claires « Ambassade de France », « P.T.T. » et « Centre commercial ». Le fond Camtel/CAA, puis l’autre rive, recoupent la pointe ; le mètre exact, l’orientation et la cote des mâts ne sont pas établis. La plaque verte partiellement masquée et l’enseigne temporaire du festival ne sont pas reproduites.
- Les symboles et textes sont redessinés sans texture photographique. Implantation approximative sur le seul îlot OSM 221836650, hors voie, trottoir et points de jeu. Aucun changement de circulation, de sol, de traversée ou de collisions. Comparaison à caméra fixe : `?sector=poste-centrale&vue=panneaux-ilot` et ajouter `&panneaux-ilot=avant`.
- Autres angles vérifiés sans extrapolation : les deux clichés de Sid MBOGNI [23 décembre 2019](https://www.shutterstock.com/image-photo/centre-cameroun-december-23-2019-colonel-2363344853) et [janvier 2020](https://www.shutterstock.com/image-photo/central-region-cameroon-january-2020-colonel-1619008483), bien que légendés « vue arrière sur la Poste », montrent surtout le monument Leclerc–Éboué et la place en contrebas ; ils ne documentent pas la façade arrière PTT. La [vue aérienne Pexels du 15 juin 2023](https://www.pexels.com/fr-fr/photo/circulation-trafic-monument-paysage-urbain-17290982/) montre un autre rond-point ovale à cinq branches, pas les emprises de la Poste ; ne pas en importer les traversées.

### Terre-plein sud-ouest : première rive le long des voies centrales

- Derrière les panneaux au premier plan, la [photo oblique de Bile rene du 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Luminaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg) laisse voir une autre bordure claire et une bande minérale devant la pelouse, de l’autre côté d’une chaussée. Le socle Camtel à droite et la pointe avec les plaques directionnelles aident à orienter le regard. L’[aperçu aérien BlackBoxGuild](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ) vers 16–22 s montre les deux espaces verts de part et d’autre des voies centrales ; sa date de prise de vue est inconnue. Le [cliché d’adambita publié le 9 mai 2025](https://www.jolixi.com/photo/15060/centre-ville-de-yaounde-vue-sur-la-circulation-au-rond-point-hilton-avec-la-caa-en-arriere-plan) recoupe la séparation des bordures basses et des pelouses près du boulevard, mais n’est pas utilisé pour mesurer un bord.
- Première passe limitée au bord rectiligne de l’îlot OSM 583753616, entre les deux pointes. Reprise de la bordure intérieure claire et d’un mince ruban minéral estimé, pas du profil entier entre la pelouse et le goudron. Pas d’ajout de bordure rouge à l’emplacement exact de la voie, ni d’hypothèse sur les retours, la clôture ou un franchissement piéton. La chaussée, les collisions et la rive 221836650 ne changent pas. Comparaison : `?sector=poste-centrale&vue=rive-opposee`, ajouter `&rive-opposee=avant` pour retrouver le sol précédent.
- L’aperçu aérien montre aussi un ouvrage circulaire bleu et plusieurs niveaux au pied de la tour Émergence, côté grande voie. Sa date, son usage et son état actuel restent à recouper avant de le reproduire. La [photo du 15 février 2020 de Sid MBOGNI](https://www.shutterstock.com/image-photo/centrecameroon-15022020-view-on-old-building-1654361602) montre bien la Poste et la tour cuivrée dans le même cadre, mais reste une vue de la façade PTT depuis le carrefour, pas du raccord arrière. Aucun aperçu commercial n’est embarqué.

### Émergence : encadrement du volume cuivré de l’aile basse

- Le [cliché d’ADA MBITA du 11 novembre 2020](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg), CC BY-SA 4.0, et le [dossier immobilier de la CNPS, p. 12](https://www.cnps.cm/images/icnps/I-CNPS_SPECIAL_IMMOBILIER.pdf#page=12) montrent la grande baie cuivrée dans un cadre profond et sombre et des joints horizontaux dans les panneaux de l’angle. La [vue d’inauguration CNPS, p. 22](https://www.cnps.cm/images/icnps/icnps14.pdf#page=22) recoupe la silhouette de l’aile face à la place, à une date antérieure. Les mesures de profondeur et les espacements de joints ne sont pas relevés. Aucun extrait CNPS n’est redistribué.
- Le cadre en léger relief et les joints sont limités aux deux faces photographiées du plus bas volume, sans changer l’emprise, la toiture, les vitrages supérieurs, les niveaux ou les collisions. Comparaison à caméra de jeu fixe : `?sector=poste-centrale&vue=aile-emergence` avec ou sans `&aile-emergence=avant`.
- Les photos confirment plusieurs niveaux au pied de la tour et du volume bas, mais les personnes, véhicules et plantations masquent les seuils. Elles ne suffisent pas à fixer les marches, la connexion au boulevard, ni l’état actuel de l’ouvrage circulaire bleu. Les photos du dossier [Yaoundé Cœur de Ville, magazine CUY d’août 2025, p. 14](https://yaounde.cm/wp-content/uploads/2025/09/CUY-Magazine-07-Special-web.pdf#page=14) documentent Elig-Effa et Mvan, pas le carrefour de la Poste.

### Cathédrale Notre-Dame-des-Victoires : repère vers le débouché nord-est

- La [photo de Tchoumegni du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg) et la [photo de Franck Amana du 16 août 2023](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9.jpg) montrent les mêmes deux pylônes ajourés, les pans de toit très pentus, les trois vitraux et le petit auvent sous la grande façade. La [vue de 2013](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_Notre_Dame_des_Victoires_de_Yaound%C3%A9.JPG) recoupe les volumes, mais pas les couleurs actuelles. La vue aérienne Esri World Imagery (zoom 19, tuiles 278922–23/256512–14, date d’acquisition inconnue) confirme la position du pignon et les pieds des pylônes, distincts de l’emprise OSM 188702599.
- Le bloc générique est remplacé par le pignon, le toit, les vitraux et les deux pylônes sur leurs bases estimées. Les faces non documentées restent simples. L’emprise principale ne change pas ; seuls les pieds minces des pylônes ont des collisions sur le parvis, hors voie. Ni marches, ni grille, ni carrefour ni traversée de la cathédrale ne sont annoncés comme reconstruits. Il s’agit du repère en bout de vue, pas d’un corridor terminé.
- Comparaison à caméra de jeu fixe : `?sector=poste-centrale&vue=cathedrale` et ajouter `&cathedrale=avant`. Comparer la silhouette et la façade ; prise de vue réelle et caméra de jeu ne coïncident pas exactement.
- Le cliché [Campost Yaoundé](https://commons.wikimedia.org/wiki/File:Campost_Yaound%C3%A9.jpg) affiche « Yaoundé-Épargne » : ne pas appliquer sa façade jaune à l’arrière PTT sans localisation. [Rue essomba many ewondo](https://commons.wikimedia.org/wiki/File:Rue_essomba_many_ewondo.jpg) montre une plaque, pas le profil de la chaussée ni le débouché sur la Poste.

### Cathédrale : volée piétonne et raccord bas

- La [vue de Tchoumegni du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg), le [cliché frontal de Franck Amana du 16 août 2023](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9.jpg) et la [vue de 2013](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_Notre_Dame_des_Victoires_de_Yaound%C3%A9.JPG) montrent une large volée en pierre sombre devant l’entrée sous auvent. Les pylônes sont les repères latéraux ; la clôture récente masque le raccord exact au trottoir. La bande rouge de certaines vues n’est pas reproduite comme sol permanent. La fiche Commons « Notre-Dame-des-Victoires Church.jpg » de Hayden Soloviev montre un autre édifice, au Québec, et a été écartée.
- Reprise du seuil au pied de la volée, avec des marches portantes et un court raccord minéral au terrain. La volée suit le début et la fin du chemin OSM 188702648 (highway=steps). Les hauteurs dépendent du relief du jeu ; la largeur et le nombre de marches restent estimés. La chaussée reste inchangée. Porte, grille, raccord au trottoir et reste du parvis non reproduits dans ce lot.
- Comparaison à caméra fixe : `?sector=poste-centrale&vue=cathedrale` et ajouter `&escalier-cathedrale=avant`. L’option `&cathedrale=avant` rétablit le bloc précédent et ne constitue pas un comparatif isolé du sol.

### Cathédrale : auvent cintré et sol du seuil

- La [photo aérienne de Simbanematick du 1er mai 2020](https://commons.wikimedia.org/wiki/File:La_Cathedrale_de_Yaounde-Vue_du_ciel-Simbanematick.jpg) montre clairement le bord courbe de l’auvent sur quatre fûts et les petits carreaux chauds au seuil des portes. La [vue de janvier 2026](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg) confirme la courbe et les piliers depuis la rue mais pas toutes les teintes des carreaux. La [vue d’août 2023](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9.jpg) montre les pieds bordeaux sous les fûts clairs. Ne pas imiter le matériel de chantier visible en 2020.
- L’auvent auparavant rectiligne est arrondi et le dallage limité au palier haut. Axes des quatre fûts, niveaux, marches et collisions conservés. Le parvis bas, la grille de rue et la liaison au trottoir restent hors de ce lot. Comparaison à caméra fixe : `?sector=poste-centrale&vue=cathedrale-seuil`, avec ou sans `&seuil-cathedrale=avant`.

### Cathédrale : palier entre les deux volées

- La [vue aérienne de Simbanematick, 1er mai 2020](https://commons.wikimedia.org/wiki/File:La_Cathedrale_de_Yaounde-Vue_du_ciel-Simbanematick.jpg) distingue les quelques marches sous l’auvent, puis une large plateforme sombre avec un axe de pavés plus clair, et enfin la volée basse. La [vue depuis la rue, Tchoumegni, 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg) montre les lignes de rupture et l’axe central derrière la grille. Elle ne permet pas de retrouver la profondeur ou le revêtement exact du palier. Le pavage de l’axe interprète le cliché de 2020 ; ni voitures à l’arrêt ni équipement temporaire ne sont reproduits.
- La volée continue a été scindée pour restituer cette plateforme. La largeur reste celle du passage modélisé ; la longueur du palier est estimée à quatre mètres, pas mesurée sur place. L’altitude du seuil, le raccord inférieur et la chaussée ne changent pas. Le palier est praticable à pied et la géométrie des marches sert aussi d’appui au joueur. Les marches sont recalculées d’après le relief du jeu, sans prétendre au nombre réel de marches.
- Comparaison à caméra de jeu fixe : `?sector=poste-centrale&vue=cathedrale-parvis`, ajouter `&parvis-cathedrale=avant` pour retrouver la volée continue. Le cadrage aérien réel n’est pas une projection métrique. Le portail, la bordure du trottoir derrière la grille et le reste du parvis inférieur ne sont pas validés.

### Cathédrale : mur bleu de la terrasse ouest, côté Kennedy

- La [photo 200 d’Éliane Eock, 25 juin 2014, p. 644](https://publication-theses.unistra.fr/public/theses_doctorat/2016/eock_eliane_2016_ED519.pdf#page=644), et la [vue de Tchoumegni du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg) montrent le même front bleu à pilastres clairs, à gauche de la volée, sous la terrasse de l’oratoire. L’[angle aérien de Simbanematick du 1er mai 2020](https://commons.wikimedia.org/wiki/File:Cathedrale_de_Yaounde-_du_ciel-Simbanematick.jpg) montre le sol clair au-dessus, la séparation avec l’escalier et la végétation devant la façade. Il sert à distinguer le mur de la grille sur rue. La vue Esri au zoom 19 (date inconnue) aide à estimer le tracé ; ni hauteur ni longueur ne sont des relevés.
- Seul le front visible est repris : mur, couronnement et pilastres clairs, avec une collision limitée à sa propre emprise. Le kit ne ferme aucun des accès non documentés et ne transforme pas le parvis bas en dalle. Sol de l’oratoire, grille au pied des marches et liaison au trottoir restent à vérifier. La photo de thèse est liée, non reproduite.
- Comparaison à caméra fixe : `?sector=poste-centrale&vue=cathedrale-mur-ouest`, ajouter `&mur-ouest=avant`. Les emprises de l’escalier et des voies voisines ne changent pas.

### Cathédrale : couvertures et jours du transept

- La [vue aérienne de Simbanematick du 1er mai 2020](https://commons.wikimedia.org/wiki/File:Cathedrale_de_Yaounde-_du_ciel-Simbanematick.jpg) montre les deux toitures transversales en tuiles qui rejoignent le toit principal. [Tchoumegni, 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg), côté est, et la [photo 200 d’Éliane Eock, 25 juin 2014, p. 644](https://publication-theses.unistra.fr/public/theses_doctorat/2016/eock_eliane_2016_ED519.pdf#page=644), côté ouest, recoupent les pignons et la série de jours verticaux sous le débord de toit. Les hauteurs, le nombre des ouvertures et les débords sont estimés.
- Les deux pignons sont élevés sur les deux saillies déjà présentes dans l’emprise OSM 188702599, auparavant traitées comme des toitures basses. Seuls la couverture et le haut des murs changent ; ni entrée latérale ni revêtement de rue ajouté. Comparer à caméra fixe depuis Vogt avec `?sector=poste-centrale&vue=cathedrale-transept`, ajouter `&transept=avant` pour retrouver le volume antérieur.
- Le retour de la galerie CAA côté Hilton reste attesté par le [descriptif CAA, p. 80](https://pridesoft.armp.cm/_lib/file/doc/0903/2025/02/04/CAA/DAO%2000038%20CAA.pdf#page=80). La [publication du MINFI, p. 33](https://minfi.gov.cm/wp-content/uploads/2023/09/Les_Dossiers_du_MINFI_2022_2023.pdf#page=33) et le [catalogue Pan-African PMC, p. 48](https://www.pan-african-pmc.africa/wp-content/uploads/2022/11/Catalogue-4th-Edition-Pan-African-PMC-Web.pdf#page=48) documentent la façade principale : aucun des deux ne permet de fixer le retour, le pied de la rampe et les revêtements côté Hilton.

### Poste PTT : deux sections de garde-corps latéraux

- La [vue frontale publiée par Meyomessala International en février 2023](https://www.meyomessalainternational.com/societe/transport-routier-au-cameroun-les-nouveaux-tarifs-officialises-par-le-gouvernement/) montre les garde-corps métalliques sur les côtés du perron, derrière les garde-corps de chaussée. La [vue large de Jean-Paul Mbia publiée en décembre 2024](https://afrique.le360.ma/societe/cameroun-la-capitale-politique-yaounde-a-135-ans_GLIVI3R3OVHRJLKOQ2FHK5WZPY/) distingue le côté Émergence et l’accès central. Dates de publication seulement. La circulation masque les extrémités, la hauteur du soubassement et les raccordements côté rue 3.007.
- Deux sections courtes de la rambarde du perron sont reprises sur les côtés de la montée, sans prolonger les barrières de chaussée ni fermer le passage de 10,8 m du jeu. Recul, profil des lisses et niveaux de fixation sont estimés ; ni muret ni clôture continus déduits. La chaussée, le trottoir, les marches et le plan de circulation ne changent pas.
- Comparaison à caméra fixe : `?sector=poste-centrale&vue=perron-ptt`, ajouter `&rambardes-ptt=avant`. Les clichés de presse sont liés, non distribués.
- Au Hilton, le [cliché de Bile rene du 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Hilton_Hotel_Yaounde.jpg) documente la façade de l’hôtel, mais le repère OSM est à environ 690 m de l’origine du secteur. Garder cette référence pour le futur corridor du boulevard, sans confondre l’entrée de l’hôtel avec le retour immédiat de la CAA.

### Terre-plein principal : raccord au bout de la rive côté panneaux

- Le [cadrage rapproché de Bile rene le 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Vue_Luminaire_publicitaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg), CC BY-SA 4.0, et son [angle oblique à la même date](https://commons.wikimedia.org/wiki/File:Luminaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg) permettent de suivre la bande minérale et la bordure claire jusqu’à la pointe visible sous les panneaux. Le retour derrière la pointe, côté voies centrales, n’est pas montré. Le mobilier événementiel n’est pas inclus.
- La bande rejoint la portion précédente sur le bord extérieur du terre-plein 221836650. Le rendu suit le bord de l’asphalte déjà modélisé et s’arrête si la voie rencontrée change ou si le raccord n’est pas dégagé. Aucune modification du domaine roulant, aucun franchissement ajouté et aucun prolongement sur la troisième rive. La largeur reste une estimation.
- Comparaison à caméra fixe : `?sector=poste-centrale&vue=pointe-ilot`, ajouter `&pointe-ilot=avant` pour voir seulement la rive précédente.
- L’[article de L’Étudiant, p. 5, publié en août 2025](https://www.journaletudiant.com/wp-content/uploads/2025/08/LETUDIANT_N%C2%B0239_du_Mercredi_06_Aout_20251.pdf#page=5) montre à gauche des feux près d’Émergence et une flèche directionnelle à part. La photo à droite n’est pas géolocalisée par la page ; ni les phases de feux ni un emplacement plus précis ne sont déduits.


## 13 décembre 2026 : galerie de l’étage PTT côté Émergence

- L’[aperçu photographique de Franck Amana](https://app.newsstand-online.com/photos/16), prise de vue non datée, montre quatre poteaux bleus devant le fond de la galerie, une grille latérale en retrait et une dalle claire qui fait saillie. La [vue de rue de Jean-Paul Mbia publiée par Le360 Afrique en décembre 2024](https://afrique.le360.ma/societe/cameroun-la-capitale-politique-yaounde-a-135-ans_GLIVI3R3OVHRJLKOQ2FHK5WZPY/) confirme le débord et la dissociation des poteaux et du fond. Aucun visuel commercial n'est inclus dans le jeu.
- La galerie est désormais représentée par un débord et des poteaux en avant du fond, plutôt que par une rangée répétitive de petites fenêtres. Les dimensions sont estimées, l'étage reste un décor extérieur et seule l’aile visible côté Émergence change. La face opposée et le raccord arrière restent à documenter. L’emprise, le parvis, le perron et la chaussée ne changent pas.
- Même cadrage dans le jeu : `/?sector=poste-centrale&vue=galerie-ptt` ; ajouter `&galerie-ptt=avant` pour retrouver l’ancienne galerie. `F8` restaure la marche.


## 13 décembre 2026 : deux toits bas de la Poste

- La [vue de rue publiée par Meyomessala International en février 2023](https://www.meyomessalainternational.com/societe/transport-routier-au-cameroun-les-nouveaux-tarifs-officialises-par-le-gouvernement/) montre des toits pâles derrière la ligne de faîtage de la façade. L’[angle de Franck Amana, non daté](https://app.newsstand-online.com/photos/16) en distingue un autre pan à gauche. La mosaïque Esri World Imagery, zoom 19, lignes 256516–256517 et colonnes 278921–278922 (date de prise de vue non vérifiée), sépare les deux toitures à quatre pans et leurs faîtages, sur des ailes d’orientations différentes.
- Reprise des deux toitures les plus clairement délimitées, à l’intérieur de l’[emprise OSM 192838410](https://www.openstreetmap.org/way/192838410). La hauteur et la teinte sont des estimations. Les images ne permettent pas de caler précisément le relief central ni les mâts et paraboles ; ils ne sont pas reproduits dans cette passe, et l’arrière à hauteur de trottoir reste non validé. Aucune image n’est intégrée aux assets.
- Comparaison depuis un point de vue surélevé : `/?sector=poste-centrale&vue=toits-ptt` ; ajouter `&toits-ptt=avant` pour retrouver le toit plat avec le même cadrage. La chaussée, le sol jouable et l’entrée ne changent pas.


## 13 décembre 2026 : porche de la tour Camtel

- La [photo publiée par Camtel le 23 septembre 2022](https://twitter.com/Camtelonline/status/1573288242128060419) montre le bandeau carrelé clair traversé d’un filet brun, le mot « camtel », les poteaux et le fond vitré. La [vue élevée publiée par Jeune Afrique en mars 2020](https://www.jeuneafrique.com/mag/913893/economie-entreprises/face-aux-geants-mtn-et-orange-camtel-avance-ses-pions/) situe le porche au pied de la tour, distinct de l’aile basse et du bâtiment de la CAA encore en chantier sur cette image. La vue Esri z19 (colonne 278920 et rangée 256515 ; date non vérifiée) recoupe les pans coupés.
- L’[emprise OSM 192838342](https://www.openstreetmap.org/way/192838342) englobait le porche, que le jeu prolongeait jusqu’au toit. Seule la tour est désormais extrudée à cette hauteur. Le porche, son bandeau et ses poteaux sont rendus en dessous ; l’enseigne supérieure du même côté recule sur le bord de la tour. Hauteurs et largeurs interprétées, aucune photo réutilisée comme texture.
- Le seuil et le parvis visibles sur les photos n’ont pas été reconstruits ; l’intérieur reste fermé et l’emprise jouable ne change pas. Pas de modification de la rampe CAA, de la rue 3.010 ni du raccord de trottoir. Comparer `/?sector=poste-centrale&vue=porche-camtel` au même cadrage avec `&porche-camtel=avant`.


## 13 décembre 2026 : sol du parvis de la tour Camtel

- La [vue élevée publiée par Jeune Afrique en mars 2020](https://www.jeuneafrique.com/mag/913893/economie-entreprises/face-aux-geants-mtn-et-orange-camtel-avance-ses-pions/) situe le parvis dallé sous le porche, avec un cadre carré plus sombre et des bandes plantées. La [vue publiée par Camtel le 23 septembre 2022](https://twitter.com/Camtelonline/status/1573288242128060419) confirme les dalles claires et les filets sombres au seuil. L’aérienne Esri z19 (ligne 256515, colonne 278920 et tuile sud adjacente, date non vérifiée) permet de tracer la zone minérale irrégulière et deux cadres au sol, sans déduire le matériau exact. Ces références ne certifient pas l’état actuel de chaque détail.
- Les dalles suivent le relief existant et s’arrêtent devant les découpes plantées. Les triangles qui touchent un bâtiment, une chaussée ou un trottoir existant sont écartés. Le sol de jeu, la circulation et les accès ne sont pas modifiés ; pas d’objet ajouté au centre des cadres. Le bord exact de rue 3.010, le seuil et ses éventuelles marches restent à documenter.
- Même cadrage surélevé : `/?sector=poste-centrale&vue=parvis-tour-camtel` ; ajouter `&parvis-tour-camtel=avant` pour voir le sol précédent. Le porche reste visible dans les deux états.


## 13 décembre 2026 : bandes plantées du parvis de la tour Camtel

- La [vue élevée publiée par Jeune Afrique en mars 2020](https://www.jeuneafrique.com/mag/913893/economie-entreprises/face-aux-geants-mtn-et-orange-camtel-avance-ses-pions/) montre des bandes vertes et haies basses taillées autour du dallage. Les tuiles Esri z19 (rangées 256515–256516, colonnes 278920–278921 ; date non vérifiée) corroborent les découpes de trois poches. Aucun relevé précis de hauteur, d’essence ou d’état actuel.
- Trois zones de couverture végétale sur le relief, avec de courtes haies basses et continues, pas des boules. Elles ne recouvrent ni les dalles, ni le trottoir existant, ni la chaussée. Le grand arbre visible dans l’archive, l’objet au centre du carré, le seuil et la limite exacte près de la rue 3.010 sont hors de ce lot. Les haies restent du décor et ne modifient pas les collisions.
- Même cadrage surélevé : `/?sector=poste-centrale&vue=jardin-tour-camtel` ; ajouter `&jardin-tour-camtel=avant` pour retrouver le parvis déjà dallé sans les nouvelles bandes. Ajouter aussi `&parvis-tour-camtel=avant` pour retrouver le sol avant les deux lots.


## 14 décembre 2026 : dallage du seuil de la tour Camtel

- La [photo du 23 septembre 2022 publiée par Camtel](https://twitter.com/Camtelonline/status/1573288242128060419) montre la trame carrée beige et une bande sombre à l’approche du porche. La [vue élevée publiée par Jeune Afrique en mars 2020](https://www.jeuneafrique.com/mag/913893/economie-entreprises/face-aux-geants-mtn-et-orange-camtel-avance-ses-pions/) situe cette surface entre les poteaux et le parvis, mais ne permet pas de relever précisément le niveau ou la jonction.
- La plateforme existante reçoit seulement un revêtement géométrique de dalles et un filet sombre, dont les dimensions sont estimées. Aucune marche ou rampe n’est déduite des vues. Le parvis, la chaussée, les collisions et la hauteur d’appui restent inchangés. L’entrée reste un décor extérieur, pas un accès jouable.
- Même cadrage : `/?sector=poste-centrale&vue=seuil-tour-camtel` ; ajouter `&seuil-tour-camtel=avant` pour retrouver le socle sans dalles.

## 14 décembre 2026 : grille et plaque à droite de l’entrée de la Poste

- La [vue publiée par Cameroon Tribune en octobre 2020](https://www.cameroon-tribune.cm/article.html/35604/fr.html/boites-postales-un-service-en-quete-dattractivite) et celle [publiée par Meyomessala International en février 2023](https://www.meyomessalainternational.com/societe/transport-routier-au-cameroun-les-nouveaux-tarifs-officialises-par-le-gouvernement/) montrent une petite grille sombre au-dessus de l’auvent, à droite de « 1939 », et une plaque claire sur une nervure plus à droite. Les dates de prise de vue et les dimensions précises ne sont pas établies.
- Ajout des deux reliefs sur la façade existante. Pas de faux texte sur la plaque, de lampadaire à l’assise masquée ni de modification du perron, des trottoirs ou de la chaussée. Le retour derrière la Poste reste à vérifier. Les vues de la tour Camtel et le dossier CAA ne permettent toujours pas de tracer le raccord du parvis à la rue 3.010 ni le retour de la galerie CAA côté Hilton.
- Comparaison : `/?sector=poste-centrale&vue=facade-ptt-est` ; ajouter `&details-ptt-est=avant` pour retrouver la façade sans ces détails dans le même cadre. Photos liées, non intégrées aux assets.

## 14 décembre 2026 : deux plaques vertes sur le poteau de l’îlot

- Les [deux angles de Bile rene du 27 novembre 2026, vus de près](https://commons.wikimedia.org/wiki/File:Vue_Luminaire_publicitaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg) et [en oblique](https://commons.wikimedia.org/wiki/File:Luminaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg), lèvent l’ambiguïté sur les plaques vertes. « MAIRIE » est plus haute, entre « P. T. T. » et « CENTRE COMMERCIAL », et est presque de profil sur la première photo. « MINISTERE » se lit en bas sur l’autre angle ; la pointe ne peut pas être vérifiée complètement.
- Deux plaques distinctes sur le même support avec orientations estimées, sans modifier le poteau, son socle ni la bordure de l’îlot. La flèche de la plaque du bas n’est pas reproduite. Aucun texte recopié sur les dos non documentés, aucun motif temporaire du festival importé. Chaussée et collisions inchangées.
- Comparer `/?sector=poste-centrale&vue=panneaux-ilot` et le même plan avec `&panneaux-verts-ilot=avant`. La photo du signal tricolore publiée par *L’Étudiant*, août 2025, montre une autre zone, devant Émergence ; sa base et sa relation précise avec les voies doivent être recoupées avant de déplacer les feux du jeu.

## 14 décembre 2026 : frise basse d’Émergence côté Poste

- La [vue élevée et le dossier de la CNPS, p. 17](https://www.cnps.cm/images/icnps/I-CNPS_SPECIAL_IMMOBILIER.pdf#page=17) montrent le bord courbe d’un volume bas entre l’aile et la tour et identifient la mosaïque. [La vue de rue d’Ariel Nathan ADA MBITA du 11 novembre 2020](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg), reprise par la Royal Geographical Society, confirme que le bandeau bleu pâle est visible depuis la place. [La photo rapprochée du restaurant](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/11/66/2f/70/le-restaurant-vue-de.jpg?h=500&s=1&w=900) aide à distinguer les tons et la trame, pas à documenter tout le retour ou un accès au niveau de la rue. Dates des deux autres prises de vue non vérifiées.
- Le bord du bandeau et son chaperon sont interprétés à partir du bord visible sur Esri World Imagery z19, rangées 256516–256517 et colonnes 278922–278924. Motif géométrique original, pas une copie de la mosaïque figurative. Hauteur, profondeur et tracé restent estimés. Soubassement et vitrages placés en retrait derrière la frise d’après la vue rapprochée (retrait et proportions estimés). La collision suit uniquement le plan de vitrage ; ni le trottoir ni la chaussée ne changent. Pas de nouvelle entrée, d’escalier, de parking ou de volume intérieur jouable.
- Angle de comparaison : `/?sector=poste-centrale&vue=frise-emergence` ; ajouter `&frise-emergence=avant` pour retrouver le même cadre sans le bandeau.

### Émergence : deux niveaux en retrait au-dessus de la frise

- La [photo de rue d’ADA MBITA du 11 novembre 2020](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) montre les lignes de rive étagées entre les deux volumes cuivrés. L’[aérienne de la CNPS, p. 17](https://www.cnps.cm/images/icnps/I-CNPS_SPECIAL_IMMOBILIER.pdf#page=17) montre le débord clair. L’[aperçu vidéo aérien BlackBoxGuild](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ), entre 2 et 14 s, rend lisibles les deux bandeaux et les vitrages en retrait sous des angles changeants ; sa date de prise de vue est inconnue.
- Deux niveaux visibles, décalés vers l’arrière, remplacent le vide entre l’aile et la tour. Hauteurs, retraits et trame des vitrages estimés. Les niveaux ne sont pas déclarés accessibles : ni appuis de marche, ni chaussée, ni collisions ne sont modifiés. La vidéo localise un escalier large à gauche de l’ancien bassin et un second accès à droite ; leur pied, le seuil et leur état actuel doivent être calés avant de les ouvrir dans le jeu.
- Comparaison à cadrage fixe : `?sector=poste-centrale&vue=frise-emergence` avec ou sans `&gradins-emergence=avant`. La comparaison désactive seulement les deux niveaux, pas la frise précédente.

### Émergence : revêtement du parvis bas côté boulevard

- La [vidéo aérienne BlackBoxGuild](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ), surtout de 2 à 14 s, distingue la surface minérale devant l’aile basse de la chaussée sombre. L’imagerie Esri z19 (colonnes 278922–278923, rangées 256516–256517) recoupe la forme du parvis entre l’alignement de la rue et la frise. Dates de prise de vue inconnues. Sur la [photo d’ADA MBITA du 11 novembre 2020](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg), le même pied est partiellement masqué par les véhicules ; elle ne permet pas de vérifier les joints ni les dimensions.
- Sur la portion visible, remplacer la terre par une finition minérale claire et mate. La surface suit le relief existant et s’arrête devant les emprises déjà modélisées de la chaussée, du trottoir, des bâtiments et de la frise. Le grain et la teinte sont des estimations, pas une identification du revêtement exact. Ni le bassin, ni le pied des volées, ni la clôture, ni les hauteurs d’appui et collisions ne sont modifiés.
- Comparaison à cadrage fixe : `?sector=poste-centrale&vue=parvis-bas-emergence` avec ou sans `&parvis-bas-emergence=avant`.

### Émergence : bassin bas entre les deux accès

- Le [dossier CNPS de l’inauguration de 2014, p. 24](https://www.cnps.cm/images/icnps/icnps14.pdf#page=24) montre la finition bleue à côté de la volée. L’[aperçu vidéo aérien BlackBoxGuild](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ), vers 2–14 s, montre le rebord bas et la cuve ronde, entre la tour et l’escalier de l’aile basse. L’imagerie Esri z19 (colonne 278923, rangée 256517) recoupe l’arc du pied du parvis avec une ombre importante ; centre et dimensions estimés.
- Seul le bassin visible est modélisé, sans animation et sans présumer qu’il soit toujours en eau ou en service. Les emprises de sécurité excluent les trottoirs et la chaussée ; seule la cuve est bloquée, le passage à pied est conservé autour. L’escalier, ses deux raccords et le fonctionnement du site restent à confirmer.
- Comparaison à cadrage fixe : `?sector=poste-centrale&vue=bassin-emergence` avec ou sans `&bassin-emergence=avant`.

### Émergence : grande volée du parvis bas

- La [photo CNPS de 2014, p. 24](https://www.cnps.cm/images/icnps/icnps14.pdf#page=24) montre les joues pleines et beige rosé au bord du bassin. L’[orbite filmée BlackBoxGuild](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ), surtout de 5 à 12 s, distingue la large volée côté aile basse, à gauche du bassin dans la vue de rue, de l’accès plus étroit près de la tour. L’aérienne Esri z19 (col. 278923, rangée 256517) donne une implantation approximative, partiellement masquée par les ombres. Date de l’orbite et de l’aérienne inconnue ; la photo de rue du 11 novembre 2020 masque une partie du pied.
- La grande volée est rendue avec marches et joues pleines distinctes. Les dimensions, le nombre de marches et la cote haute ne sont pas un relevé. La volée reste décorative tant que le seuil haut et la clôture basse ne sont pas confirmés ; pas de second accès inventé. Aucune modification du relief, des appuis, des trottoirs ou de la chaussée.
- Cadre fixe : `?sector=poste-centrale&vue=vollee-emergence` ; ajouter `&vollee-emergence=avant&bassin-emergence=avant` pour voir l’espace avant ce lot. Les images de l’archive et de la vidéo sont liées, pas importées.

### Émergence : grille et bande piétonne côté boulevard

- La [photo du 11 novembre 2020 d’Ariel Nathan ADA MBITA](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) montre les piles maçonnées et la grille à barres devant l’aile basse. L’[orbite filmée BlackBoxGuild](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ), à 6–12 s, distingue la même ligne de clôture et une bande minérale entre la grille et l’asphalte. Tracé approximatif recoupé avec l’imagerie Esri z19 (colonnes 278922–278923, rangées 256516–256517) ; dates des prises de vue aériennes inconnues.
- Restitution de la portion devant l’aile basse : piles, barreaux et bande minérale drapée sur le terrain. La chaussée, les trottoirs déjà modélisés et les obstacles restent prioritaires. Tracé, couleur et largeur interprétés sans affirmer la nature exacte du revêtement ; interruptions du modèle pour éviter un obstacle, pas des portails confirmés. Pas de nouveau portail, de parking ni d’accès jouable à l’escalier. L’angle vers la tour et son entrée restent à documenter.
- Même cadrage : `?sector=poste-centrale&vue=bord-boulevard-emergence` ; ajouter `&bord-boulevard-emergence=avant` pour voir avant la grille et la bande. L’escalier et le bassin restent dans les deux vues.

### Poste centrale — ligne de toit et circulation du perron

La [photographie de Le360 Afrique](https://cloudfront-eu-central-1.images.arcpublishing.com/le360/JWIGTQ66WBEBLKPCSKNTDUY4DU.jpg) montre un mât fin à gauche, deux structures métalliques et deux paraboles à droite. Les emplacements et dimensions sont estimés depuis la rue. La couverture centrale reste à documenter.

Comparaison locale sur la même caméra avec `?sector=poste-centrale&vue=poste`. Ajouter `&silhouette-ptt=avant&trafic-ptt=avant` pour retrouver le rendu précédent. Le premier plan manquait de véhicules. Les départs privilégient aussi Rue 3.007 et les arcs proches de la place, à budget constant. Les passants longent les deux côtés du parvis. Leur densité et les proportions de taxis sont simulées, sans comptage réel. Les contrôles visuels sur ordinateur montrent encore un sol trop uniforme, une perspective différente et des abords moins fréquentés que sur la photographie.

## 15 décembre 2026 : baies sous l’aile basse d’Émergence

- La [photo du 11 novembre 2020 d’ADA MBITA](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) montre de vrais poteaux et des baies sombres, pas des fenêtres à fleur du socle. L’[orbite filmée sur le carrefour](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ), autour de 8–12 s, confirme la profondeur du dessous et le retour côté ouest. La date de la vidéo et la profondeur exacte restent inconnues.
- Les deux faces documentées de l’aile basse sont ouvertes visuellement, avec poteaux jusqu’au terrain, sous-face et fond en retrait. La silhouette, les façades non documentées, l’emprise cartographique et la collision du bâtiment ne changent pas. Pas d’entrée jouable ni de parking intérieur déduit de ces vues.
- Cadre fixe : `?sector=poste-centrale&vue=colonnade-emergence` ; ajouter `&colonnade-emergence=avant` pour retrouver le socle antérieur.

### Émergence : sol de l’angle devant les baies

- L’[orbite filmée](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ), surtout de 9 à 13 s, montre une surface minérale grise au pied des poteaux, entre le petit espace planté et les zones de circulation. La [vue d’ADA MBITA de novembre 2020](https://commons.wikimedia.org/wiki/File:Image_de_la_poste_centrale_de_Yaound%C3%A9.jpg) recoupe la position des voitures par rapport aux poteaux, mais masque une grande partie du sol. Le matériau exact, les bordures fines et la date de la vidéo ne sont pas établis.
- Remplacement de la terre sur une bande devant les deux faces visibles, et non dans toute la cour. La surface suit le terrain et cède la place aux chaussées, trottoirs existants, obstacles et appuis relevés. Ni places de stationnement ni accès aux baies supposés.
- Cadre fixe : `?sector=poste-centrale&vue=colonnade-emergence` ; ajouter `&colonnade-emergence=avant&sol-colonnade-emergence=avant` pour retrouver le socle et le sol précédents.

### Cathédrale : finitions de la volée inférieure (15 décembre 2026)

- [Vue de rue du 9 janvier 2026, Tchoumegni](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg) : la grande volée a un axe plus sombre et des petits blocs bruns visibles sur les côtés. Les grilles et les véhicules masquent une partie du pied.
- [Vue aérienne de 2020, Simbanematick](https://commons.wikimedia.org/wiki/File:Cathedrale_de_Yaounde-_du_ciel-Simbanematick.jpg) : confirme l’axe et les deux parties de l’escalier, pas la nature du revêtement sombre vu en 2026. Teintes, largeur et joints modélisés à l’estime ; aucune supposition sur la présence d’un tapis permanent.
- Comparaison à cadrage constant : `?sector=poste-centrale&vue=cathedrale` et ajouter `&marches-pierre=avant`. Contremarches visuelles seulement : la pente, les supports de marche, les colliders et le raccord inférieur ne changent pas. La grille du bas et ses accès restent à recouper.

### Poste centrale — vue depuis la rue, 15 décembre

La [photo de rue publiée par Le360 Afrique](https://cloudfront-eu-central-1.images.arcpublishing.com/le360/JWIGTQ66WBEBLKPCSKNTDUY4DU.jpg) sert de référence pour la teinte chaude de la chaussée, les traces sous la corniche, le lampadaire à droite et les groupes au pied des ailes. La position du mât, les conversations et les horaires sont des estimations pour le jeu. La photo ne permet pas de confirmer la fréquentation actuelle ni la hauteur du soubassement.

- Ouvrir `?sector=poste-centrale&vue=poste-rue` pour voir la façade de biais. La touche F8 rend la main au joueur. Le cadrage frontal reste disponible avec `vue=poste`.
- Ajouter `&sol-ptt=avant` pour isoler le traitement des chaussées. Le masque suit les segments goudronnés et son effet disparaît à 175 m du centre du secteur.
- Les groupes se placent hors des marches centrales et des trajets locaux. Les ombres de contact des piétons et véhicules en circulation utilisent un seul lot de rendu.
- Écarts encore visibles dans la comparaison en navigateur : la tour paraît décalée vers la gauche, le perron est haut, les flux de véhicules restent plus espacés que sur la photo et la bande de terre au premier plan reste à documenter.

### Largeur de la volée inférieure et contrôle 360° (15 décembre, deuxième passage)

La [vue de rue publiée par DW en avril 2021](https://www.dw.com/fr/covid-19-des-%C3%A9glises-de-r%C3%A9veil-pas-contentes-au-cameroun/a-57072824), la [photo aérienne 2020 de Simbanematick](https://commons.wikimedia.org/wiki/File:Cathedrale_de_Yaounde-_du_ciel-Simbanematick.jpg) et la [vue de rue 2026](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg) montrent une volée inférieure plus large que dans la version précédente. La largeur modélisée passe de 22,22 m à 30,2 m, à l’estime par rapport à la façade. Le seuil haut, la pente, les niveaux des marches et les routes ne bougent pas ; un élargissement progressif au-dessous du palier évite les obstacles latéraux. Bas des marches, bordures et support de marche suivent la nouvelle emprise. Vue `?sector=poste-centrale&vue=cathedrale` ; ajouter `&largeur-escalier=avant` pour comparer à caméra constante.

**Écarts prioritaires du tour 360°** : (1) contour du parvis et jonction grille–trottoir au pied de la cathédrale ; des véhicules cachent la base sur la photo récente, la vue aérienne coupe ce tronçon ; (2) pointes de l’îlot sud-ouest et traversées, à distinguer de la rive droite déjà travaillée ; (3) retours côté rue 3.010 (Camtel), arrière droit PTT et côté tour Émergence ; (4) raccord de la rampe et retour d’arcades de la CAA côté Hilton, attestés dans le dossier CAA mais pas résolus sur les vues disponibles. Les corridors de 1 km n’ont pas encore été validés.

### Parvis inférieur de la cathédrale : noyau minéral (15 décembre, troisième passage)

La [photo de rue publiée par DW en avril 2021](https://www.dw.com/fr/covid-19-des-%C3%A9glises-de-r%C3%A9veil-pas-contentes-au-cameroun/a-57072824) montre un sol minéral continu immédiatement au pied de la volée. La [vue de rue du 9 janvier 2026](https://commons.wikimedia.org/wiki/File:Cath%C3%A9drale_de_Yaound%C3%A9_-_9_Janvier_2026.jpg) montre un autre état d’usage, avec la grille masquant une partie du sol. Le bord arrondi de la [vue Esri World Imagery z19, ligne 256514, colonne 278922](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/256514/278922) guide le contour, sans prouver le matériau ni la limite actuelle. Correction limitée au plateau visible, jusqu’à environ 10 m de profondeur en son milieu, sans poser de portail ni de nouveau passage piéton. Les nuances du revêtement sont interprétées ; aucun changement de hauteur, collision ou chaussée. Comparatif : `?sector=poste-centrale&vue=cathedrale-pied` (ajouter `&parvis-bas-cathedrale=avant`).

### Îlot sud-ouest : allées intérieures (15 décembre)

Le [survol du carrefour, vers 19–22 s](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ) et [l’imagerie Esri z19, ligne 256516, colonne 278921](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/256516/278921) montrent des allées claires autour du noyau circulaire de l’îlot arrondi. Deux branches lisibles, vers le nord et le sud-ouest, et l’anneau sont repris comme finition minérale. Tracé et largeur estimés ; ni objet central ni autre branche ajoutés. La vue de rue [Bile rene, 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Luminaire_Ecrans_noirs_30_au_Carrefour_poste_centrale_Yaounde.jpg) situe l’îlot, pas ses allées. L’extérieur possède déjà une bordure claire dans le jeu ; le doublon testé n’a pas été retenu. Aucun ajustement des chaussées, trottoirs, collisions ni traversées. Comparatif : `?sector=poste-centrale&vue=ilot-sud-ouest` (ajouter `&allees-sud-ouest=avant`).

## CAA : trame vitrée du belvédère d'angle

- Deux vues permettent de lire le même détail : [Bile rene, 27 novembre 2026](https://commons.wikimedia.org/wiki/File:Caisse_Autonome_d%27Amortissement,_Yaounde.jpg), CC BY-SA 4.0, et [Cameroon Tribune, publication août 2025](https://www.cameroon-tribune.cm/article.html/72069/fr.html/details_2), date de prise de vue non confirmée. Les lignes sombres divisent les vitrages ; des montants clairs marquent les angles. Le jeu reprend cette hiérarchie, pas un comptage exact des panneaux.
- Comparaison à caméra fixe : `?sector=poste-centrale&vue=belvedere-caa`, ajouter `&belvedere-caa=avant`. Le volume, les accès, la voirie et les collisions ne changent pas.
- La [page 80 du dossier CAA de 2025](https://pridesoft.armp.cm/_lib/file/doc/0903/2025/02/04/CAA/DAO%2000038%20CAA.pdf#page=80) confirme le retour partiel de la galerie côté Hilton et la rampe du porche principal, sans montrer leurs raccords au sol. Ces deux éléments restent à vérifier sur des vues dégagées.

## Émergence : raccord du sol visible au pied sud de la tour

- L'[aperçu aérien BlackBoxGuild](https://elements.envato.com/fr/post-centrale-roundabout-by-immeuble-de-la-mort-do-24Q87FQ), vers 5 et 10 s, montre une surface minérale où stationnent des voitures, du côté droit de la tour quand on la regarde depuis le boulevard. Les [dalles Esri de l'angle sud](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/256517/278923) et [du prolongement de la parcelle](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/256518/278923) permettent de borner le raccord en plan, sans prendre les bords obliques du toit pour des limites du sol. Dates de prise de vue non établies. La [CNPS, p. 17](https://www.cnps.cm/images/icnps/I-CNPS_SPECIAL_IMMOBILIER.pdf#page=17) confirme l'usage de stationnement de l'ensemble, pas le tracé de cette entrée.
- Seule la surface ouverte recoupée est reprise. Le traitement minéral ne suppose ni un revêtement exact, ni des lignes, ni un accès actuellement ouvert. Le jeu conserve les bâtiments et leurs collisions, notamment l'[emprise OSM 1331985173](https://www.openstreetmap.org/way/1331985173), la voirie, le trottoir, les niveaux et les barrières. Ne pas déduire une place de stationnement ou un portail caché des photos.
- Comparaison : `?sector=poste-centrale&vue=cour-sud-emergence` ; ajouter `&cour-sud-emergence=avant`. La caméra de jeu est fixe ; l'angle de référence aérien est approché. Le parking entier et son accès restent à vérifier.
