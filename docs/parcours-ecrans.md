# Les parcours clés, écran par écran

Ce document suit les parcours de l'application, dans l'ordre où une personne les vit : le client qui dépose une demande, le collaborateur qui la traite, l'administrateur qui règle l'outil. Les documents de conception décrivent quatre parcours : le quatrième, la saisie d'une demande reçue par téléphone, est rangé ici à la fin du parcours du collaborateur.

**Ce que ce document est, et ce qu'il n'est pas.** Les captures viennent de l'application finie, prises le 09/12/2026 sur le poste du responsable technique, avec la base de développement et ses données fictives. Ce n'est donc pas le prototype d'avant la construction : celui-ci se limite à [3 maquettes statiques](../_bmad-output/planning-artifacts/ux-designs/ux-coursenia-2026-11-03/mockups/) et à la description des écrans dans [EXPERIENCE.md](../_bmad-output/planning-artifacts/ux-designs/ux-coursenia-2026-11-03/EXPERIENCE.md). Ce document montre le résultat, écran par écran, pour qu'un lecteur puisse juger les parcours sans ouvrir l'application.

Sur les 14 écrans prévus par EXPERIENCE.md, 12 sont montrés ici. Les deux absents sont expliqués [plus bas](#écrans-sans-capture).

## Parcours 1 — Le client dépose une demande (téléphone)

Largeur d'écran : 390 pixels.

| Étape | Écran | Ce que la personne fait | Exigence |
|---|---|---|---|
| 1 | Déposer une demande | Elle remplit 5 champs obligatoires, 2 facultatifs, et coche une case | FR-1, FR-4 |
| 2 | Confirmation | Elle lit sa référence et peut la copier | FR-2, FR-3 |

| Formulaire vide | Formulaire rempli | Confirmation |
|---|---|---|
| ![Formulaire public vide](captures/parcours/01-formulaire.png) | ![Formulaire public rempli](captures/parcours/02-formulaire-rempli.png) | ![Écran de confirmation avec la référence](captures/parcours/03-confirmation.png) |

## Parcours 2 — Le collaborateur traite une demande (ordinateur)

Largeur d'écran : 1 366 pixels. Compte de test « collaborateur ».

| Étape | Écran | Ce que la personne fait | Exigence |
|---|---|---|---|
| 1 | Connexion | Elle saisit son email et son mot de passe | FR-6 |
| 2 | Mot de passe oublié | Si besoin, elle demande un lien par email | FR-7 |
| 3 | Tableau de bord | Elle voit ce qui attend : à prendre en charge, priorité haute, par statut, et ses demandes en cours | FR-19 |
| 4 | Liste des demandes | Elle cherche par nom, référence, société ou email, et filtre | FR-11, FR-12 |
| 5 | Détail d'une demande | Elle prend en charge, change la priorité ou la catégorie, ajoute une note, lit l'historique | FR-13 à FR-18 |
| 6 | Saisir une demande | Elle enregistre une demande reçue par téléphone ou par email | FR-25 |

**Connexion**

![Écran de connexion](captures/parcours/04-connexion.png)

**Mot de passe oublié**

![Écran « Mot de passe oublié »](captures/parcours/05-mot-de-passe-oublie.png)

**Tableau de bord**

![Tableau de bord du collaborateur](captures/parcours/06-tableau-de-bord.png)

**Liste des demandes, après une recherche sur « Dupont-Aïdi »**

![Liste des demandes filtrée par une recherche](captures/parcours/08-liste-recherche.png)

**Détail d'une demande qui vient d'arriver**

![Détail d'une demande nouvelle](captures/parcours/09-detail.png)

**Saisie interne**

![Formulaire de saisie interne](captures/parcours/10-saisie-interne.png)

## Parcours 3 — L'administrateur règle l'outil (ordinateur)

Compte de test « administrateur ». Le groupe « Administration » du menu n'apparaît que pour ce rôle.

| Étape | Écran | Ce que la personne fait | Exigence |
|---|---|---|---|
| 1 | Catégories | Elle ajoute, renomme ou désactive une catégorie | FR-20 |
| 2 | Paramètres | Elle règle le nom affiché, l'email de contact et la durée de conservation | FR-21 |
| 3 | Données personnelles | Elle efface les demandes d'une personne, ou supprime les demandes expirées | FR-22, FR-24 |
| 4 | Journal | Elle lit qui a fait quoi, par type d'événement | FR-26 |

**Catégories**

![Liste des catégories](captures/parcours/11-admin-categories.png)

**Paramètres**

![Paramètres généraux](captures/parcours/12-admin-parametres.png)

**Données personnelles**

![Effacement et suppression des données](captures/parcours/13-admin-donnees.png)

**Journal**

![Journal des événements](captures/parcours/14-admin-journal.png)

## Écrans sans capture

| Écran | Pourquoi |
|---|---|
| Comptes (`/equipe/admin/comptes`) | Dans la base de développement, cette liste affiche le nom et l'email d'un vrai compte. Ce dépôt est public : la capture n'est pas publiée. L'écran se montre en direct |
| Choisir un mot de passe (`/nouveau-mot-de-passe`) | Il ne s'ouvre qu'avec un lien reçu par email. Il est couvert par les tests automatiques, pas par ce parcours |

## Relecture des parcours par l'équipe du projet (09/12/2026)

**Ce n'est pas un test utilisateur.** Les scénarios 1 à 3 du [protocole](tests-utilisateurs.md) ont été joués en entier, et le scénario 4 seulement jusqu'à l'écran de détail, par un script, lancé par un assistant IA, sur l'application locale. Un script ne lit pas, n'hésite pas et ne se trompe pas : il ne dit rien de la facilité d'usage. Cette relecture sert à deux choses : vérifier que les scénarios sont jouables avant de déranger un testeur, et lister ce qu'il faudra regarder pendant les séances.

### Ce qui a été constaté

| Scénario | Constat | Mesure |
|---|---|---|
| 1. Déposer une demande | Le dépôt aboutit et affiche une référence | Référence `NOVA-2026-71427` |
| 2. Retrouver sa demande | La demande déposée est en tête de la liste | Première ligne |
| 3. Retrouver M. Dupont-Aïdi | La recherche sur le nom complet donne une seule ligne | « Dupont-Aïdi » : 1 ligne ; « Dupont » : 5 lignes |
| 4. Traiter la demande | Sur une demande nouvelle, les actions proposées sont « Prendre en charge » et « Classer sans suite » | Suite du scénario non jouée par le script |

### Ce qu'il faudra observer pendant les séances

Ce sont des questions, pas des défauts prouvés : seul un testeur peut y répondre.

| Écran | Question | Ce qui la fait poser |
|---|---|---|
| Formulaire, sur téléphone | Le testeur voit-il qu'il faut descendre jusqu'au bouton d'envoi ? | La page mesure environ 1 300 pixels de haut pour un écran de 844 : le bouton n'est pas visible à l'ouverture |
| Formulaire | La phrase « Les champs sans mention sont obligatoires » est-elle lue ? | Aucun astérisque : seuls les champs facultatifs sont marqués |
| Liste | Le testeur tape-t-il « Dupont » ou « Dupont-Aïdi » ? | « Dupont » donne 5 lignes, dont 3 demandes d'un autre client du même nom |
| Liste | Le texte d'aide du champ de recherche est-il compris ? | Il est coupé à l'écran à 1 366 pixels de large |
| Liste, sans filtre | La colonne « Responsable » est-elle vue ? | Elle est coupée à droite du tableau à 1 366 pixels de large |
| Détail | La priorité affichée deux fois gêne-t-elle ? | Une étiquette « Normale » et, juste dessous, une liste « Normale » |
| Détail | Le testeur trouve-t-il comment marquer la demande comme traitée ? | Sur une demande nouvelle, cette action n'est pas proposée avant la prise en charge |

### Ce qu'il faut préparer avant les séances

- La base de développement contenait 94 demandes ce jour-là, dont beaucoup laissées par les tests automatiques (noms commençant par « TEST- »). Le protocole en prévoit 50. Avant la première séance : `npm run donnees:vider`, puis `npm run donnees:remplir`.
- La demande déposée par cette relecture (`NOVA-2026-71427`, « Camille Essai ») ne part pas avec ce nettoyage, qui ne retire que les demandes « TEST- ». Elle s'efface par l'écran « Données personnelles », avec son email.
