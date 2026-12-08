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

## Façades : Camtel, CAA et front bas

- La tour Camtel garde sa trame ocre, ses lignes claires et son antenne en silhouette. Le bâtiment bas voisin reçoit des ouvertures profondes et des brise-soleil; son attribution exacte n'est pas affirmée.
- La CAA se distingue par le cadre clair, le vitrage bleu vertical et une coiffe vitrée sur la partie arrondie du bâtiment. L'[appel d'offres de la CAA](https://pridesoft.armp.cm/_lib/file/doc/0903/2025/02/04/CAA/DAO%2000038%20CAA.pdf#page=80) confirme le bâtiment en L près de Camtel; la [photo du siège publiée par Tomate](https://www.tomate.com/realisations/228) montre le rythme des baies.
- Les emprises restent celles de la carte. Les hauteurs des nouveaux volumes et les modules de façade sont des estimations artistiques. Aucune photo n'est collée comme texture.
- `/?sector=poste-centrale&vue=photo&facades=avant` conserve le même cadre, la même lumière et les paramètres de trafic du pilote mais rétablit les façades précédentes. Les véhicules et les personnages continuent de bouger, donc leurs positions ponctuelles peuvent différer entre deux captures.

## Verdure du terre-plein

- Le terre-plein a maintenant un palmier principal plus lisible, trois palmiers secondaires prévus, des haies basses par tronçons et de petites touffes. La photo de janvier 2026 sert de référence pour la silhouette et la densité, pas d'inventaire botanique exact.
- Les plantations de remplacement utilisent les trois contours de jardins déjà cartographiés autour du rond-point (OSM 221836650, 221835255 et 221833341). Leurs emplacements évitent la chaussée, les trottoirs et les points jouables. Les plantations génériques sont retirées uniquement dans ce périmètre pour ne pas se superposer.
- Comparaison : `/?sector=poste-centrale&vue=photo&verdure=avant` rétablit l'ancien terre-plein dans le même cadrage, tout en conservant les nouvelles façades et le trafic.

## Feuillage détaillé et profondeur de la rue

- Les bordures végétales sont maillées à partir de feuilles individuelles, regroupées par lots. Les houppiers feuillus suivent des branches qui s'étalent en hauteur. On ne rend plus les haies sous forme d'ellipsoïdes.
- Le fond conserve les emprises OSM. Les hauteurs des bâtiments anonymes non renseignées sont estimées uniquement dans l'arrière-plan du pilote. Les dimensions et profils des bâtiments identifiés ne sont pas modifiés dans cette passe.
- Des panneaux aux graphismes fictifs et des feux à cycle visuel donnent des repères supplémentaires. Les feux sont décoratifs et ne pilotent pas encore les véhicules.
- `/?sector=poste-centrale&vue=photo&details=avant` rétablit les anciennes haies et retire les nouveaux détails, sans changer l'angle ni la lumière des captures.

## Relief de rue, panneau Blue et espaces intermédiaires

- La montée est un ajustement artistique local posé sur les données SRTM. La chaussée, les trottoirs, les bâtiments et les objets sont calculés sur la même grille raffinée. Les marquages suivent la surface réellement empruntée par les véhicules.
- Le grand panneau porte « UN POINT C’EST BLUE », le slogan de [Blue, la marque mobile de Camtel](https://blue.camtel.cm/). Le dessin publicitaire est original, compatible avec la scène, et ne reprend pas une image officielle de la campagne.
- Les petits volumes devant les immeubles sont des kiosques stylisés. Un volume cartographié à droite est rendu distinct par ses bandes horizontales, sans lui attribuer une identité non vérifiée. Le côté gauche reçoit des houppiers supplémentaires sur le relief existant.
- `/?sector=poste-centrale&vue=photo&relief=avant` rétablit l'ancien profil de terrain et les anciens détails intermédiaires au même point de vue.

## Côté droit du carrefour, deux angles

- Références : [rond-point et panneau Blue, janvier 2026](https://commons.wikimedia.org/wiki/File:Poste_Centrale_Yaound%C3%A9_-_9_janvier_2026.jpg), Tchoumegni ; [vue dans l'axe du boulevard, octobre 2017](https://commons.wikimedia.org/wiki/File:Place_Poste_Centrale_Yaound%C3%A9_1.jpg), Frederic PAPY. Elles montrent le même carrefour à des dates et sous des angles différents. La position exacte des photographes n'est pas connue. L'image de 2017 sert à lire les volumes, pas à rétablir les enseignes de l'époque.
- Le côté droit a cinq traitements sur des emprises OSM existantes : le bloc à bandes au loin, le volume en retrait à rubans vitrés, la tour à encadrements rosés sur l'emprise de Djeuga Appart, et deux fronts commerciaux plus bas. Les détails et hauteurs qui ne sont pas renseignés restent une interprétation.
- Ouvrir `/?sector=poste-centrale&vue=photo`, puis **F7** pour pivoter vers la droite sans déplacer la caméra. Accès direct : `/?sector=poste-centrale&vue=photo-droite`. **F8** revient au jeu. `&batiments=avant` remet les anciennes façades à droite pour comparaison.

## Rez-de-chaussée du boulevard

- Le Moulin de France et la Pharmacie du 20 Mai ont des vitrines, enseignes et auvents modélisés. Les noms viennent de la carte; les devantures sont des interprétations, pas des relevés.
- Les dalles suivent le relief. Seuls les morceaux hors chaussée et hors obstacle sont dessinés. Le comptoir de la boulangerie réutilise les échanges et tarifs fictifs du jeu; la pharmacie est un décor.
- `/?sector=poste-centrale&vue=facades` cadre les devantures, `&devantures=avant` rétablit l'état précédent. **F8** revient aux commandes.

### Moulin de France : seconde passe sur photo

- [Photo de la véritable devanture, fiche Ayila’a](https://ayilaa.com/fr/restauration/5988-alimentation-le-moulin-de-france-du-boulevard-du-20-mai). La couleur vert anis, les baies vitrées sur les deux niveaux, la bande sombre, les trois panneaux et les bacs plantés ont été reconstruits à partir de cette image. Les graphismes sont redessinés en jeu, pas copiés depuis la photo. L'angle de la photo est plus serré.
- Le seuil et le point d'achat restent accessibles; les bacs sont hors passage. Aucun changement de façade n'a été appliqué à la pharmacie dans cette passe.
- `/?sector=poste-centrale&vue=facades&moulin=avant` remet uniquement la version précédente du Moulin, au même emplacement de caméra.

### Trottoir au Moulin

- La [photo réelle du Moulin](https://ayilaa.com/fr/restauration/5988-alimentation-le-moulin-de-france-du-boulevard-du-20-mai) montre un seuil chaud en lames puis des pavés de nuance grise au bord de la rue. Le jeu ajoute cette transition en suivant la pente et s'arrête aux voies cartographiées ou autres obstacles. Dimensions et motifs restent interprétés.
- La [promenade filmée d'Ivan Malapa](https://www.youtube.com/watch?v=OSEMgsk7WPU) montre en illustration des pavés et du mobilier près de Camtel; cette vue ne suffit pas à valider la façade de la Pharmacie du 20 Mai. La pharmacie est inchangée.
- `/?sector=poste-centrale&vue=facades&trottoir=avant` remet l'ancien seuil sans modifier la façade ou le point de vue.

### Moulin en vue rapprochée

- Le débord sombre au-dessus des enseignes, les linteaux vert anis et le portique brun apportent du relief au rez-de-chaussée. Les inscriptions des vitrines suivent le rythme de la [photo Ayila’a](https://ayilaa.com/fr/restauration/5988-alimentation-le-moulin-de-france-du-boulevard-du-20-mai), mais sont redessinées. Aucun changement de collision ou de commerce voisin.
- `/?sector=poste-centrale&vue=moulin` cadre l'entrée de près depuis la gauche, en s'inspirant du cliché sans en prétendre retrouver les coordonnées. Ajouter `&vitrines=avant` remet les anciens détails dans ce même cadre, sans toucher au trottoir. `vue=facades` conserve le cadre large et **F8** revient aux commandes.

### Plantes en pot devant le Moulin

- La [photo réelle du Moulin](https://ayilaa.com/fr/restauration/5988-alimentation-le-moulin-de-france-du-boulevard-du-20-mai) distingue des plantes basses à frondes, des palmes plus hautes et des arbustes à feuilles larges. Les six pots du jeu reprennent ces silhouettes, sans prétendre identifier les espèces. Les feuilles, les rebords et les formes rondes ou carrées sont modélisés, sans nouvelle texture.
- Dans `/?sector=poste-centrale&vue=moulin`, ajouter `&pots=avant` remet les anciens pots et leur feuillage sans changer le cadrage, le trottoir ni les vitrines. Les positions et l'accès au comptoir restent inchangés.

### Bord droit du Moulin

- À l'extrême droite de la [photo Ayila’a](https://ayilaa.com/fr/restauration/5988-alimentation-le-moulin-de-france-du-boulevard-du-20-mai), on distingue la descente d'eau, une porte sombre à grille et une partie de parasol rouge. Le jeu reprend ces éléments et prolonge le pavage hors chaussée. Le parasol est placé à titre indicatif, sans attribuer un nom au commerce voisin.
- La photo du constructeur AC Galina montre l'autre Moulin de Yaoundé (Carrefour Bastos), et non le Boulevard du 20 Mai. Elle n'a pas servi de référence. Ni la pharmacie ni de nouveaux volumes arrière n'ont été ajoutés dans cette passe.
- `/?sector=poste-centrale&vue=moulin&lisiere=avant` remet l'ancien bord droit seulement ; la vue et les pots sont conservés.
