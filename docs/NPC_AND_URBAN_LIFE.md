# NPC_AND_URBAN_LIFE — Population, PNJ autonomes et vie urbaine

## 1. État actuel (`dist/residents.js`)

- **Population actuelle** : 70 piétons clonés à partir d'un seul modèle (`person-animated.glb` — *Old Man*), sans nom ni dialogue, effectuant uniquement des allers-retours rectilignes sur un seul segment de rue (`a` ↔ `b`), plus 195 véhicules immobiles.
- **Ce qui est réutilisable** : le système de budget par distance (`residents.js:31`) qui limite l'animation et le rendu aux 10–22 piétons les plus proches.

---

## 2. Architecture cible de la population et des routines

### 2.1 Trois cercles d'habitants (pour allier richesse et performance)

1. **PNJ clés (Cercle proche / nommé : ~25–40 personnages)** :
   - Famille du personnage joueur, camarades de classe/fac, professeurs, patron/collègues, voisins immédiats, commerçants de quartier (braiseuse, tenancier call box, garagiste, boutiquier), chauffeurs réguliers.
   - Disposent d'une **fiche persistante** : nom, rôle, apparence, logement, lieu de travail, horaire type, mémoire relationnelle avec le joueur et dialogues contextualisés.
2. **Figurants de quartier (Cercle intermédiaire : ~60–100 agents dynamiques)** :
   - Élèves en uniforme (le matin et à la sortie des cours), acheteurs au marché de Mvog-Mbi, passants, clients attablés aux braiseries le soir, attente aux carrefours pour les taxis.
   - Générés de façon semi-procédurale avec variété vestimentaire, d'âge et de genre, suivant un graphe de navigation sur les trottoirs/rues.
3. **Trafic et véhicules autonomes (`TrafficSystem`)** :
   - Taxis jaunes circulant le long des axes principaux (`primary`, `secondary`, `trunk`), ralentissant aux carrefours et s'arrêtant pour prendre/déposer des passagers.
   - Moto-taxis (*benskineurs*) circulant aussi sur les voies secondaires.
   - Véhicules garés en quantité réaliste (réduits et placés aux endroits cohérents plutôt que répartis uniformément partout).

---

## 3. Emplois du temps urbains (Simulation indépendante du joueur)

| Tranche horaire | Ambiance et comportements dominants dans Yaoundé |
|---|---|
| **06:00 – 08:30 (Réveil & départs)** | Départ des élèves en uniforme vers *Collège Madeleine* / *Racines et Ailes* ; ouverture des boulangeries et stands de beignets-haricots ; trafic dense de taxis et travailleurs ; balayage devant les cours. |
| **08:30 – 12:30 (Matinée active)** | Ouverture des boutiques, banques, call box, ateliers ; affluence au *Marché de Mvog Mbi* ; étudiants vers *Institut Siantou Supérieur*. |
| **12:30 – 15:30 (Midi / chaleur)** | Sortie partielle des classes, repas dans les gargotes/fast-foods, rythme légèrement plus calme aux heures les plus chaudes. |
| **15:30 – 18:30 (Sorties & retours)** | Retour des élèves, pic de trafic aux carrefours, matchs de foot sur les terrains ouverts (`landscape.json`), allumage des premiers foyers de maïs/plantain/poisson braisé. |
| **18:30 – 22:30 (Soirée de quartier)** | Éclairage des boutiques, bars (*Oasis*, *Point de Rencontre*), ambiance braiseries, discussions de voisinage, trafic décroissant ; gestion des coupures électriques ponctuelles. |
| **22:30 – 06:00 (Nuit)** | Rues calmes, quelques taxis de nuit et veilleuses devant les commerces. |

---

## 4. Niveaux de simulation (LOD comportemental)

Afin de maintenir 30 FPS sur mobile et 60 FPS sur PC :

```mermaid
flowchart LR
    D0["< 35 m du joueur<br/>LOD 0 : Plein détail"] --> D1["35 – 110 m<br/>LOD 1 : Simplifié"] --> D2["> 110 m ou hors champ<br/>LOD 2 : Simulation abstraite"]
```

- **LOD 0 (< 35 m)** : Maillage animé complet (`Walk`, `Idle`, assis, discussion, gestes), évitement des obstacles/véhicules, voix/bruits spatialisés, bulle d'interaction si nommé.
- **LOD 1 (35 – 110 m)** : Déplacement simplifié sur graphe de rues, fréquence d'animation réduite (ou mise à jour espacée), pas de micro-évitement coûteux.
- **LOD 2 (> 110 m)** : Aucun objet 3D rendu ni animé ; les PNJ clés avancent uniquement par **mise à jour logique de position sur leur planning horaire** (ex. à 08:00 tel commerçant est à sa boutique ; si le joueur s'approche de la boutique, le PNJ est instancié à son poste).
