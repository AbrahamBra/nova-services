# Déroulé minuté de la soutenance

Format confirmé le 09/12/2026 : **30 minutes d'oral**, démonstrations comprises, puis **30 minutes de questions**.

Le jeu compte 24 diapositives : 19 sont montrées, dans l'ordre ci-dessous, et 5 restent en réserve à la fin pour les questions. Ce qu'il faut dire sur chacune est dans la [fiche orale](fiche-orale.md).

## Minutage

| N° | Diapositive | Partie | Durée | Fin à |
|---|---|---|---|---|
| 1 | Nova Services | Le besoin | 1:00 | 1:00 |
| 2 | Des demandes recopiées à la main | Le besoin | 1:00 | 2:00 |
| 3 | Quatre utilisateurs, quatre parcours | Le besoin | 0:45 | 2:45 |
| 4 | Ce qui est dans le MVP | Le besoin | 1:00 | 3:45 |
| 5 | **Démonstration 1** : l'application | L'application | 4:00 | 7:45 |
| 6 | Du besoin aux stories | Construction | 0:45 | 8:30 |
| 7 | L'IA écrit, je garde la maîtrise | Construction | 1:30 | 10:00 |
| 8 | Serveur d'abord, sécurité dans la base | Construction | 1:30 | 11:30 |
| 9 | Des parcours aux écrans | Construction | 0:45 | 12:15 |
| 10 | Ce qui est testé | Construction | 1:00 | 13:15 |
| 11 | Chaque droit vérifié à trois endroits | Construction | 1:00 | 14:15 |
| 12 | **Démonstration 2** : le workflow N8N | Automatisation et agent | 2:30 | 16:45 |
| 13 | **Démonstration 3** : l'agent Nova | Automatisation et agent | 2:30 | 19:15 |
| 14 | Évaluation de l'agent | Automatisation et agent | 1:00 | 20:15 |
| 15 | Du poste à la production | Mise en ligne | 1:00 | 21:15 |
| 16 | Ce qui est prouvé par un essai | Mise en ligne | 1:15 | 22:30 |
| 17 | Business case | Bilan | 1:00 | 23:30 |
| 18 | Les limites que j'assume | Bilan | 1:15 | 24:45 |
| 19 | Ce que le projet démontre | Bilan | 0:45 | 25:30 |
| | **Total** | | **25:30** | |

Marge : 4 min 30. Ces durées sont des cibles, pas des mesures : elles sont à vérifier par une répétition chronométrée, à voix haute.

En réserve après la diapositive 19, dans cet ordre : le fil de la soutenance, les données et la vie d'une demande, la roadmap, la protection des données, l'exploitation et le support.

## Les trois démonstrations

- **Démonstration 1, 4 minutes** : déposer une demande, la retrouver dans la liste, la prendre en charge, fixer la priorité, ajouter une note, la marquer traitée. Puis, connecté en collaborateur, taper l'adresse d'une page d'administration : accès refusé. Ne pas montrer l'administration ni l'effacement.
- **Démonstration 2, 2 min 30** : un seul envoi, la demande complète. Montrer la ligne dans la feuille de suivi et l'email. Le cas « demande incomplète » et la demande piégée se disent en une phrase chacun.
- **Démonstration 3, 2 min 30** : une question dont la réponse est dans les documents, une question sans réponse, puis une demande de rappel validée sur Telegram. Si le temps manque, retirer la question sans réponse, pas la validation : c'est elle qui montre la maîtrise.

**Si le lien avec l'application est activé en production avant l'oral**, les démonstrations 2 et 3 peuvent n'en faire qu'une, de 3 min 30 : le client écrit à l'agent, la validation se donne sur Telegram, le workflow classe, et la demande apparaît dans l'application en ligne avec sa référence. La marge passe alors à 6 minutes.

## Repères à surveiller pendant l'oral

| Moment | Heure cible |
|---|---|
| Début de la démonstration 1 | 3:45 |
| Fin de la démonstration 1 | 7:45 |
| Début de la démonstration 2 | 14:15 |
| Fin de la démonstration 3 | 19:15 |
| Début du bilan (diapositive 17) | 22:30 |

Si un repère est dépassé de plus d'une minute, raccourcir les diapositives 9, 14 et 17, dans cet ordre : dire le titre et le chiffre, puis passer. Ne pas raccourcir les démonstrations : c'est le produit que le jury est venu voir.

## Si une démonstration échoue

N8N et l'agent tournent sur un PC. Si Docker, le réseau ou un service extérieur ne répond pas : dire ce qui se passe en une phrase, lancer la vidéo enregistrée, continuer. Ne pas dépanner devant le jury. Les vidéos sont à enregistrer pendant la répétition ([avant-la-soutenance.md](avant-la-soutenance.md#6-répétition-et-plan-de-secours)).

## Pendant les 30 minutes de questions

- Les réponses préparées sont dans [questions-jury.md](questions-jury.md), et les idées à redire avec ses mots dans les [fiches de révision](fiches-de-revision.md).
- Les 24 exigences du sujet, chacune avec sa preuve, sont dans [reponse-au-sujet.md](reponse-au-sujet.md).
- La table des matières par livrable est dans [dossier-jury.md](dossier-jury.md). La version courte, une page par bloc, est dans [synthese-jury.md](synthese-jury.md).
- L'administration, le journal et l'effacement des données se montrent à ce moment-là, dans l'application, si une question y mène.
