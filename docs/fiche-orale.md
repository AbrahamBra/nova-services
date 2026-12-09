# Fiche pour l'oral : quoi dire sur chaque diapositive

Pour chacune des 24 diapositives : la phrase à dire, le chiffre à retenir, la limite à donner soi-même, et la question que le jury peut poser. Les durées sont dans le [déroulé minuté](deroule-soutenance.md). Les phrases sont des appuis, à redire avec ses propres mots : un texte récité s'entend.

Règle pour tout l'oral : montrer ce qui est fait avec sa preuve, et dire soi-même ce qui n'est pas fait.

## Ouverture et cadrage métier

### 1. Nova Services

- **À dire** : « Je présente Nova Services. C'est un seul projet, suivi du besoin d'un client jusqu'à l'exploitation en ligne : une application, une automatisation N8N et un agent IA. »
- **À retenir** : un projet, trois briques, trois démonstrations.

### 2. Le fil de la soutenance

- **À dire** : « Je suis huit étapes. Pour chacune, je montre ce qui est fait avec sa preuve, et je dis clairement ce qui n'est pas fait. »

### 3. Le problème

- **À dire** : « Nova Services reçoit des demandes par email et par téléphone, et les recopie à la main dans plusieurs fichiers. Résultat : des oublis, des doublons, et personne ne sait ce qui attend. »
- **Limite** : « L'entreprise est fictive, elle vient du cahier des charges. Je dirai chaque fois qu'un chiffre est une hypothèse. »
- **Question probable** : « Comment avez-vous validé le besoin ? » Par le cahier des charges, pas par des entretiens.

### 4. Quatre utilisateurs

- **À dire** : « Sophie, cliente, dépose une demande sans compte. Karim, technicien, la prend en charge. Nadia, à l'accueil, saisit les demandes reçues par téléphone. Claire, administratrice, gère les comptes et l'effacement des données. »
- **À retenir** : Sophie et Karim sont les parcours de la démonstration.

### 5. Le périmètre

- **À dire** : « J'ai choisi moins de fonctions, toutes testées. Par exemple, pas d'espace client avec compte : cela aurait multiplié le travail et les risques. »
- **Question probable** : « Pourquoi pas de pièces jointes ni d'email au client ? » C'est un arbitrage écrit dans le PRD, et c'est dans la roadmap.

### 6. Le business case

- **À dire** : « En vraie production, l'outil coûterait environ 2 300 € par an. Il devient rentable au-delà de 85 demandes par semaine. »
- **À retenir** : à 50 demandes, perte de 930 € ; à 200, gain de 3 180 €.
- **Limite** : « Ce sont des hypothèses : 2 minutes gagnées par demande, 35 € de l'heure. Le vrai gain, les oublis évités, n'est pas chiffré. »
- **Question probable** : « Votre projet perd de l'argent à 50 demandes ? » Oui, sur la seule recopie ; en dessous du seuil, il se justifie par les oublis évités, que je ne sais pas encore chiffrer.

## Pilotage, conception, architecture

### 7. Du besoin aux stories

- **À dire** : « Quatre temps : le PRD, puis l'UX et l'architecture, puis un backlog, puis la construction, une story à la fois. »
- **À retenir** : 5 epics, 32 stories, 106 critères d'acceptation.
- **Question probable** : « Un arbitrage ? » Le sixième epic, « bonus IA dans l'application », volontairement non construit.

### 8. La roadmap

- **À dire** : « Six jalons livrés, du cadrage le 3 novembre à l'agent le 16. Pour la suite, rien de réel n'entre dans l'application avant la continuité prouvée, la conformité et la double authentification. »
- **Limite** : « Ma règle “une mise en ligne, un numéro de version” n'a pas été tenue : deux numéros pour 23 fusions. »

### 9. Des parcours aux écrans

- **À dire** : « 4 parcours décrits pas à pas, 14 écrans spécifiés, 3 maquettes des écrans décisifs, un design system. L'accessibilité est contrôlée à chaque fusion. »
- **À montrer** : une maquette, puis l'écran réel.
- **Limite** : les tests utilisateurs, tant qu'ils ne sont pas faits.

### 10. L'architecture

- **À dire** : « Trois étages. Le navigateur affiche et ne parle jamais à la base. Le serveur contrôle chaque formulaire. La base vérifie elle-même chaque droit. Même un appel malveillant qui contourne l'écran est bloqué par la base. »
- **Question probable** : « Pourquoi Next.js et Supabase ? » Ils permettent d'écrire les règles de sécurité au plus près des données, sur des offres gratuites.

### 11. Les données et la vie d'une demande

- **À dire** : « 12 tables, modifiées seulement par 34 migrations. Une demande a 3 statuts. 12 opérations sont permises, tout le reste est refusé par la base. L'historique ne se modifie pas : on ajoute, on ne réécrit jamais. »
- **En clair** : une migration est un fichier qui décrit un changement de la base ; on les rejoue dans l'ordre pour reconstruire la même base partout.

### 12. L'IA écrit, je garde la maîtrise

- **À dire** : « Pour chaque story, je décris ce que je veux. L'IA écrit le code et les tests. Puis trois contrôles : les tests automatiques, un essai à l'écran, une relecture par une autre IA. L'essai à l'écran, je l'ai fait moi-même au début ; ensuite je l'ai confié à l'IA, avec un compte de test. Enfin je note ce qui a été corrigé. »
- **L'exemple à donner** : « L'IA avait laissé la clé secrète du serveur écrire directement dans les tables. C'est une relecture qui l'a vu, pas un test. Depuis, tout passe par des fonctions contrôlées, et un test le prouve à chaque exécution. »
- **Question probable** : « Comprenez-vous ce code ? » Dire ce qu'on sait expliquer (le chemin d'une demande, où chaque droit est vérifié) et ce qu'on ne sait pas encore expliquer (un test de deux actions simultanées). Voir [exemples-usage-ia.md](exemples-usage-ia.md).

## Démonstrations et agent

### 13. Démonstration 1 : l'application

1. Sophie dépose une demande et reçoit sa référence.
2. Karim se connecte et voit les demandes en attente.
3. Il prend la demande, fixe la priorité, ajoute une note, la marque traitée.
4. S'il reste du temps : Claire ouvre le journal et efface les données d'une personne.

- **Le geste qui marque** : connecté en collaborateur, taper l'adresse d'une page d'administration. L'accès est refusé.
- **Limite** : l'email de confirmation ne part pas en production, faute de nom de domaine.

### 14. Démonstration 2 : le workflow N8N

- **À dire** : « Avant, une personne lisait chaque demande, choisissait le service, recopiait et prévenait. Maintenant, un workflow reçoit la demande, l'IA la classe parmi trois catégories, une ligne s'écrit dans la feuille de suivi et un email part au bon service. »
- **À retenir** : 7 cas sur 7. Si l'IA échoue, la demande part « à trier », elle n'est pas perdue.
- **À dire en plus** : « Depuis le 7 décembre, la demande classée est aussi enregistrée dans l'application : elle apparaît dans l'espace équipe avec sa référence. Envoyée deux fois, elle n'est créée qu'une fois dans l'application. »
- **Limite** : « Ce lien est essayé en local, sur la base de développement. En production, il n'est pas activé. L'agent, lui, n'est pas encore relié. »

### 15. Démonstration 3 : l'agent Nova

1. « Combien coûte la maintenance de mon site ? » : il répond 49 € HT par mois et cite sa source.
2. « Avez-vous des bureaux à Marseille ? » : il dit qu'il n'a pas l'information.
3. Une demande de rappel : il demande l'accord, puis la validation se donne sur Telegram, **depuis le PC**.

- **À dire** : « C'est un agent parce qu'il choisit lui-même entre chercher, répondre, poser une question ou passer la main. Il n'a que deux outils, et aucune action ne part sans validation humaine. »

### 16. Évaluation de l'agent

- **À dire** : « 4 réponses justes sur 4, aucune réponse inventée sur 3 pièges, aucune transmission sans validation. Il annonce qu'il est une IA, trois fois sur trois. Temps de réponse médian : 5,7 secondes. »
- **Limite** : « J'ai écrit ces scénarios moi-même. C'est une recette, pas une preuve statistique. »
- **Histoire à raconter** : « En rejouant les tests le 7 décembre, 2 fiches de suivi sur 13 étaient coupées : la réflexion du modèle comptait dans un plafond trop bas. Corrigé, puis 26 exécutions sans erreur. »

## Qualité, sécurité, données

### 17. Tests et qualité

- **À dire** : « 1 554 tests du code et de la base, 246 dans un vrai navigateur, 30 contrôles d'accessibilité. Une fusion est refusée tant que les tests ne sont pas verts. »
- **Limite** : « 14 exécutions sur 97 ont été rouges, surtout des tests instables sur une base partagée. Un test reste inexpliqué. Pas testés : la charge, les utilisateurs réels, Firefox et Safari, l'intrusion. »

### 18. Sécurité

- **À dire** : « Chaque droit est vérifié à trois endroits : dans la base, sur le serveur, et par des tests qui essaient les accès interdits à chaque fusion. Aucun n'a réussi. »
- **Limite** : « Le référentiel demande SSO et MFA. Ils ne sont pas en place dans l'application. Ce qui réduit le risque : comptes sur invitation, blocage après 5 échecs, session de 8 heures, aucun client réel avant la double authentification. »

### 19. Protection des données

- **À dire** : « Un registre de six traitements. Les demandes sont gardées 2 ans, les sauvegardes 30 jours. Un écran efface les données d'une personne, et l'effacement est refait après une restauration. »
- **Limite** : « Quatorze écarts sur seize restent ouverts, à lever avant le premier client réel. C'est un démonstrateur : aucun client réel n'y est dirigé. »
- **Question probable** : « Pourquoi pas le consentement comme base légale ? » La personne demande un service ; un consentement obligatoire pour envoyer le formulaire ne serait pas libre.

## Déploiement et exploitation

### 20. Du poste à la production

- **À dire** : « Une branche par story, des tests obligatoires, une prévisualisation sur des données fictives, puis une mise en ligne automatique. Le retour arrière a été joué pour de vrai le 6 novembre : effectif en moins d'une minute. »
- **Limite** : « Le retour arrière ramène le code, pas la base. C'est pourquoi chaque changement de la base reste compatible avec la version précédente. »

### 21. Continuité

- **À dire** : « 32 sauvegardes planifiées sans échec en 33 jours, chiffrées, gardées hors de l'hébergeur de la base. Deux restaurations de test réussies. »
- **Histoire à raconter** : « Celle du 7 décembre a d'abord échoué. La cause : la base de test était en retard sur la production, deux colonnes d'une table interne. La tâche nomme maintenant la table en cause. Corrigé le jour même. »
- **À dire en plus** : « Le 7 décembre, la sauvegarde de la nuit a aussi été restaurée à la main sur mon poste, en 3 minutes. J'ai retrouvé la phrase secrète et déchiffré ; l'assistant IA a lancé les autres commandes, sous mon contrôle. »
- **Limite** : « La restauration dans un nouveau projet chez l'hébergeur, avec bascule du site, n'a jamais été jouée. Et une seule personne sait restaurer. »

### 22. Exploitation et support

- **À dire** : « Chaque besoin de suivi a son outil : le tableau de bord pour les demandes, Sentry pour les erreurs, les tâches GitHub pour les tests et les sauvegardes. Le support a deux niveaux. »
- **Limite** : « Pas de tableau de bord unique. Une tâche vérifie que le site répond et que la sauvegarde est récente. Elle est réglée pour toutes les 15 minutes, mais GitHub la lance avec des heures de retard : ce n'est ni une mesure de disponibilité ni une astreinte. »

## Bilan

### 23. Les limites que j'assume

- **À dire** : « Quatre limites. Pas de vrais utilisateurs. Une seule personne technique. Une sécurité et une conformité incomplètes. Des briques IA qui tournent sur un seul PC. Chacune a sa réponse dans la roadmap, et aucune n'est présentée comme une réalisation. »

### 24. Ce que le projet démontre

- **À dire** : « Cadrer un besoin, construire avec l'IA en gardant la maîtrise, sécuriser dans la base, exploiter avec des essais réels. »
- **Phrase de fin** : « Ce que j'ai appris : l'IA produit vite, et se trompe avec assurance. La valeur est dans la vérification. »

## Trois histoires à avoir en tête

Le jury retient les cas concrets. Ces trois-là sont vraies, datées et prouvées dans le dossier.

1. **La clé secrète qui pouvait tout écrire** (diapositive 12) : erreur de l'IA, vue par une relecture, corrigée, prouvée par un test.
2. **La restauration qui échoue un mois plus tard** (diapositive 21) : un essai régulier révèle un défaut que rien d'autre ne montrait.
3. **Les fiches de suivi coupées** (diapositive 16) : une mesure répétée trouve un défaut qu'un seul passage avait manqué.
