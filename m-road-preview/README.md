# M-ROAD Detailing Preview

Base de projet pour un apercu immersif dedie a un atelier artisanal de detailing automobile.

## Objectif

Construire une fondation web simple, sombre et texturée pour accueillir ensuite les sections du site M-ROAD sans figer trop tot la mise en page.

## Direction Artistique

Le projet doit rester :

- artisanal
- brut
- humain
- sombre
- texture
- credible

Le rendu ne doit pas deriver vers une esthetique haut de gamme, ostentatoire ou trop publicitaire.

## Structure Du Dossier

```text
m-road-preview/
|-- index.html
|-- README.md
|-- assets/
|   |-- images/
|   |   |-- backgrounds/
|   |   |-- textures/
|   |   |-- vehicles/
|   |   |-- workshop/
|   |   `-- details/
|   |-- videos/
|   |-- icons/
|   `-- fonts/
|-- css/
|   |-- reset.css
|   |-- variables.css
|   |-- typography.css
|   |-- base.css
|   |-- layout.css
|   |-- components.css
|   |-- animations.css
|   `-- responsive.css
`-- js/
    |-- main.js
    |-- animations.js
    |-- scroll.js
    `-- utils.js
```

## Lancement

- Ouvrir `index.html` directement dans le navigateur.
- Ou lancer le dossier avec une extension de type Live Server.

## Médias Attendus Pour Le Pinned Hero

Le premier bloc immersif est intégré avec des fallbacks CSS peints.
Déposer les fichiers suivants pour finaliser le rendu :

- `assets/videos/m-road-workshop-intro.mp4` — vidéo d'ambiance d'atelier (gestes lents, lumière chaude, plans documentaires).
- `assets/images/workshop/m-road-workshop-intro-poster.jpg` — image de secours de la vidéo.
- `assets/images/workshop/m-road-workshop-scene.jpg` — vue large de l'atelier pour la scène 3.

Tant que ces fichiers sont absents, des fonds sombres et chauds générés en CSS prennent le relais.

## Notes Pour La Suite

- `index.html` reste volontairement vide dans son contenu principal.
- Les futures sections devront s'appuyer sur les classes utilitaires deja posees.
- Les medias pourront etre ranges par usage dans `assets/images`.
- Les scripts JS sont deja separes pour les interactions, le scroll et les fonctions utilitaires.
