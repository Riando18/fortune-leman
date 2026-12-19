# Fortune Léman — Construis ta vie en Suisse

Jeu gratuit de simulation de vie et de finances en Suisse : formation, emploi, logement, voiture, bourse, immobilier, entreprises et fortune, de 16 à 65 ans.

**Jouer : https://riando18.github.io/fortune-leman/**

Le parcours commence souvent par un CFC ou le gymnase, puis le premier salaire, le logement, la voiture et les investissements. Chaque mois apporte des décisions, des événements, des échéances et un récapitulatif de progression.

Jeu de simulation, sans lien avec les sociétés, les banques et les clubs cités. Les chiffres sont des ordres de grandeur simplifiés. Rien ici n'est un conseil d'investissement.

## Technique

- Site statique hébergé gratuitement sur GitHub Pages, à l'adresse ci-dessus.
- Le jeu tient principalement dans `index.html` ; `manifest.webmanifest` et `sw.js` permettent l'installation en application web et le secours hors ligne.
- Les sauvegardes restent dans le navigateur du joueur (`localStorage`, clé `fortune-leman-4`).
- Contrôle rapide : `node tests/smoke.mjs`.
