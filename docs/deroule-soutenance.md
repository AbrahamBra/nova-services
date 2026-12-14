# Déroulé minuté de la soutenance

Format confirmé le 09/12/2026 : **30 minutes d'oral**, démonstrations comprises, puis **30 minutes de questions**.

Le jeu compte 30 diapositives : 27 sont montrées, dans l'ordre ci-dessous, et 3 restent en réserve à la fin pour les questions. Ce qu'il faut dire sur chacune est dans la [fiche orale](fiche-orale.md).

## Minutage

| N° | Diapositive | Partie | Durée | Fin à |
|---|---|---|---|---|
| 1 | Nova Services | Ouverture | 0:30 | 0:30 |
| 2 | Nova Services, du besoin au déploiement | Ouverture | 1:00 | 1:30 |
| 3 | Nova Services en trois écrans | Ouverture | 1:00 | 2:30 |
| 4 | Cinq parties, un seul projet | Ouverture | 0:30 | 3:00 |
| 5 | Du persona à l'exigence | 1. Cadrage et gestion de projet | 1:00 | 4:00 |
| 6 | Quatre briques, confrontées au marché | 1. Cadrage et gestion de projet | 0:45 | 4:45 |
| 7 | Prioriser, c'est écrire ce qu'on refuse | 1. Cadrage et gestion de projet | 0:45 | 5:30 |
| 8 | Une exigence, suivie du besoin au test | 1. Cadrage et gestion de projet | 1:00 | 6:30 |
| 9 | Rentable au-delà de 85 demandes par semaine | 1. Cadrage et gestion de projet | 1:00 | 7:30 |
| 10 | Deux chemins, une seule application | 2. Architecture de la solution | 0:30 | 8:00 |
| 11 | Serveur d'abord, sécurité dans la base | 2. Architecture de la solution | 1:00 | 9:00 |
| 12 | Les règles métier vivent dans la base | 2. Architecture de la solution | 0:45 | 9:45 |
| 13 | De la première maquette à l'écran réel | 2. Architecture de la solution | 0:45 | 10:30 |
| 14 | Chaque échange a son contrôle et son plan de secours | 2. Architecture de la solution | 0:45 | 11:15 |
| 15 | **Démonstration 1** : une demande, du dépôt au traitement | 3. Implémentation et automatisations | 3:30 | 14:45 |
| 16 | L'IA écrit, je garde la maîtrise | 3. Implémentation et automatisations | 1:15 | 16:00 |
| 17 | Ce qui est testé, et ce que les tests ont trouvé | 3. Implémentation et automatisations | 1:00 | 17:00 |
| 18 | Les cas d'usage IA, triés par valeur et par risque | 3. Implémentation et automatisations | 0:45 | 17:45 |
| 19 | **Démonstration 2** : une demande classée et transmise sans recopie | 3. Implémentation et automatisations | 2:30 | 20:15 |
| 20 | **Démonstration 3** : Nova répond, questionne, ou passe la main | 3. Implémentation et automatisations | 2:30 | 22:45 |
| 21 | Évaluation de l'agent : 13 scénarios | 3. Implémentation et automatisations | 0:45 | 23:30 |
| 22 | Du poste de développement à la production | 4. Déploiement | 1:00 | 24:30 |
| 23 | Ce qui est prouvé par un essai | 4. Déploiement | 1:00 | 25:30 |
| 24 | Chaque droit est vérifié à trois endroits | 5. Sécurité | 0:45 | 26:15 |
| 25 | Les limites que j'assume | Bilan | 1:00 | 27:15 |
| 26 | Ce que le projet démontre | Bilan | 0:45 | 28:00 |
| 27 | Où trouver chaque compétence | Bilan | questions | 28:00 |
| | **Total** | | **28:00** | |

Marge : 2 min. Ces durées sont des cibles, pas des mesures : elles sont à vérifier par une répétition chronométrée, à voix haute.

La diapositive 27 reste affichée pendant les questions. En réserve après elle, dans cet ordre : la roadmap, la protection des données, l'exploitation et le support.

## Les trois démonstrations

- **Démonstration 1, 3 min 30** : déposer une demande, la retrouver dans la liste, la prendre en charge, fixer la priorité, ajouter une note, la marquer traitée. Puis, connecté en collaborateur, taper l'adresse d'une page d'administration : accès refusé. Ne pas montrer l'administration ni l'effacement.
- **Démonstration 2, 2 min 30** : un seul envoi, la demande complète. Montrer la ligne dans la feuille de suivi et l'email. Le cas « demande incomplète » et la demande piégée se disent en une phrase chacun.
- **Démonstration 3, 2 min 30** : une question dont la réponse est dans les documents, une question sans réponse, puis une demande de rappel validée sur Telegram. Si le temps manque, retirer la question sans réponse, pas la validation : c'est elle qui montre la maîtrise.

**Ne pas enchaîner les démonstrations 2 et 3 jusqu'à l'application.** Même si le lien est activé en production, une demande venue de l'agent y serait refusée : l'application exige l'accord du client, et l'agent ne le transmet pas. Pour les réunir, il faudrait d'abord que l'agent demande cet accord et le transmette, puis l'essayer de bout en bout. Seul un envoi direct au workflow, avec l'accord du client, a été essayé jusqu'à l'application, en local.

## Repères à surveiller pendant l'oral

| Moment | Heure cible |
|---|---|
| Les écrans de l'application (diapositive 3) | 1:30 |
| Début de la démonstration 1 | 11:15 |
| Fin de la démonstration 1 | 14:45 |
| Début de la démonstration 2 | 17:45 |
| Fin de la démonstration 3 | 22:45 |
| Début du bilan (diapositive 25) | 26:15 |

Si un repère est dépassé de plus d'une minute, raccourcir les diapositives 14, 12, 13 et 21, dans cet ordre : dire le titre et le chiffre, puis passer. Ne pas raccourcir les démonstrations : c'est le produit que le jury est venu voir.

## Si une démonstration échoue

N8N et l'agent tournent sur un PC. Si Docker, le réseau ou un service extérieur ne répond pas : dire ce qui se passe en une phrase, lancer la vidéo enregistrée, continuer. Ne pas dépanner devant le jury. Les vidéos sont à enregistrer pendant la répétition ([avant-la-soutenance.md](avant-la-soutenance.md#6-répétition-et-plan-de-secours)).

## Pendant les 30 minutes de questions

- Les réponses préparées sont dans [questions-jury.md](questions-jury.md), et les idées à redire avec ses mots dans les [fiches de révision](fiches-de-revision.md).
- Les 24 exigences du sujet, chacune avec sa preuve, sont dans [reponse-au-sujet.md](reponse-au-sujet.md).
- La table des matières par livrable est dans [dossier-jury.md](dossier-jury.md). La version courte, une page par bloc, est dans [synthese-jury.md](synthese-jury.md).
- L'administration, le journal et l'effacement des données se montrent à ce moment-là, dans l'application, si une question y mène.
