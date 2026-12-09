# Dix questions difficiles, et quoi répondre

Ces questions viennent d'une relecture sévère du dossier, faite le 07/12/2026 par une IA à qui l'on a demandé de jouer un jury. Elles visent les points faibles réels du projet. Pour chacune : la réponse courte, puis le document qui la prouve.

Règle : ne pas se défendre. Dire le fait, dire la limite, dire ce qui la réduit. Les réponses sont des appuis, à redire avec ses propres mots.

Les lignes marquées **à mettre à jour** changent dès que l'action correspondante de [avant-la-soutenance.md](avant-la-soutenance.md) est faite.

## 1. « Vous n'avez montré votre application à personne. Sur quoi repose l'affirmation qu'elle répond au besoin ? »

« Sur le cahier des charges seulement, et c'est la première limite du projet. L'entreprise est fictive : je n'avais pas d'utilisateurs à interroger. Ce que j'ai fait à la place : quatre parcours écrits pas à pas, un protocole de tests avec quatre scénarios et trois mesures, prêt à être joué. Ce que je n'ai pas : les résultats. »

**À mettre à jour** après les trois séances de tests. Preuve : [tests-utilisateurs.md](tests-utilisateurs.md).

## 2. « Votre base de production est détruite maintenant. En combien de temps revenez-vous, et qui le fait si vous êtes à l'hôpital ? »

« Je vise un jour ouvré, et ce délai n'est pas mesuré. Ce qui est mesuré : une sauvegarde par jour depuis le 5 novembre, 32 sur 33 jours, et deux restaurations de test réussies dans une base jetable, en moins de 3 minutes. Le 7 décembre, j'ai aussi restauré à la main sur mon poste, avec la phrase de chiffrement, en 3 minutes : mais la base ne contenait que 2 demandes, et je n'ai ni créé de projet chez l'hébergeur ni basculé le site, ce qui est la partie longue. Et aujourd'hui, personne d'autre que moi ne sait la faire : c'est le risque le plus grave du projet, il est écrit dans le plan de continuité. »

**À mettre à jour** après la restauration réelle et la nomination d'un suppléant. Preuve : [continuite.md](exploitation/continuite.md), [restauration.md](exploitation/restauration.md).

## 3. « Vos sauvegardes sont téléchargeables par n'importe quel compte GitHub. Pourquoi le dépôt est-il public ? »

« Le dépôt est public pour que le jury puisse le lire, et parce que l'offre gratuite de GitHub ne permet de protéger la branche principale que sur un dépôt public. La sauvegarde est chiffrée en AES-256 avant d'être publiée, et la tâche vérifie qu'aucun texte en clair ne sort. La limite est réelle : un fichier téléchargé peut être attaqué hors ligne sans limite de temps, donc toute la protection repose sur une phrase de 32 caractères au moins. Pour un vrai client, les sauvegardes iraient dans un stockage privé. »

Preuve : [continuite.md](exploitation/continuite.md), section sur les sauvegardes ; [securite.md](securite.md). La raison donnée ici est celle que l'on peut déduire du dossier : la redire seulement si c'est bien la vôtre.

## 4. « Le référentiel demande SSO et MFA. Qu'avez-vous ? »

« Dans l'application : ni l'un ni l'autre. Ce qui réduit le risque : des comptes créés sur invitation seulement, un blocage de 15 minutes après 5 échecs, une session de 8 heures, et aucun client réel tant que la double authentification n'est pas en place. Elle est à l'étape 4 de la roadmap. »

**À mettre à jour** : la double authentification des comptes techniques (GitHub, Netlify, Supabase, etc.) est encore notée « Non vérifié ». Si elle est faite avant l'oral, le dire en premier. Preuve : [matrice-des-droits.md](matrice-des-droits.md).

## 5. « Quelle version tourne en production ? »

« Le pied de page dit v1.0.1, et ce numéro ne veut plus rien dire : il n'a pas bougé depuis le 6 novembre, alors que 11 migrations et les epics 4 et 5 ont été publiés depuis. Ma règle “une mise en ligne, un numéro” n'a pas été tenue : 2 numéros pour 22 fusions. Ce qui fait foi aujourd'hui est le numéro de commit affiché dans Netlify. »

Preuve : [compte-rendu-mise-en-production.md](exploitation/compte-rendu-mise-en-production.md), « Écarts avec les règles de mise en ligne ».

## 6. « Comment avez-vous calculé votre temps de réponse ? »

« Trente messages, en trois passages, le 7 décembre, depuis le PC qui héberge N8N. Je trie les trente temps : la médiane est le quinzième, 5,7 secondes ; le 95e centile est le vingt-neuvième, 10,9 secondes. Un message a pris 74 secondes, à cause d'une écriture lente dans la feuille Google. Trente messages, c'est peu : c'est un ordre de grandeur, pas une garantie. Et j'avais d'abord publié des chiffres faux, 5,9 et 8,4 : une relecture a trouvé l'erreur de calcul, elle est écrite dans le rapport. »

Preuve : [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md#latence).

## 7. « Treize scénarios écrits, joués et jugés par vous. Que valent-ils ? »

« Ce sont des tests de recette, pas une évaluation indépendante. J'ai écrit les scénarios, je les ai joués et j'ai jugé les réponses à la lecture, sans grille. La sortie brute des passages du 7 décembre n'a pas été conservée : il reste les temps et mon compte rendu. Ce qui est solide ne dépend pas de mon jugement : la validation humaine est câblée dans le workflow, donc aucune transmission ne peut partir sans elle. »

**À mettre à jour** si une autre personne écrit dix questions et que la sortie du script est gardée. Preuve : [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md), « Limites de l'évaluation ».

## 8. « Un client tape son mot de passe dans le chat. Où va-t-il ? »

« Chez le fournisseur du modèle, dans la feuille Google du journal, et sur Telegram si la conversation est transmise. L'agent lui dit de ne plus le partager et de le changer, mais rien ne masque la donnée avant qu'elle parte. Ce n'est pas un garde-fou suffisant, et c'est pour cela que l'agent n'est pas ouvert au public : il tourne en local, sur des données fictives. Avant ouverture, il faut un masquage et un avertissement dans la fenêtre. »

Preuve : [garde-fous.md](../n8n/agent/garde-fous.md), « Limites connues ».

## 9. « Votre workflow classe trois catégories avec le modèle le plus cher. Pourquoi, et combien coûte une demande ? »

« Je ne l'ai pas mesuré, et le choix n'est pas justifié par une comparaison. J'ai mesuré l'agent, qui utilise le modèle le moins cher : environ 0,0005 dollar par message. Pour le workflow, j'ai pris le modèle le plus capable sans tester si un plus petit suffisait. Sur une tâche aussi simple, c'est probablement trop. La bonne méthode serait de rejouer les sept cas avec le petit modèle et de comparer. »

Preuve : [business-case.md](business-case.md), ligne « Non mesuré » ; [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md), « Coût ».

## 10. « Votre projet perd 930 euros par an à 50 demandes par semaine, et des outils de ticketing existent pour quelques euros par mois. Pourquoi construire ? »

« Sur le seul temps de recopie, oui, il perd de l'argent en dessous de 85 demandes par semaine. Et je n'ai pas comparé avec un outil du marché : c'est un manque du cadrage. Pour une vraie entreprise de cette taille, un outil existant serait sans doute le bon choix. L'objet de ce projet est de montrer que je sais cadrer, construire, sécuriser et exploiter un produit avec l'IA, pas de prouver qu'il fallait le construire. »

Preuve : [business-case.md](business-case.md).

## Ce que ces réponses ont en commun

Chaque réponse contient un fait mesuré, une limite dite sans détour, et ce qui la réduit ou ce qui est prévu. Un jury pardonne une limite assumée ; il ne pardonne pas une limite découverte.
