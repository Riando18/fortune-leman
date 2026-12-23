# Fortune Léman — Construis ta vie en Suisse

Simulation de vie et de finances en Suisse, de 16 à 65 ans : origines et statuts, formations, emploi, logement, voiture, bourse, immobilier, entreprises, réputation et fortune.

**Jouer : https://riando18.github.io/fortune-leman/**

## Une vraie vie suisse, plusieurs voies

À la création, le joueur choisit son sexe, son âge de départ, son canton de résidence — ou de travail pour un frontalier — et un profil d’origine :

- né en Suisse, nationalité suisse ;
- né en Suisse, issu de l’immigration (permis C) ;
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

## Manager, vie réelle, paris et business (vague du 23 décembre 2026)

- **Manager / Agence de talents** (Entreprises → Manager / Talents, un seul module à sous-onglets : Agence, Talents, Contrats, Marques & collaborations, Déplacements, Finances, Réputation) : créer une agence avec nom choisi, prospecter et signer artistes musicaux, sportifs de haut niveau, créateurs Instagram/TikTok/YouTube et streamers Twitch/Kick/YouTube (pseudos fictifs, niche, ville, followers, vues, engagement, algorithme, risque de ban). Négociation durée, commission, exclusivité, avance, services, clause de sortie ; contre-propositions, renégociations, départs. Revenus par profil (concerts, streaming, placements, matchs/combats, transferts, OP sponsoring, abonnements, dons, pubs, ventes, événements), marques suisses en texte et labels/clubs/plateformes/producteurs/organisateurs : cachets, droits d’image, livrables, validation du talent, exclusivité bloquante, annulations, frais avancés. Déplacements avec transport/hôtel/sécurité/staff/visa, fatigue, retards, annulations. Budgets staff/marketing/production/déplacements/juridique, investissement personnel, pertes possibles. Actions malhonnêtes possibles (commissions cachées, frais gonflés, double commission, revenus retenus, fausses promesses, contrats abusifs, pression OP douteuse, détournement) avec découverte différée : amendes, procès, départs, bad buzz, interdiction d’agence.
- **Vie réelle** (Vie privée) : santé/énergie/stress/sommeil, maladie et burn-out, relations famille/amis/couple/enfants, logement/colocation/voisins/réparations/loyer, administration suisse et délais, carrière/chef/réseau/reconversion, business vivant (avis Google, employés, fournisseurs, concurrence), argent quotidien (abonnements oubliés, budget courses, dépenses impulsives, épargne automatique), réseaux sociaux (followers, buzz/bad buzz), événements de vie et objectifs/succès.
- **Jeux d’argent** (Loisirs) : paris sportifs football suisse/international, hockey, tennis, MMA/boxe, cotes, combinés simples, historique, limite mensuelle, exclusion volontaire, addiction/stress/entourage, conflit d’intérêts si pari sur un talent managé ; casino et Euro Millions existants conservés.
- **Business** : marque de vêtements/e-commerce, restaurant/snack/bar, barbershop/salon, garage, salle de sport/coaching, studio musique/photo/vidéo, location de voitures, agence immobilière, import-export/revente sneakers/montres/téléphones/voitures, formation en ligne, application/SaaS, club de sport, événementiel concerts/soirées/festivals, franchise. Chaque société a stock, marketing, avis Google, qualité, clients, niveau/agrandissement, risque spécifique et collaboration possible avec un talent managé.
- Desktop-first assumé (PC d’abord), mobile utilisable sans saturer les menus ; polish sidebar/cartes/boutons, états hover/actif/focus, animations légères respectant `prefers-reduced-motion`.

## Technique

- Site statique publié sur GitHub Pages, à l'adresse ci-dessus.
- Le jeu tient principalement dans `index.html` ; `manifest.webmanifest` et `sw.js` permettent l'installation en application web et le secours hors ligne.
- Les sauvegardes restent dans le navigateur du joueur (`localStorage`, clé `fortune-leman-4`). Les nouveaux champs ont des valeurs par défaut pour garder les anciennes parties compatibles.
- Contrôle rapide : `node tests/smoke.mjs`.

## Ordinateur, tutoriel débutant et agences

Le vrai jeu se joue sur ordinateur ; le téléphone reste un accès secondaire fonctionnel. Dès environ 1 100 px de large, l’interface devient desktop-first : barre latérale fixe groupée par modules (Vue d’ensemble, Parcours, Suisse RP, Argent, Entreprises/Agences, Immobilier, Bourse/Crypto, Vie, Aide), recherche globale toujours visible en haut, tutoriel et alertes dans la barre supérieure, fil d’Ariane avec module courant et prochaine étape, zone centrale large jusqu’à environ 1 760 px sur très grand écran, panneaux KPI, listes denses mais lisibles, grilles 2 à 4 colonnes selon la largeur, sections repliables, filtres/tris et actions principales visibles sans navigation mobile envahissante. Inspiration organisationnelle seulement : aucune copie d’interface propriétaire ni de logo. Sur téléphone, navigation basse et une colonne restent conservées.

Couleurs calmées et stables : base claire blanc/gris-bleu ou sombre ardoise, violet Léman pour navigation active et actions principales, turquoise Léman pour liens/informations secondaires, doré seulement pour objectifs, récompenses et alertes importantes, vert pour les gains, rouge pour pertes/danger. Dégradés et badges multicolores réduits, contraste renforcé, texte desktop jamais petit, focus clavier visible, boutons désactivés avec raison, confirmation avant actions coûteuses ou irréversibles.

**Tutoriel débutant** : bouton visible « Comment jouer » dans le menu, la barre supérieure, la barre latérale, le Guide, les Réglages et la Recherche, avant et pendant la partie, relançable sans effacer la sauvegarde. 21 étapes courtes en langage simple, progression, précédent/suivant/pause/reprendre/passer tout, bouton « M’y emmener » vers le bon module et surbrillance quand possible. Il couvre but du jeu, modules desktop, création/origine/voie, tour mensuel, alertes/situations, prochaine étape/missions, liquide/compte courant, épargne par poches et virement automatique, banque/e-mail/CV/candidatures, études/travail, petits business depuis courant/épargne, entreprises/chiffre d’affaires, monter ou intégrer une agence, Suisse RP/téléphone, permis Philippe, sport/sponsoring, impôts/poursuites/amendes, immobilier/bourse/crypto et risques, sauvegarde/cache, recherche/guide. Étapes informatives et passables ; aucune action risquée forcée. Première partie : création, rêve, tutoriel, puis guide d’action ; terminé ou passé, il ne réapparaît pas sans cesse ; en pause, reprise à la même étape. Anciennes sauvegardes compatibles.

Le **Guide** commence par « Débutants : ne pas être perdu » : Je suis perdu, Je n’ai pas d’argent, Je ne trouve pas de travail, Lancer un petit business, Épargner sans me perdre, Monter ou intégrer une agence. Sections dédiées : modules ordinateur, petits business, comptes épargne, agences, Suisse RP, permis Philippe, impôts/poursuites/amendes, recherche/guide/missions/prochaine étape.

**Hub Agences** dans Argent → Entreprises → Agences, visible et recherchable, avec filtre et tri. Le joueur peut :

- **Créer sa propre agence** avec nom, type, capital/mise et forme raison individuelle/Sàrl/SA : placement/recrutement, immobilière/gérance, marketing/IA pour commerces et artisans, voyage, assurance/conseil, événementiel, sportive/mannequinat. Réutilise sociétés, personnel/apprentis, clients/contrats, locaux et économie mensuelle : chiffre d’affaires, charges, bénéfice, trésorerie, réputation, prospection, niveaux, branches/agences locales, vente ou fermeture/liquidation. Fonds insuffisants : message clair, aucun prélèvement.
- **Intégrer une agence existante comme employé/conseiller/agent** : Adecco, Manpower, Randstad, Interiman, régie immobilière, studio marketing/IA, agence voyage, AXA, La Mobilière, événementiel, agent sportif salarié ou booker mannequinat. Conditions âge/diplôme/expérience/licence affichées, salaire brut ×13, commissions mensuelles et progression annuelle.
- **Rejoindre comme partenaire/franchisé/agence locale** : réseau par type d’agence ou franchise Migros, Coop, Denner, La Poste, avec apport, capital, redevances, règles d’enseigne et premier mandat.
- **Signer un mandat** client ou fournisseur pour la société active, ou un mandat de gérance immobilière pour ses locations. Liens vers missions temporaires, agence talents indépendante sport/mannequinat et annuaire des marques.

Tests : `node tests/smoke.mjs` couvre aussi structure desktop/mobile, navigation modules, recherche globale, tutoriel accessible/relance/skip/reprise/ancienne sauvegarde, sections Guide, création d’agence, intégration employé, partenaire/franchise, mandat, fonds insuffisants sans prélèvement, ancienne sauvegarde sans champs agence/tutoriel et absence de `undefined`/`NaN` dans les vues concernées.

## Petits business et comptes épargne

Quand le joueur a un peu d’argent de côté, il peut lancer jusqu’à deux petits business en parallèle de ses études ou de son emploi : aide IA aux commerces et artisans, nettoyage/débarras, aide au déménagement, jardinage, réparation de vélos, revente sneakers/cartes, photographie, coaching, location d’outils, food pop-up, en plus des activités déjà présentes. Chaque activité affiche mise de départ, âge minimum, catégorie, risque et fatigue ; les revenus mensuels varient, avec de mauvais mois possibles. Le joueur peut réinvestir pour passer au niveau 2 puis 3, arrêter proprement ou vendre l’activité et récupérer une partie de l’investissement.

La mise et les agrandissements peuvent être financés depuis le compte courant ou depuis l’épargne. Depuis l’épargne, la poche **Business** est utilisée d’abord, puis les autres poches si nécessaire ; les boutons sont désactivés avec la raison quand le solde, l’âge, le nombre d’activités ou la limite mensuelle de retrait ne permet pas l’opération.

Les comptes épargne sont séparés en poches d’objectifs : **Réserve**, **Impôts**, **Voiture**, **Appartement**, **Business** et un **objectif libre renommable**. Chaque poche a son solde, son objectif indicatif et son virement automatique mensuel optionnel. Les transferts courant ↔ poche se font par montants de CHF 100, 500, 1 000, 5 000 ou « Tout », les intérêts sont crédités chaque mois dans les poches, et les derniers mouvements sont affichés. Le total des poches reste le solde d’épargne utilisé dans la fortune nette ; les anciennes sauvegardes migrent leur ancien solde unique dans la poche Réserve.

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

## Extension Suisse RP vivante

Nouvel onglet **Suisse RP**, relié à l’accueil, aux alertes, au parcours, à la banque, à l’immobilier, aux entreprises et à la crypto. Toujours en parodie fictive : vrais noms, badges texte originaux, aucun logo officiel copié/téléchargé, prix et salaires de jeu fictifs sauf tarifs publics de Philippe sur la route relevés le 19.12.2026.

- **Travail et business suisse** : Rolex (production, finition, qualité, logistique/supply chain, RH, finance, IT, apprentissage), Cremo (lait, crème, beurre, yaourts, fromages, production, labo, maintenance, logisticien préparateur, chauffeur poids lourd), Polyval (conditionnement, mécanique, pharma, blanchisserie, menuiserie, restauration, espaces verts, logistique, insertion), santé, construction, nettoyage, sécurité, hôtellerie, commerce, industrie, transport, IT, banque, assurance, administration et agriculture.
- **Fast-food et livraison** : McDonald’s, Burger King, KFC, Subway, Domino’s et Holy Cow! en équipier/cuisine/caisse/drive/manager selon catalogue, franchise/propriétaire ; Uber Eats coursier vélo/scooter/voiture avec courses, pourboires, frais, accidents, compte bloqué, restaurant partenaire et dark kitchen. Création d’entreprise restaurant, fast-food, livraison, atelier, magasin, nettoyage, transport ou auto-école.
- **Noir, impôts, poursuites, amendes** : missions cash, chaleur fiscale, contrôle/dénonciation, redressement, effets réputation/permis/crédit ; déclaration annuelle honnête/partielle/cachée, déductions simplifiées, acomptes, retard/intérêts, taxation ; commandement de payer, opposition, mainlevée, saisie, acte de défaut de biens ; amendes train, parking, vitesse, bruit, déchets, vélo, téléphone au volant et chien.
- **Immersion** : téléphone RP avec réponses, carte Suisse/quartiers navigable, PNJ persistants avec relations et mémoire, missions/trophées, actualités suisses, saisons/météo, réseaux sociaux/buzz/bad buzz, drague/relation possible, choix moraux à conséquences différées, niveaux de vie et événements rares. Le mois suivant génère messages, nouvelles, alertes et effets.
- **Actifs qui vivent** : montres Rolex/Omega/Patek Philippe/Audemars Piguet en boutique/occasion/liste d’attente, contrefaçon, vol, assurance et revente ; or, bijoux, art, sneakers, cartes, vins, voitures de collection ; crypto Bitcoin/Ethereum existante plus shitcoins fictifs LÉMAN/ALP/FROMAGE, pump/crash, arnaque/wallet et gains suivis ; terrains par canton/zone constructible ou agricole, permis, construction, spéculation et revente. La valeur extension entre dans le patrimoine net.
- **Permis de conduire** : alertes persistantes dès 16 ans, sensibilisation dès 16 ans et demi, examen théorique au plus tôt un mois avant 17 ans, permis d’élève dès 17 ans valable 24 mois, examen pratique après 12 mois minimum si permis d’élève avant 20 ans, pas cette attente après 20 ans, premiers secours, vue, leçons, conduite accompagnée, examen blanc, automatique/manuelle, probatoire et cours 2 phases dans 12 mois. Auto-écoles notées avec avis, prix de jeu, réussite, patience, zone et délais.
- **Philippe sur la route** : mieux notée du jeu à 5,0/5, zones Valais/Vaud/Fribourg, tarifs publics relevés : leçon CHF 100/50 min, 5 leçons CHF 480, 10 leçons CHF 950, forfait examen CHF 250, assurance/admin CHF 100, samaritain CHF 150, sensibilisation CHF 250, 2 phases dès CHF 380, remorque CHF 130, moto partenaire CHF 120 et 3×4 h CHF 600. Avis intégré : « C'est le meilleur, il est patient, drôle, à l'écoute, pédagogue. Seul point négatif, c'est qu'il supporte l'horrible Real Madrid. »
- **Devenir moniteur** : formation/brevet de jeu, travailler pour une auto-école ou ouvrir la sienne, voiture doubles pédales, élèves/planning/prix/publicité, élèves doués ou dangereux, annulations, réussite/échec, réputation et engagement de moniteurs.
- **Carrières sportives** : base existante approfondie, pas dupliquée. Football avec FC Lausanne-Sport, Servette FC, BSC Young Boys, FC Bâle, FC Zurich, FC Saint-Gall, FC Sion, FC Lugano, etc. : académie/essais, contrat pro, salaire/primes, transferts, prêts, agent, sélection suisse, blessures, forme, entraînement, sponsors, réseaux sociaux, vie de star, retraite vers entraîneur/agent/dirigeant/propriétaire de club. Hockey, tennis, MMA/boxe, ski, athlétisme, cyclisme et basketball utilisent progression, compétitions, gains, blessures, sponsors et reconversion.
- **Sponsoring par les sociétés du joueur** : si une société chiffre et a de la trésorerie, elle peut devenir sponsor panneau stade, maillot, principal, naming stade/championnat, hospitalité/VIP ou activation marketing. Coût mensuel, durée, négociation, visibilité, clients/ventes, réputation, réseaux sociaux, scandale/résultats, concurrence, rupture et renouvellement sont reliés à la trésorerie et à la réputation de la société.

Tests : `node tests/smoke.mjs` couvre notamment Rolex/Cremo/Polyval, fast-food/franchise/restaurant, Uber Eats, noir/redressement, impôts/acomptes/retard, poursuite/opposition/saisie, amende, téléphone/PNJ/mission/actualité, montre/crypto/terrain, permis 16/16,5/17/18 et règle des 12 mois, Philippe 5,0/5 + avis Real Madrid + tarifs, moniteur/auto-école, football pro/transfert/blessure/sponsor, hockey, sponsoring société et ancienne sauvegarde sans champ extension.

Limites de cette extension : simulation simplifiée et volontairement jouable, pas un conseil fiscal/juridique/financier. Les règles du permis sont résumées pour le jeu ; les tarifs des autres auto-écoles, salaires, prix d’actifs, crypto, terrains et sponsoring sont fictifs.
