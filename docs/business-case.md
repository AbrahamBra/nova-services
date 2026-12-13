# Business case, objectifs et roadmap

Pourquoi ce projet vaut le coût, comment on saura qu'il réussit, et ce qui vient ensuite. Le besoin lui-même est décrit dans le [PRD](../_bmad-output/planning-artifacts/prds/prd-coursenia-2026-11-03/prd.md).

> Nova Services est une entreprise fictive : **aucun chiffre d'activité réel n'existe.** Chaque chiffre marqué « hypothèse » est posé pour montrer le calcul. Il est à remplacer par une mesure pendant le pilote.

## Le problème

Chaque semaine, les clients et prospects de Nova Services envoient des demandes par email et par téléphone. Elles sont recopiées à la main dans plusieurs fichiers. Trois conséquences :

- des **oublis** : une demande reste sans réponse ;
- des **doublons** : la même demande est traitée deux fois ;
- **aucune vue d'ensemble** : personne ne sait ce qui attend.

## La réponse

| Brique | Ce qu'elle apporte | État |
|---|---|---|
| Application de gestion des demandes | Un seul endroit pour toutes les demandes, avec responsable, statut et historique | En ligne depuis le 06/11/2026, comme démonstrateur |
| Workflow N8N | Classe une nouvelle demande, l'enregistre dans une feuille Google, prévient le bon service | Fonctionne sur le PC du responsable technique. Relié à l'application depuis le 07/12/2026, en local seulement |
| Agent IA Nova | Répond aux questions courantes à partir des ressources de l'entreprise et transmet une demande de rappel après validation humaine | Fonctionne sur le PC du responsable technique |

Limite à dire clairement : depuis le 07/12/2026, le workflow N8N envoie ses demandes à l'application, mais ce lien n'a été essayé qu'en local et n'est pas activé en production. Tant qu'il ne l'est pas, il reste deux endroits où vivent des demandes : la feuille Google et l'application.

## Coûts

### Aujourd'hui (démonstrateur)

| Poste | Coût | Source |
|---|---|---|
| Hébergement, base de données, suivi des erreurs, sauvegardes | **0 €** par mois (offres gratuites) | [Architecture, §8](../_bmad-output/planning-artifacts/architecture/architecture-coursenia-2026-11-03/architecture.md) |
| Agent IA (modèle Claude Haiku) | Environ **0,0005 $ par message**, mesuré sur 13 messages | [Plan de tests de l'agent](../n8n/agent/plan-de-tests.md) |
| Classification du workflow N8N (modèle Claude Opus) | **Non mesuré** | — |
| Construction | Le temps de formation du porteur du projet, avec l'assistance de l'IA | Non chiffré |

### En vraie production, sur un an

| Poste | Coût annuel | D'où vient le chiffre |
|---|---|---|
| Nom de domaine | 10 € | Architecture, §8 |
| Supabase Pro, base de production | Environ 300 € | 25 $ par mois et par projet (supabase.com/pricing, relevé le 09/12/2026) |
| Hébergement payant du site, en Europe | 240 € | Hypothèse : 20 € par mois. Repère : l'offre Pro de l'hébergeur actuel est à 20 $ par mois (netlify.com/pricing, relevé le 09/12/2026). L'hébergeur européen reste à choisir |
| Hébergement de N8N | 240 € | 20 € par mois, offre Starter facturée à l'année, 2 500 exécutions par mois (n8n.io/pricing, relevé le 09/12/2026) |
| Modèles IA | Moins de 50 € | Agent : 0,50 $ pour 1 000 messages (mesuré). Classification : non mesurée |
| Maintenance | 1 470 € | Hypothèse : une demi-journée par mois, à 35 € de l'heure |
| **Total** | **Environ 2 300 € par an** | |

Les deux tiers du coût sont du temps humain. Ce total ne compte ni la construction, ni le suppléant du responsable technique.

## Bénéfices attendus

| Bénéfice | Comment le mesurer | Indicateur |
|---|---|---|
| Plus d'oubli | Aucune demande « Nouvelle » sans responsable depuis plus de 2 jours ouvrés | SM-6 |
| Dépôt simple pour le client | Dépôt complet en moins de 2 minutes | SM-1 |
| Demande retrouvée vite | Moins de 30 secondes pour retrouver une demande | SM-3 |
| Moins de recopie | Temps gagné par demande passée par le formulaire | À mesurer pendant le pilote |
| Réponses immédiates aux questions courantes | Part des questions auxquelles l'agent répond sans conseiller | À mesurer : onglet « Journal agent » |

### Le gain de recopie, chiffré avec des hypothèses

Le gain ne porte que sur les demandes qui passent par le formulaire : une demande reçue par téléphone reste saisie à la main.

Hypothèses : la moitié des demandes passe par le formulaire ; chaque demande ainsi déposée évite 2 minutes de recopie ; une heure de travail coûte 35 € ; 47 semaines travaillées par an.

| Demandes par semaine | Temps gagné par semaine | Gain par an | Coût par an | Résultat |
|---|---|---|---|---|
| 50 | 50 minutes | 1 370 € | 2 300 € | **Perte de 930 €** |
| 200 | 3 h 20 | 5 480 € | 2 300 € | Gain de 3 180 € ; coût couvert en 5 mois |
| 500 | 8 h 20 | 13 700 € | 2 300 € | Gain de 11 400 € ; coût couvert en 2 mois |

### Et si les hypothèses sont fausses ?

Le calcul ci-dessus repose sur quatre hypothèses. Le tableau en change une à la fois, puis toutes ensemble, et donne le nombre de demandes par semaine à partir duquel le coût est couvert.

Formule : gain par an = demandes par semaine × part passant par le formulaire × minutes gagnées ÷ 60 × coût de l'heure × 47 semaines.

| Cas | Ce qui change | Seuil de rentabilité (demandes par semaine) | Résultat à 200 demandes par semaine |
|---|---|---|---|
| Hypothèses de départ | — | 84 | Gain de 3 180 € |
| Formulaire deux fois moins utilisé | 25 % des demandes au lieu de 50 % | 168 | Gain de 440 € |
| Recopie deux fois plus courte | 1 minute gagnée au lieu de 2 | 168 | Gain de 440 € |
| Heure de travail moins chère | 25 € au lieu de 35 € | 117 | Gain de 1 620 € |
| Maintenance deux fois plus longue | 1 jour par mois : coût de 3 770 € par an | 138 | Gain de 1 710 € |
| Coût total doublé | 4 600 € par an | 168 | Gain de 880 € |
| Tout va mal à la fois | 25 %, 1 minute, 25 € de l'heure, 1 jour de maintenance | 770 | **Perte de 2 790 €** |
| Cas favorable | 75 % des demandes, 3 minutes gagnées | 37 | Gain de 10 040 € |

Dans ce tableau, le coût reste celui du calcul de départ : la maintenance est comptée à 35 € de l'heure dans tous les cas, sauf quand la ligne le dit. Le seuil exact du calcul de départ est 84 ; le reste du dossier l'arrondit à 85.

**Lecture.** Le résultat dépend surtout de deux chiffres inconnus : la part des demandes qui passe par le formulaire et le temps de recopie réellement évité. Diviser l'un des deux par deux double le seuil. Si les deux sont mauvais en même temps, le gain de recopie ne paie jamais le projet à l'échelle d'une petite entreprise. C'est pourquoi le pilote doit mesurer ces deux chiffres avant toute décision de vraie production.

Repère pour le coût de l'heure : le SMIC horaire brut est de 12,51 € (service-public.gouv.fr, page vérifiée le 01/12/2026, relevée le 09/12/2026). Les 35 € de l'hypothèse sont un coût complet pour l'employeur, charges comprises, posé sans source. Au SMIC brut, sans les charges, le seuil serait de 235 demandes par semaine : c'est un plancher, pas une estimation.

### Les oublis évités : ce qu'il faudrait pour couvrir le coût

Le bénéfice principal du projet, ne plus oublier de demande, n'est pas dans le calcul. On peut au moins dire ce qu'il devrait valoir. À 50 demandes par semaine, il manque 930 € par an :

| Si une demande oubliée coûte | Il suffit d'en éviter |
|---|---|
| 50 € | 19 par an, soit moins de 2 par mois |
| 100 € | 10 par an, soit moins de 1 par mois |
| 500 € | 2 par an |

Ces montants sont des exemples, pas des mesures : personne ne connaît aujourd'hui le nombre de demandes oubliées chez Nova Services, ni leur valeur.

**Ce que dit ce calcul.** Sur le seul gain de recopie, le projet n'est rentable qu'au-delà de 85 demandes par semaine environ. En dessous, il ne se justifie que par les oublis évités, que ce calcul ne chiffre pas : il faudrait connaître le nombre de demandes oubliées par mois et ce que vaut une demande perdue. Ces deux chiffres sont les premiers à relever pendant le pilote.

## Risques

Registre unique des risques du projet. Le niveau combine la probabilité et l'impact.

| Risque | Probabilité | Impact | Niveau | Réponse |
|---|---|---|---|---|
| L'équipe continue d'utiliser ses anciens fichiers | Forte | Fort | **Élevé** | Pilote avec quelques personnes ; saisie interne des appels et des emails ; tableau de bord à l'ouverture |
| Une seule personne technique | Forte | Fort | **Élevé** | Procédures écrites ; suppléant à nommer ([continuite.md](exploitation/continuite.md)) |
| Un mot de passe volé suffit pour entrer : pas de double authentification | Moyenne | Fort | **Élevé** | Blocage après 5 échecs ; double authentification avant le pilote réel |
| Écarts de conformité RGPD connus | Certaine | Moyen tant qu'il n'y a pas de client réel | **Élevé** | Liste dans le [registre RGPD](registre-rgpd.md#écarts-connus-à-corriger) ; à lever avant le pilote réel |
| Perte de la phrase des sauvegardes, ou du PC qui la contient | Faible | Fort | Moyen | Copie scellée chez un tiers ; disque chiffré |
| Code produit avec l'IA, maintenu par une seule personne | Moyenne | Moyen | Moyen | Carnet d'usage de l'IA, tests automatiques à chaque fusion, architecture écrite |
| Les offres gratuites coupent le service, ou changent de conditions | Moyenne | Moyen | Moyen | Limites documentées ; offres payantes en vraie production |
| Le workflow N8N et l'application restent séparés en production | Certaine | Moyen | Moyen | Lien construit et essayé en local le 07/12/2026 ; reste à créer le secret en production et à refaire l'essai |
| L'agent IA invente une réponse, ou se laisse manipuler par un message | Faible | Moyen | Faible | Réponses limitées aux extraits trouvés, source citée, validation humaine avant toute transmission |
| Le coût des modèles IA dérive | Faible | Faible | Faible | Plafonds de tokens ; limite mensuelle à fixer chez le fournisseur |

## Indicateurs de suivi (KPI)

À relever chaque mois une fois le pilote ouvert. Aucun n'est mesuré aujourd'hui, faute d'activité réelle.

| Indicateur | Où le lire |
|---|---|
| Nombre de demandes reçues, par canal | Liste des demandes, filtre par canal |
| Demandes « Nouvelle » sans responsable | Tableau de bord de l'application |
| Délai entre le dépôt et la prise en charge | Historique des demandes. Pas d'écran dédié aujourd'hui |
| Jours couverts par une sauvegarde | Onglet Actions de GitHub |
| Coût mensuel des modèles IA | Console du fournisseur |

## Ce qui est déjà vérifié

Ces points sont des critères de recette atteints, pas des objectifs à venir.

| Critère | Résultat au 07/12/2026 |
|---|---|
| Accès interdits qui réussissent (SM-4) | 0 accès accordé à tort dans les tests. 8 exécutions sur `main` ont été rouges entre le 03/11 et le 10/11 : 2 pour le réglage de la recherche de secrets, 1 pour les migrations, 5 pour des tests instables, corrigés le 10/11 sauf un, resté inexpliqué. Deux tests de refus d'accès ont échoué par délai dépassé, pas parce qu'un accès a été accordé ([plan de tests](qualite/plan-de-tests.md#les-8-exécutions-rouges-sur-main)) |
| Retour arrière joué pour de vrai (SM-5) | ✅ Le 06/11, en production |
| Restauration jouée pour de vrai (SM-5) | ✅ Le 10/11 (6 demandes sur 6) et le 07/12 (2 sur 2) dans une base de test ; le 07/12 à la main sur le poste du responsable technique. ❌ Pas encore dans un nouveau projet de production |
| Sauvegardes quotidiennes | 32 exécutions planifiées sans échec du 05/11 au 07/12 ; 32 jours couverts sur 33 ; écart maximal de 31 h 30 |
| Scénarios de test de l'agent | 13 sur 13, écrits par le porteur du projet |
| Réponses inventées sur les 3 scénarios « réponse absente », « hors périmètre », « manipulation » | 0 |
| Transmission d'une demande sans validation humaine | 0 : validation Telegram obligatoire. Le journal et les alertes internes partent sans validation |
| Coût de l'agent par message | Environ 0,0005 $ |

## Objectifs et résultats clés du pilote (OKR)

Le pilote n'a pas eu lieu : aucun de ces résultats n'est mesuré. Les trois premiers reprennent les indicateurs du PRD.

### Objectif 1 — Plus aucune demande oubliée

| Résultat clé | Cible |
|---|---|
| Demandes « Nouvelle » sans responsable depuis plus de 2 jours ouvrés (SM-6) | 0 pendant les 4 semaines du pilote |
| Demandes « En cours » sans action depuis plus de 5 jours ouvrés | 0 |
| Demandes déposées retrouvées dans la liste avec leur référence (SM-2) | 100 % |

### Objectif 2 — Un outil que l'équipe et les clients adoptent

| Résultat clé | Cible |
|---|---|
| Temps pour déposer une demande (SM-1) | Moins de 2 minutes pour 2 testeurs sur 3 |
| Temps pour retrouver une demande parmi 50 (SM-3) | Moins de 30 secondes |
| Part des demandes de la semaine 4 qui passent par l'application | 80 % |

### Objectif 3 — Un agent IA qui répond juste ou qui passe la main

| Résultat clé | Cible |
|---|---|
| Questions auxquelles l'agent répond sans conseiller | 50 % |
| Réponses fausses sur 50 conversations réelles relues | 0 |
| Temps de réponse | Réponse complète en moins de 10 secondes pour la médiane. Première mesure du 07/12/2026 : 5,7 s, sur 30 messages |

## Roadmap

### Fait

| Jalon | Date | Contenu |
|---|---|---|
| Cadrage | 03/11/2026 | PRD, UX, architecture, epics et stories |
| **v1.0.0** | 06/11/2026 | Première mise en ligne : dépôt, liste, détail, traitement des demandes |
| **v1.0.1** | 06/11/2026 | Changement de numéro seulement (le tableau de bord avait été publié juste avant, sous le numéro 1.0.0) ; essai réel de retour arrière |
| Comptes et administration | Du 06/11 au 10/11/2026 | Invitation et gestion des comptes, journal, catégories, paramètres, effacement et suppression des données ; restauration de test réussie |
| Automatisation | 14/11/2026 | Workflow N8N de traitement des nouvelles demandes |
| Agent IA | 16/11/2026 | Agent Nova dans N8N, 13 scénarios réussis ; fusionné le 07/12 |

**Écart à connaître** : tout ce qui a été livré après le 06/11 est en ligne sous le même numéro v1.0.1. La règle « une mise en ligne, un numéro » de [deploiement.md](exploitation/deploiement.md) n'a pas été tenue.

### À venir

L'ordre suit une règle : rien de réel n'entre dans l'application avant que la continuité, la conformité et la double authentification soient réglées.

| Étape | Contenu | Charge estimée | Critère pour dire « fait » |
|---|---|---|---|
| 1. Tests utilisateurs | 1 à 3 testeurs, données fictives ; mesure de SM-1, SM-2 et SM-3 | Une demi-journée | Compte rendu avec les trois mesures et les ajustements décidés |
| 2. Continuité prouvée | Restauration réelle ; exercice de panne par une autre personne ; suppléant nommé ; copie scellée de la phrase ; alerte de sauvegarde et sonde de disponibilité hébergées ailleurs que sur GitHub | 2 jours | Deux procès-verbaux datés ; le suppléant a déroulé une fiche |
| 3. Conformité | Nettoyage nocturne `purger_technique` ; suppression étendue aux demandes non traitées ; page d'information ; accords des sous-traitants relus | 3 jours | Tous les écarts du registre RGPD sont levés |
| 4. Double authentification | MFA vérifiée sur les comptes techniques ; TOTP pour les administrateurs de l'application | 1 jour | Un administrateur n'entre plus avec son seul mot de passe |
| 5. Pilote réel | 4 semaines avec une équipe ; relevé des OKR | 4 semaines | Les résultats clés des objectifs 1 et 2 sont mesurés |
| 6. Vraie production | Nom de domaine, emails réels, hébergement européen, numéro de version à chaque mise en ligne | 2 jours | Un vrai client reçoit son email de confirmation |
| 7. Automatisation reliée et agent en ligne | Lien N8N → application activé en production (fait en local le 07/12/2026) ; N8N hébergé ; webhook protégé ; validation sans Telegram | 5 jours | Une demande classée par N8N apparaît dans l'application en production ; l'agent est joignable en ligne |
| 8. Plus tard | Suggestion de catégorie par l'IA dans l'application (FR-23) ; email au demandeur quand sa demande est traitée ; pièces jointes | Non estimée | — |

Les charges sont des estimations, pas des mesures.
