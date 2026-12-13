# L'IA s'est trompée : dix exemples, et comment l'erreur a été vue

Le code de l'application a été écrit avec une IA. Ce document répond à une question : comment garder la maîtrise de ce qu'elle produit ? Il donne dix cas réels, tirés du [carnet d'usage de l'IA](carnet-ia.md#incidents-et-vérifications-notables), qui note 53 incidents. Les numéros renvoient à ce carnet.

## La méthode suivie pour chaque story

1. **Spécifier.** Une story, ses critères d'acceptation, les règles d'architecture à respecter.
2. **Générer.** L'IA écrit le code et les tests de la story, sur une branche.
3. **Vérifier.** Les tests automatiques, un essai à l'écran, puis une relecture critique par une autre IA qui ne connaît pas le raisonnement de la première. L'essai à l'écran a été fait par le porteur du projet sur les premières stories et la mise en ligne ; pour au moins 18 stories sur 32, il l'a confié à l'IA, qui a joué les critères dans un navigateur avec un compte de test ([carnet](carnet-ia.md)).
4. **Trier.** Chaque remarque de relecture est corrigée, reportée par écrit, ou écartée après vérification.
5. **Noter.** Ce que l'IA a produit, ce qui a été vérifié, ce qui a été corrigé.

## Dix exemples

| N° | Ce que l'IA avait produit ou affirmé | Comment l'erreur a été vue | Ce qui a été fait |
|---|---|---|---|
| 11 | La clé secrète du serveur pouvait écrire directement dans les tables et effacer l'historique | Relecture critique du code de la story 1.3 | Tout passe par des fonctions contrôlées. Un test le prouve à chaque exécution |
| 14 | Une adresse de retour (`/equipe/../connexion`) permettait de sortir de l'espace équipe après la connexion | Relecture critique de la story 1.4 | Adresse nettoyée ; nouveau test |
| 38 | Le texte d'une erreur pouvait partir vers l'outil de suivi avec un email ou un téléphone dedans | Relecture critique de la story 3.3 | Emails et téléphones masqués avant l'envoi ; test ajouté |
| 4 | La commande qui modifie la structure de la base pouvait viser n'importe quelle base, production comprise | Relecture critique | Refus hors de la base de développement ; la production demande un mot explicite |
| 43 | Le fichier des clés de production était chargé tout seul pendant une construction locale | Relecture de la story 3.1 | Fichier renommé ; la construction concernée a été supprimée |
| 22 | L'architecture promettait de passer les emails en production « sans changer le code ». C'était faux | Relecture : le code ne le permettait pas | Code corrigé, décision d'architecture réécrite |
| 4 | Un relecteur IA affirmait qu'un outil venait d'un paquet inconnu, donc suspect | Vérification à la source (`npm view`) : c'est le paquet officiel | Remarque écartée. Une relecture se vérifie aussi |
| 41 | La mention « PRODUCTION » affichée par l'hébergeur a fait croire que la base de production existait | Lecture d'une capture d'écran par le porteur du projet et l'IA | Vraie base de production créée |
| 48 | Le code a été mis en ligne avant que la base de production ait reçu ses modifications | Constat pendant la mise en ligne | Nouvelle règle : la base d'abord, le code ensuite |
| — | Dans ce dossier même, l'IA a écrit des faits faux avec aplomb : une durée de conservation, un email d'invitation qui n'existe pas, un nombre de sauvegardes | Deux relectures adversariales qui confrontent chaque affirmation au code et à l'historique | Erreurs corrigées dans les commits `2d70895` et `6ffd86a` |

## Ce que ces exemples montrent

- **Les tests ne suffisent pas.** La plupart de ces erreurs ont été trouvées par une relecture, pas par un test rouge.
- **L'IA se trompe avec assurance.** Rien dans son ton ne distingue une affirmation juste d'une affirmation fausse. Il faut une preuve : un test, une commande, une lecture du code.
- **Une relecture par une IA se vérifie aussi.** Une partie des remarques est fausse. Chaque remarque écartée l'a été après contrôle, et c'est noté.
- **Les erreurs les plus graves touchent la sécurité et la production**, pas l'affichage. C'est là que la relecture est obligatoire.

## Ce que je sais expliquer, et ce que je ne sais pas

- **Je sais expliquer** le chemin d'une demande, du formulaire à la base ; où chaque droit est vérifié ; pourquoi aucune table ne s'écrit directement ; ce que fait chaque tâche automatique.
- **Je ne sais pas encore expliquer** pourquoi le test de deux actions simultanées (story 2.7) a échoué deux fois : l'état final est correct, mais l'ordre de deux lignes d'historique est inversé. La cause n'est pas établie ([plan de tests](qualite/plan-de-tests.md#ce-qui-reste-ouvert)).
- **39 points reportés** restent ouverts sur 46, surtout des tests manquants ([deferred-work.md](../_bmad-output/implementation-artifacts/deferred-work.md)).
