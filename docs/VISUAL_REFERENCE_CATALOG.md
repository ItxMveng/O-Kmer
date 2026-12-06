# VISUAL_REFERENCE_CATALOG — Catalogue de références visuelles et documentaires

> **Règle de traçabilité** : Ce catalogue distingue strictement les **références documentaires** (consultées pour observer proportions, matériaux et usages réels, non redistribuables dans le jeu) des **ressources ouvertes/libres** autorisées à être intégrées techniquement dans `dist/`. Aucune source n'est inventée.

---

## 1. Références existantes déjà archivées dans le projet

Sources présentes dans [dist/data/visual-references.json](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/data/visual-references.json) et [dist/data/satellite-audit.json](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/data/satellite-audit.json) :

| Thème / Lieu | Provenance & URL vérifiée dans le dépôt | Date / Licence | Usage autorisé | Observations clés |
|---|---|---|---|---|
| **Carrefour Mvog-Mbi** | [homecm.online](https://www.homecm.online/properties/terrain-titre-a-vendre-au-carrefour-mvog-mbi/) | Publié 2024 (date photo non vérifiée) — Référence externe | **Documentation uniquement** | Commerces accolés à plusieurs niveaux, taxis jaunes compacts, enseignes horizontales, balcons, goudron poussiéreux, bordures et caniveaux. |
| **La force du poulet** (rue / bâtiment) | [Google Maps](https://www.google.com/maps/place/La+force+du+poulet/@3.8499601,11.5213156,17z/) | Photo 2019-07 — Référence externe | **Documentation uniquement** | Façade jaune au RDC, étage parement beige rosé, entrée sombre en retrait et grilles, marches béton, bord poussiéreux, baies cintrées et balcon supérieur. |
| **Chez Youyou** (coiffure / onglerie) | [ayilaa.com](https://ayilaa.com/en/administrations/10969-centre-de-formation-youyou-onglerie-mvog-mbi) | Mvog-Mbi — Référence externe | **Documentation uniquement** | Grande enseigne rose, visuels de coiffures et liste de prestations en façade. |
| **Call box historique (Bamenda)** | [Science Museum Group](https://collection.sciencemuseumgroup.org.uk/objects/co8345508/mobile-telephone-call-box-used-in-cameroon-2008-2012) | Archive 2008–2012 — Référence muséale | **Documentation uniquement** | Petit comptoir bois peint, parasol, bandes jaunes/bleues/orange (forme de base ; à croiser avec call boxes actuels de Yaoundé). |
| **Couverture satellite Yaoundé** | Copernicus Sentinel-2 (`S2B_32NQK_20260420_0_L2A`, `S2A_32NQK_20260318_0_L2A`) | 18/03/2026 et 20/04/2026 — Copernicus (résolution 10 m) | **Référence / analyse occupation sol** | Couverture nuageuse locale 0 % à 4,86 % sur la zone `11.514–11.526° E, 3.845–3.857° N`. |
| **Données géographiques OSM** | [OpenStreetMap](https://www.openstreetmap.org/copyright) via `data/yaounde.osm` | Extraction 03/12/2026 — **ODbL 1.0** | **Intégration jeu (avec attribution)** | 239 routes, 2 562 bâtiments, 34 lieux, 35 zones ouvertes, 20 cours d'eau, 2 519 arbres. |

---

## 2. Nouvelles références documentaires identifiées par recherche web (Session actuelle)

Ces sources ont été identifiées via `search_web` pour guider la refonte des installations, véhicules, tenues et paysages de Yaoundé. Elles doivent faire l'objet d'une vérification visuelle/licence fichier par fichier avant toute intégration directe.

| Sujet ciblé | Source / Référence identifiée | Provenance / Localisation | Statut d'usage | Éléments à observer / valider |
|---|---|---|---|---|
| **Rues & activité à Mvog-Mbi** | [File:Rue principale Mvog Mbi 1.jpg](https://commons.wikimedia.org/wiki/File:Rue_principale_Mvog_Mbi_1.jpg), [Mvog Mbi 2.jpg](https://commons.wikimedia.org/wiki/File:Rue_principale_Mvog_Mbi_2.jpg), [Mvog Mbi 3.jpg](https://commons.wikimedia.org/wiki/File:Rue_principale_Mvog_Mbi_3.jpg), [File:Mvog-Mbi.jpg](https://commons.wikimedia.org/wiki/File:Mvog-Mbi.jpg) | Wikimedia Commons — Yaoundé (Mvog-Mbi) | **Documentation visuelle** (licences CC à vérifier sur chaque page Commons) | Gabarit réel de la chaussée, densité des piétons, devantures commerciales, trottoirs, poteaux et taxis sur l'artère principale du secteur du jeu. |
| **Rues & bâtiments de Yaoundé** | [Category:Streets in Yaoundé](https://commons.wikimedia.org/wiki/Category:Streets_in_Yaound%C3%A9), [Category:Buildings in Yaoundé](https://commons.wikimedia.org/wiki/Category:Buildings_in_Yaound%C3%A9) | Wikimedia Commons — Yaoundé | **Documentation visuelle** | Proportions R+1 à R+4, auvents, couleurs de façades, état des chaussées et caniveaux. |
| **Collines et quartiers résidentiels** | [Category:Views of Yaoundé](https://commons.wikimedia.org/wiki/Category:Views_of_Yaound%C3%A9), [Category:Neighborhoods in Yaoundé](https://commons.wikimedia.org/wiki/Category:Neighborhoods_in_Yaound%C3%A9), [Category:Yaoundé](https://commons.wikimedia.org/wiki/Category:Yaound%C3%A9) | Wikimedia Commons — Yaoundé | **Documentation visuelle** | Habitat dense en pente sur collines, toitures en tôle (rouillées/galvanisées), végétation intercalaire, brumes de vallée. |
| **Taxis jaunes de Yaoundé** | [File:Taxi à Yaoundé.jpg](https://commons.wikimedia.org/wiki/File:Taxi_%C3%A0_Yaound%C3%A9.jpg), [File:Taxis publicitaires à Yaoundé.jpg](https://commons.wikimedia.org/wiki/File:Taxis_publicitaires_%C3%A0_Yaound%C3%A9.jpg) | Wikimedia Commons — Yaoundé | **Documentation visuelle** | Teinte exacte du jaune taxi, gabarits de berlines utilisées (type Toyota Corolla/Yaris/Carina anciennes générations), signalétique toit/portières. |
| **Moto-taxis (*benskineurs*)** | [File:Moto taxi dans les rues de Douala.jpg](https://commons.wikimedia.org/wiki/File:Moto_taxi_dans_les_rues_de_Douala.jpg), [File:Benskineur sur une moto chargée de sacs.jpg](https://commons.wikimedia.org/wiki/File:Benskineur_sur_une_moto_charg%C3%A9e_de_sacs.jpg) | Wikimedia Commons — Cameroun | **Documentation visuelle** | Modèles de petites motos utilitaires, position de conduite, chargement, accessoires/gilets. |
| **Call box & Mobile Money** | [File:Point de vente de crédit téléphonique et de transfert mobile d'argent.jpg](https://commons.wikimedia.org/wiki/File:Point_de_vente_de_cr%C3%A9dit_t%C3%A9l%C3%A9phonique_et_de_transfert_mobile_d%27argent.jpg) | Wikimedia Commons — Cameroun (Wiki Loves Africa) | **Documentation visuelle** | Proportions réelles : table basse/comptoir léger, parasol opérateur, tabourets/chaises plastique, classeurs/cahiers, affichettes de tarifs. |
| **Élèves et uniformes scolaires** | [Category:Schools in Cameroon](https://commons.wikimedia.org/wiki/Category:Schools_in_Cameroon), [Elèves au défilé.jpg](https://commons.wikimedia.org/wiki/File:El%C3%A8ves_au_d%C3%A9fil%C3%A9.jpg), [Elève école publique Simbock.jpg](https://commons.wikimedia.org/wiki/File:WC_Cameroun_2019_El%C3%A8ve_de_l%27%C3%A9cole_publique_de_Simbock.jpg) | Wikimedia Commons — Cameroun (incl. Simbock/Yaoundé) | **Documentation visuelle** | Coupes et codes couleurs d'uniformes (bleu/kaki/écossais selon établissements), cartables, architecture des salles de classe. |
| **Poisson braisé & grillades de rue** | Références culinaires & quartiers Yaoundé (*Titi Garage*, *La Briqueterie*, *Maison Blanche*) via articles documentaires locaux | Yaoundé (Titi Garage, Briqueterie, Centre) | **Documentation fonctionnelle** | Organisation réelle : demi-fût/barbecue métallique à charbon, grille avec poissons (bar, maquereau, carpe), bassines/glacière de sélection, accompagnements (bâtons de manioc/bobolo, plantains), piment, éclairage nocturne d'appoint, vendeurs/clients sur chaises plastique. |

---

## 3. Ressources techniques 3D et textures déjà intégrées (Vérifiées dans `dist/data/model-credits.json`)

| Ressource dans `dist/assets/` | Auteur / Source | Licence | Statut |
|---|---|---|---|
| `asphalt_02`, `plastered_wall_02`, `red_dirt_mud_01`, `rusted_shutter`, `rusty_corrugated_iron`, `sky.hdr`, `tyre.glb`, `tree-lod.glb`, `shrub-lod.glb` | Poly Haven | **CC0 1.0** | Autorisé & utilisé (sauf `red_plaster_weathered`, `tree.glb`, `shrub_01` inutilisés). |
| `taxi-sedan.glb`, `plastic-stacking-chair.glb`, `patio-umbrella.glb`, `motorcycle.glb` | Mint (`mint.gg`) | **CC0 1.0** | Autorisé & utilisé (adaptation visuelle requise pour `motorcycle.glb` et peinture `taxi-sedan.glb`). |
| `person-animated.glb` (« Old Man ») | Bake3D | **CC BY 4.0** | Autorisé avec attribution, mais **à remplacer/compléter** (personnage technique unique non représentatif de la population camerounaise). |

---

## 4. Références prioritaires à rechercher ensuite (avec photos libres vérifiées)

1. **Photographies libres (CC0 / CC BY) de stands de rue à Yaoundé** : poisson braisé sur demi-fût, vendeuse de beignets-haricots (*BH*), maïs braisé, kiosque call box / Mobile Money actuel.
2. **Façades et cours résidentielles de Yaoundé** : vérandas, murs en parpaings peints, caniveaux en béton, portails métalliques.
3. **Architecture scolaire camerounaise** : façades de lycées publics/privés de Yaoundé (galeries extérieures, toits en tôle).
4. **Enregistrements sonores libres ou originaux** : ambiance de marché africain/camerounais, pluie tropicale sur tôle ondulée, circulation de petites cylindrées/klaxons.
