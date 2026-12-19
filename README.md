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

## Version GTA RP Suisse

Le jeu ajoute une économie suisse vivante, en **parodie fictive** : les entreprises portent leurs vrais noms (Culligan, Debrunner Acifer, Migros, Coop, Denner, Manor, CFF, La Poste, Swisscom, Sunrise, Salt, UBS, Raiffeisen, BCV, PostFinance, Banque Migros, Valiant, Banque Cler, neon, yuh, Helsana, CSS, SWICA, Concordia, Assura, Groupe Mutuel, AXA, Zurich, Helvetia, La Mobilière, Implenia, Bobst, Logitech, Nestlé, Novartis, Roche, CHUV…), avec badges textuels originaux aux couleurs évocatrices et slogans parodiques originaux. Aucun logo officiel n’est copié ou téléchargé ; les produits, prix, salaires et conditions sont des valeurs de jeu, pas des offres réelles.

Systèmes jouables reliés :

- **Carrière** : évaluation, fourchette de marché, demande d’augmentation avec montant et argument, acceptation, contre-proposition, prime/formation/titre/vacances, promesse, démission, contre-offre et départ négocié.
- **Logisticien CFC** : offres chez Culligan (magasinier-technicien d’atelier, réception, montage de têtes d’adoucisseur, colonnes de déminéralisation, ActiveWhere/SAP, chargement, backup gestionnaire), Debrunner Acifer, Migros, Coop, Denner, Manor, CFF, La Poste, Nestlé, Implenia, Bobst, Logitech, Novartis, Roche, Swisscom, Sunrise, Salt, CHUV et PME transport/entreposage, avec tâches, horaires, salaires de jeu et progression vers chef d’équipe, responsable dépôt et supply chain.
- **Sociétés** : nom libre, raison individuelle / Sàrl / SA, capital, registre et IDE fictifs, TVA/AVS simplifiées, trésorerie séparée, dettes, crédit, salaire dirigeant, dividendes, transformation, liquidation/faillite et responsabilité selon la forme.
- **Personnel** : employés et apprentis nommés par société, organigramme direction/RH/finance/production/logistique/vente/service client/formateur/assistant, recrutement, licenciement, promotion, formation, directeur et délégation, progression et réussite des apprentis.
- **Clients et fournisseurs** : contrats nommés, devis/factures/impayés simplifiés, satisfaction et dépendance. Culligan propose fontaines réseau/bonbonne, adoucisseurs Avenew/Evolife/Modernity, purificateur, analyse/devis, location/achat, installation, bonbonnes/sel/filtres, entretien/réparation, contrats Privilège/Confort Plus et SAV. Debrunner Acifer propose compte pro, devis et commandes bâtiment/sanitaire/chauffage/eau-gaz/acier/outils/EPI, délais et livraison chantier.
- **Économie vivante** : PME IA persistantes qui naissent, croissent, déclinent, font faillite ou se vendent ; due diligence, dettes cachées, négociation, financement, rachat avec employés/contrats/locaux, fusion, franchises et agences de grandes marques.
- **Locaux** : bail et capacité, achat ou construction de bâtiment, permis/retards/dépassements simplifiés, déménagement coûteux, vente ou location de l’ancien site, plusieurs sites.
- **Immobilier et vie** : maisons/appartements, rénovation/PPE simplifiée, achat ou construction au pays d’origine avec gestion à distance/devise/fiscalité, marketplace achat-revente, fatigue/vacances/voyages, réputation par cercles, justice avec effets sur emploi, permis, crédit et entreprise.
- **Famille** : contrat de mariage, participation aux acquêts, séparation de biens, communauté de biens, séparation/divorce, garde, pension et liquidation simplifiée de l’entreprise, de l’immobilier et des dettes.

Limites : simulation simplifiée, pas un conseil juridique, fiscal, financier ou professionnel. Les règles administratives, prix, salaires, primes, contrats et événements sont des ordres de grandeur de jeu. Les anciennes sauvegardes `fortune-leman-4` sont migrées sans reset : sociétés, employés, apprentis et biens reçoivent des identifiants et valeurs par défaut.
