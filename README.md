# Fortune Léman — Construis ta vie en Suisse

Jeu gratuit de simulation de vie et de finances en Suisse, de 16 à 65 ans : origines et statuts, formations, emploi, logement, voiture, bourse, immobilier, entreprises, réputation et fortune.

**Jouer : https://riando18.github.io/fortune-leman/**

## Une vraie vie suisse, plusieurs voies

À la création, le joueur choisit son sexe, son âge de départ, son canton de résidence — ou de travail pour un frontalier — et un profil d’origine :

- né en Suisse, nationalité suisse ;
- né en Suisse de parents étrangers (secondo, permis C) ;
- migré enfant ou adolescent (école, langue, permis B puis C) ;
- migré adulte pour travailler, étudier ou rejoindre sa famille (permis B, impôt à la source, reconnaissance de diplôme, renouvellement) ;
- frontalier ou frontalière avec permis G : résidence en France, Allemagne, Italie ou Autriche selon le canton, travail ou études en Suisse, logement moins cher à l’étranger, trajets/douane, assurance maladie simplifiée, pas de vote suisse, possibilité de déménager en Suisse ;
- Suisse de l’étranger qui rentre au pays.

Le statut influence concrètement vote, service militaire ou taxe d’exemption, permis et renouvellement, impôt à la source, emploi, logement, assurance maladie, langue, famille, réseau et événements. Les anciennes sauvegardes déduisent un profil par défaut sans reset.

Le hub **« Choisis ta voie »** met ensuite toutes les vies au même niveau :

1. **Grandes études** : gymnase → maturité gymnasiale → université/EPF/HES/HEP, bachelor, master, médecine, droit, etc.
2. **Voie professionnelle** : AFP → CFC → maturité professionnelle, brevet fédéral, diplôme ES, diplôme fédéral ou HES.
3. **École de culture générale** : ECG → certificat ECG → maturité spécialisée → HES santé, social ou pédagogie.
4. **Sans diplôme / vie libre** : travail direct, petits jobs, temporaire, stages, sport, création, indépendance et reprise de formation plus tard.
5. **Business légal** : petits business puis entreprises, employés et patrimoine.
6. **Zone grise / illégal** : choix fictifs et abstraits d’arnaque ou d’escroquerie, avec gains rapides possibles mais victimes, plaintes, police, amendes, poursuites, casier, réputation détruite, dettes ou prison. Aucun mode d’emploi réel n’est donné.

Les arbres de diplômes montrent les chaînes professionnelle, universitaire et ECG avec état obtenu, en cours ou verrouillé. Le guide de départ demande d’abord la voie ; le CV n’est obligatoire que pour postuler, pas pour entrer au gymnase ou en ECG.

Les vies d’homme et de femme sont différenciées sans enfermer les parcours : obligation de servir et congé paternité pour les hommes suisses ou pères, grossesse, maternité, reprise du travail, garde et respect au travail pour les femmes. Les deux sexes peuvent faire toutes les formations, tous les business et tous les choix risqués.

Pistes futures, à traiter avec respect et sans caricature : étudiant étranger, admission provisoire, sans statut régulier.

Jeu de simulation, sans lien avec les sociétés, les banques et les clubs cités. Les chiffres et règles sont des ordres de grandeur simplifiés. Rien ici n'est un conseil d'investissement.

## Technique

- Site statique hébergé gratuitement sur GitHub Pages, à l'adresse ci-dessus.
- Le jeu tient principalement dans `index.html` ; `manifest.webmanifest` et `sw.js` permettent l'installation en application web et le secours hors ligne.
- Les sauvegardes restent dans le navigateur du joueur (`localStorage`, clé `fortune-leman-4`). Les nouveaux champs ont des valeurs par défaut pour garder les anciennes parties compatibles.
- Contrôle rapide : `node tests/smoke.mjs`.
