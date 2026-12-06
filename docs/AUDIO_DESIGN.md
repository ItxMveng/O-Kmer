# AUDIO_DESIGN — Immersion sonore dynamique et spatialisée

## 1. Bilan de l'existant (`dist/ambience.js`)

L'implémentation actuelle dans [dist/ambience.js](file:///c:/Users/Mveng/Desktop/Objectif/quartier-libre/dist/ambience.js) montre une base Web Audio légère et propre (zéro dépendance externe, pas de fuite de nœuds grâce au `disconnect()` dans `onended`), mais très rudimentaire :
- 1 boucle de bruit rose filtré (350 Hz) ;
- 1 oscillateur triangle fixe à 58 Hz simulant un moteur selon `nearestCar` ;
- bruits de pas procéduraux différenciés (`unpaved` 1400 Hz vs asphalte 450 Hz) ;
- 1 bip sinusoïdal à 2000/2800 Hz pour les oiseaux et 2 tons pour les klaxons.

Ce socle peut être conservé comme **couche de repli légère** et enrichi par un véritable système spatialisé (`SpatialAudioSystem`).

---

## 2. Catégories sonores cibles

| Catégorie | Contenu sonore authentique (Yaoundé) | Déclenchement / Modulation |
|---|---|---|
| **1. Circulation & transports** | Moteurs de berlines anciennes, ronflement distinctif des motos 125cc (*benskineurs*), coups de klaxons brefs de taxi signalant leur disponibilité, passage sur dos-d'âne ou flaques d'eau. | Spatialisation 3D (`PannerNode`) attachée aux véhicules en mouvement proches, modulée par vitesse et type de voie. |
| **2. Ambiances de lieux (Zones)** | Brouhaha dense et négociations du *Marché de Mvog Mbi* ; sonnerie et murmures de cour de récréation près des écoles ; musiques camerounaises/afropop/makossa/bikutsi filtrées émanant des bars, salons de coiffure ou kiosques. | Émetteurs de zones (marché, école, bar) atténués par la distance et les obstacles, actifs uniquement selon l'horaire d'ouverture. |
| **3. Activités de rue & domestiques** | Crépitement des braises et grésillement du poisson sur la grille ; martèlement d'atelier/garage ; balayage dans les cours le matin ; robinet/seau d'eau ; groupe électrogène lors des coupures ENEO. | Émetteurs ponctuels liés aux installations visibles et actives à proximité (< 25 m). |
| **4. Météo & nature** | Vent dans les feuillages, oiseaux tropicaux (matin/fin d'après-midi), grondement du tonnerre lointain puis **pluie battante sur les toitures en tôle ondulée** (son emblématique de Yaoundé). | Piloté par `WeatherSystem` et `TimeSystem` ; intensité modulée si le joueur est sous un auvent/intérieur vs à découvert. |
| **5. Feedback joueur & UI** | Bruits de pas (latérite sèche, boue mouillée, asphalte, gravier, béton), ouverture de portière, sonnerie/notification téléphone, validation discrète de choix de dialogue. | Déclenchement événementiel à faible latence. |

---

## 3. Architecture technique audio et gestion des ressources

```mermaid
flowchart TD
    BUS["Master Gain + Limiteur (Volume global / Pause / Focus)"]
    BUS --> ENV["Sous-mix Environnement (Vent, Pluie, Oiseaux)"]
    BUS --> URB["Sous-mix Urbain Spatialisé (PannerNode HRTF/equalpower : Trafic, Marché, Braiseries, Musiques locales)"]
    BUS --> SFX["Sous-mix Actions & UI (Pas, Véhicule, Interactions)"]
    TIME["Time & Weather Systems"] --> ENV
    TIME --> URB
    WORLD["Spatial Audio Culling (max 8-12 sources 3D actives < 45m)"] --> URB
```

### Contraintes qualité & licences
- **Budget performance** : limiter à **8–12 sources `AudioBufferSourceNode` + `PannerNode` simultanées** les plus proches (culling par distance) afin de ne pas saturer le thread audio sur smartphone.
- **Mixage intelligent** : atténuer légèrement les ambiances lors des dialogues (`ducking`) ; couper proprement sur perte de focus (`visibilitychange`, `blur`), comportement déjà amorcé dans `v2.js`.
- **Licences et authenticité** : utiliser uniquement des enregistrements originaux captés au Cameroun ou des banques libres (CC0 / CC BY avec attribution dans `#sourcesPanel`, ex. Freesound vérifié), ainsi que des compositions/boucles musicales libres de droits pour les commerces et bars. Éviter les ambiances génériques de villes occidentales ou asiatiques.
