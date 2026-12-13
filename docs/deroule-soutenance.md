# Déroulé minuté de la soutenance

Format confirmé le 09/12/2026 : **30 minutes d'oral**, démonstrations comprises, puis **30 minutes de questions**.

Le jeu compte 24 diapositives : 20 sont montrées, dans l'ordre ci-dessous, et 4 restent en réserve à la fin pour les questions. Ce qu'il faut dire sur chacune est dans la [fiche orale](fiche-orale.md).

## Minutage

| N° | Diapositive | Partie | Durée | Fin à |
|---|---|---|---|---|
| 1 | Nova Services | Le besoin | 1:00 | 1:00 |
| 2 | Des demandes recopiées à la main | Le besoin | 1:00 | 2:00 |
| 3 | Quatre utilisateurs, quatre parcours | Le besoin | 0:45 | 2:45 |
| 4 | Deux chemins, une seule application | Le besoin | 0:30 | 3:15 |
| 5 | Ce qui est dans le MVP, et ce qui n'y est pas | Le besoin | 1:00 | 4:15 |
| 6 | **Démonstration 1** : une demande, du dépôt au traitement | L'application | 4:00 | 8:15 |
| 7 | Du besoin aux stories | Construction | 0:45 | 9:00 |
| 8 | L'IA écrit, je garde la maîtrise | Construction | 1:30 | 10:30 |
| 9 | Serveur d'abord, sécurité dans la base | Construction | 1:30 | 12:00 |
| 10 | Des parcours aux écrans | Construction | 0:45 | 12:45 |
| 11 | Ce qui est testé, et ce que les tests ont trouvé | Construction | 1:00 | 13:45 |
| 12 | Chaque droit est vérifié à trois endroits | Construction | 1:00 | 14:45 |
| 13 | **Démonstration 2** : une demande classée et transmise sans recopie | Automatisation et agent | 2:30 | 17:15 |
| 14 | **Démonstration 3** : Nova répond, questionne, ou passe la main | Automatisation et agent | 2:30 | 19:45 |
| 15 | Évaluation de l'agent : 13 scénarios | Automatisation et agent | 1:00 | 20:45 |
| 16 | Du poste de développement à la production | Mise en ligne | 1:00 | 21:45 |
| 17 | Ce qui est prouvé par un essai | Mise en ligne | 1:15 | 23:00 |
| 18 | Rentable au-delà de 85 demandes par semaine | Bilan | 1:00 | 24:00 |
| 19 | Les limites que j'assume | Bilan | 1:15 | 25:15 |
| 20 | Ce que le projet démontre | Bilan | 0:45 | 26:00 |
| | **Total** | | **26:00** | |

Marge : 4 minutes. Ces durées sont des cibles, pas des mesures : elles sont à vérifier par une répétition chronométrée, à voix haute.

En réserve après la diapositive 20, dans cet ordre : les données et la vie d'une demande, la roadmap, la protection des données, l'exploitation et le support.

## Les trois démonstrations

- **Démonstration 1, 4 minutes** : déposer une demande, la retrouver dans la liste, la prendre en charge, fixer la priorité, ajouter une note, la marquer traitée. Puis, connecté en collaborateur, taper l'adresse d'une page d'administration : accès refusé. Ne pas montrer l'administration ni l'effacement.
- **Démonstration 2, 2 min 30** : un seul envoi, la demande complète. Montrer la ligne dans la feuille de suivi et l'email. Le cas « demande incomplète » et la demande piégée se disent en une phrase chacun.
- **Démonstration 3, 2 min 30** : une question dont la réponse est dans les documents, une question sans réponse, puis une demande de rappel validée sur Telegram. Si le temps manque, retirer la question sans réponse, pas la validation : c'est elle qui montre la maîtrise.

**Ne pas enchaîner les démonstrations 2 et 3 jusqu'à l'application.** Même si le lien est activé en production, une demande venue de l'agent y serait refusée : l'application exige l'accord du client, et l'agent ne le transmet pas. Pour les réunir, il faudrait d'abord que l'agent demande cet accord et le transmette, puis l'essayer de bout en bout. Seul un envoi direct au workflow, avec l'accord du client, a été essayé jusqu'à l'application, en local.

## Repères à surveiller pendant l'oral

| Moment | Heure cible |
|---|---|
| Début de la démonstration 1 | 4:15 |
| Fin de la démonstration 1 | 8:15 |
| Début de la démonstration 2 | 14:45 |
| Fin de la démonstration 3 | 19:45 |
| Début du bilan (diapositive 18) | 23:00 |

Si un repère est dépassé de plus d'une minute, raccourcir les diapositives 10, 15 et 18, dans cet ordre : dire le titre et le chiffre, puis passer. Ne pas raccourcir les démonstrations : c'est le produit que le jury est venu voir.

## Si une démonstration échoue

N8N et l'agent tournent sur un PC. Si Docker, le réseau ou un service extérieur ne répond pas : dire ce qui se passe en une phrase, lancer la vidéo enregistrée, continuer. Ne pas dépanner devant le jury. Les vidéos sont à enregistrer pendant la répétition ([avant-la-soutenance.md](avant-la-soutenance.md#6-répétition-et-plan-de-secours)).

## Pendant les 30 minutes de questions

- Les réponses préparées sont dans [questions-jury.md](questions-jury.md), et les idées à redire avec ses mots dans les [fiches de révision](fiches-de-revision.md).
- Les 24 exigences du sujet, chacune avec sa preuve, sont dans [reponse-au-sujet.md](reponse-au-sujet.md).
- La table des matières par livrable est dans [dossier-jury.md](dossier-jury.md). La version courte, une page par bloc, est dans [synthese-jury.md](synthese-jury.md).
- L'administration, le journal et l'effacement des données se montrent à ce moment-là, dans l'application, si une question y mène.
