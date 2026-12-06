# Règles de génération procédurale

- L'altitude absolue du SRTM est convertie en hauteur locale relative.
- Les routes goudronnées sont générées avant les routes non goudronnées.
- Une route en terre proche d'une route goudronnée est ignorée à son milieu pour éviter un recouvrement.
- Une route goudronnée conserve une bande latérale si l'attribut OSM `sidewalk` est présent.
- Chaque bâtiment échantillonne les coins, le centre et les limites de son empreinte.
- Une pente locale inférieure ou égale à `1.2 m` utilise une base moyenne.
- Une pente supérieure utilise l'altitude minimale comme niveau de fondation.
- Les escaliers sont réservés aux entrées accessibles face à une route proche et à un dénivelé de `0.35–2.8 m`.
- Les poteaux restent sur l'accotement externe, hors de la chaussée.
- Les câbles interpolent leur hauteur entre les altitudes locales des poteaux.
