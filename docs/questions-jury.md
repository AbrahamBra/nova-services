# Vingt-deux questions difficiles, et quoi répondre

Ces questions viennent d'une relecture sévère du dossier, faite le 07/12/2026 par une IA à qui l'on a demandé de jouer un jury. Elles visent les points faibles réels du projet. Pour chacune : la réponse courte, puis le document qui la prouve.

Règle : ne pas se défendre. Dire le fait, dire la limite, dire ce qui la réduit. Les réponses sont des appuis, à redire avec ses propres mots.

Les lignes marquées **à mettre à jour** changent dès que l'action correspondante de [avant-la-soutenance.md](avant-la-soutenance.md) est faite.

## 1. « Vous n'avez fait tester votre application à personne. Sur quoi repose l'affirmation qu'elle répond au besoin ? »

« Sur le cahier des charges d'abord, et c'est la première limite du projet. L'entreprise est fictive, mais ce n'est pas une excuse : trois personnes extérieures au projet suffisaient, et je ne l'ai pas fait à temps. Ce qui existe : quatre parcours écrits pas à pas, un protocole avec quatre scénarios et trois mesures, et une relecture des scénarios par un script, qui a donné sept points à observer. J'ai aussi montré l'application à quatre proches, sans la faire tester : l'un d'eux a vu qu'aucun email de confirmation n'arrivait. Et une maquette du même parcours a été testée par une personne. Ce que je n'ai pas : l'application essayée seule, par quelqu'un que j'observe. »

**À mettre à jour** après les séances de tests. Preuve : [tests-utilisateurs.md](tests-utilisateurs.md).

## 2. « Votre base de production est détruite maintenant. En combien de temps revenez-vous, et qui le fait si vous êtes à l'hôpital ? »

« Je vise un jour ouvré, et ce délai n'est pas mesuré. Ce qui est mesuré : une sauvegarde par jour depuis le 5 novembre, 32 sur 33 jours, et deux restaurations de test réussies dans une base jetable, en moins de 3 minutes. Le 7 décembre, la sauvegarde a aussi été restaurée à la main sur mon poste, en 3 minutes : j'ai retrouvé la phrase et déchiffré, l'assistant IA a lancé les autres commandes sous mon contrôle ; mais la base ne contenait que 2 demandes, et je n'ai ni créé de projet chez l'hébergeur ni basculé le site, ce qui est la partie longue. Et aujourd'hui, personne d'autre que moi ne sait la faire : c'est le risque le plus grave du projet, il est écrit dans le plan de continuité. »

**À mettre à jour** après la restauration réelle et la nomination d'un suppléant. Preuve : [continuite.md](exploitation/continuite.md), [restauration.md](exploitation/restauration.md).

## 3. « Vos sauvegardes sont téléchargeables par n'importe quel compte GitHub. Pourquoi le dépôt est-il public ? »

« Le dépôt est public pour que le jury puisse le lire, et parce que l'offre gratuite de GitHub ne permet de protéger la branche principale que sur un dépôt public. La sauvegarde est chiffrée en AES-256 avant d'être publiée, et la tâche vérifie qu'aucun texte en clair ne sort. La limite est réelle : un fichier téléchargé peut être attaqué hors ligne sans limite de temps, donc toute la protection repose sur une phrase de 32 caractères au moins. Pour un vrai client, les sauvegardes iraient dans un stockage privé. »

Preuve : [continuite.md](exploitation/continuite.md), section sur les sauvegardes ; [securite.md](securite.md). La raison donnée ici est celle que l'on peut déduire du dossier : la redire seulement si c'est bien la vôtre.

## 4. « Le référentiel demande SSO et MFA. Qu'avez-vous ? »

« Dans l'application : ni l'un ni l'autre. Ce qui réduit le risque : des comptes créés sur invitation seulement, un blocage de 15 minutes après 5 échecs, une session de 8 heures, et aucun client réel tant que la double authentification n'est pas en place. Elle est à l'étape 4 de la roadmap. »

**À mettre à jour** : la double authentification des comptes techniques (GitHub, Netlify, Supabase, etc.) est encore notée « Non vérifié ». Si elle est faite avant l'oral, le dire en premier. Preuve : [matrice-des-droits.md](matrice-des-droits.md).

## 5. « Quelle version tourne en production ? »

« Le pied de page dit v1.0.1, et ce numéro ne veut plus rien dire : il n'a pas bougé depuis le 6 novembre, alors que 11 migrations et les epics 4 et 5 ont été publiés depuis. Ma règle “une mise en ligne, un numéro” n'a pas été tenue : 2 numéros pour 23 fusions. Ce qui fait foi aujourd'hui est le numéro de commit affiché dans Netlify. »

Preuve : [compte-rendu-mise-en-production.md](exploitation/compte-rendu-mise-en-production.md), « Écarts avec les règles de mise en ligne ».

## 6. « Comment avez-vous calculé votre temps de réponse ? »

« Trente messages, en trois passages, le 7 décembre, depuis le PC qui héberge N8N. Je trie les trente temps : la médiane est le quinzième, 5,7 secondes ; le 95e centile est le vingt-neuvième, 10,9 secondes. Un message a pris 74 secondes, à cause d'une écriture lente dans la feuille Google. Trente messages, c'est peu : c'est un ordre de grandeur, pas une garantie. Et j'avais d'abord publié des chiffres faux, 5,9 et 8,4 : une relecture a trouvé l'erreur de calcul, elle est écrite dans le rapport. »

Preuve : [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md#latence).

## 7. « Treize scénarios écrits, joués et jugés par vous. Que valent-ils ? »

« Ce sont des tests de recette, pas une évaluation indépendante. J'ai écrit les scénarios, je les ai joués et j'ai jugé les réponses à la lecture, sans grille. La sortie brute des passages du 7 décembre n'a pas été conservée : il reste les temps et mon compte rendu. Ce qui est solide ne dépend pas de mon jugement : la validation humaine est câblée dans le workflow, donc aucune transmission ne peut partir sans elle. »

**À mettre à jour** si une autre personne écrit dix questions et que la sortie du script est gardée. Preuve : [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md), « Limites de l'évaluation ».

## 8. « Un client tape son mot de passe dans le chat. Où va-t-il ? »

« Chez le fournisseur du modèle, deux fois ; dans la mémoire de la conversation ; dans la feuille Google du journal ; et sur Telegram si l'échange déclenche une alerte. L'agent lui dit de ne plus le partager et de le changer, mais rien ne masque la donnée avant qu'elle parte. Ce n'est pas un garde-fou suffisant, et c'est pour cela que l'agent n'est pas ouvert au public : il tourne en local, sur des données fictives. Avant ouverture, il faut un masquage et un avertissement dans la fenêtre. »

Preuve : [garde-fous.md](../n8n/agent/garde-fous.md), « Limites connues ».

## 9. « Votre workflow classe trois catégories avec le modèle le plus cher. Pourquoi, et combien coûte une demande ? »

« Je ne l'ai pas mesuré, et le choix n'est pas justifié par une comparaison. J'ai mesuré l'agent, qui utilise le modèle le moins cher : environ 0,0005 dollar par message. Pour le workflow, j'ai pris le modèle le plus capable sans tester si un plus petit suffisait. Sur une tâche aussi simple, c'est probablement trop. La bonne méthode serait de rejouer les sept cas avec le petit modèle et de comparer. »

Preuve : [business-case.md](business-case.md), ligne « Non mesuré » ; [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md), « Coût ».

## 10. « Votre projet perd 930 euros par an à 50 demandes par semaine, et des outils de ticketing existent pour quelques euros par mois. Pourquoi construire ? »

« Sur le seul temps de recopie, oui, il perd de l'argent en dessous de 85 demandes par semaine. Et je n'ai pas comparé avec un outil du marché : c'est un manque du cadrage. Pour une vraie entreprise de cette taille, un outil existant serait sans doute le bon choix. Construire ne se justifie que par deux choses : les oublis évités, que je ne sais pas encore chiffrer, et un outil exactement à la mesure du besoin. C'est le pilote qui dirait si cela suffit. »

Preuve : [business-case.md](business-case.md).

## Douze questions de plus, pour trente minutes de questions

Elles viennent d'une deuxième relecture, faite le 09/12/2026 : une IA a joué le jury et cherché, pour trente questions probables, si le dossier y répond. Celles-ci n'avaient pas de réponse claire. Les quatre premières sont les plus probables.

### 11. « Qu'avez-vous fait vous-même, et qu'a fait l'IA ? »

« L'IA a écrit le code, les tests, les changements de la base et le premier jet des documents. Moi, j'ai décidé : le périmètre, les hypothèses du cahier des charges que j'ai validées une par une, ce qu'on ne construit pas. J'ai créé les comptes et les projets, et saisi toutes les clés moi-même, sans jamais les montrer à l'IA. Et j'ai contrôlé : les tests, les essais à l'écran, les relectures par une autre IA. »

Preuve : [carnet-ia.md](carnet-ia.md), une ligne par story.

### 12. « Vous dites que vous vérifiez à l'écran. Votre carnet dit que l'IA l'a fait à votre place. »

« C'est exact pour plus de la moitié des stories. J'ai fait l'essai moi-même sur les premières et sur la mise en ligne. Ensuite je l'ai confié à l'IA : elle joue les critères dans un navigateur, avec un compte de test, et me rend ce qu'elle a vu. C'est écrit story par story dans le carnet. Ce que je n'ai jamais délégué : les décisions, les clés, et le choix de fusionner. »

Preuve : [carnet-ia.md](carnet-ia.md), colonne « vérifié » : au moins 18 stories sur 32 portent « vérification déléguée ».

### 13. « Trente-deux stories en quelques jours. Avez-vous lu le code ? Sauriez-vous corriger un bug sans l'IA ? »

« Je sais expliquer le chemin d'une demande, du formulaire à la base, et où chaque droit est vérifié. Je ne sais pas écrire ce code seul, et il y a un échec de test que je ne sais pas expliquer : celui de deux actions faites au même instant. Ma compétence est de cadrer, de faire vérifier et de décider, pas de programmer. »

**À compléter par vous** : dites ce que vous avez réellement lu, et une chose que vous savez expliquer en détail. Le dossier ne le dit pas. Preuve : [exemples-usage-ia.md](exemples-usage-ia.md).

### 14. « Le titre dit "No Code". Pourquoi une application codée ? »

« Le sujet demande un développement assisté par l'IA : je décris, l'IA code, je contrôle. Je n'ai pas écrit de code à la main. La partie sans code au sens strict, c'est N8N : le workflow et l'agent sont assemblés par blocs. Et je n'ai pas comparé avec un outil no-code du marché : c'est un manque du cadrage. »

Preuve : [cahier-des-charges.md](cahier-des-charges.md) ; [n8n/README.md](../n8n/README.md).

### 15. « BMAD, c'est quoi, en une phrase ? »

« Une méthode pour construire avec une IA sans la laisser improviser : on écrit d'abord le besoin, puis les écrans et l'architecture, puis la liste des fonctions, et on construit une fonction à la fois, chacune décrite, générée, vérifiée et relue. »

**À compléter par vous** : la signification du sigle, que le dossier ne donne pas. Preuve : [prompts-formation.md](prompts-formation.md) ; [exemples-usage-ia.md](exemples-usage-ia.md).

### 16. « Combien d'heures y avez-vous passé, et combien ont coûté les outils d'IA ? »

« Je ne les ai pas comptées, et c'est un manque : le business case ne chiffre pas la construction. Ce que l'historique montre : 9 jours de travail avec des envois de code entre le 3 novembre et le 9 décembre, et 112 commits. Pour le coût, c'est un abonnement à l'assistant de code, pas une facture à l'usage. »

**À compléter par vous** : le prix de votre abonnement, et un ordre de grandeur en heures si vous pouvez l'estimer. Preuve : historique Git ; [business-case.md](business-case.md), ligne « Construction ».

### 17. « Est-ce un produit, ou trois exercices posés côte à côte ? Une demande déposée en ligne passe-t-elle par N8N ? »

« Aujourd'hui, ce sont trois briques qui marchent séparément. Une demande déposée sur le site ne passe pas par N8N. Dans l'autre sens, depuis le 7 décembre, le workflow enregistre ses demandes dans l'application, mais seulement sur mon poste. L'agent, lui, n'est pas relié. Le lien en production est la première étape de la suite. »

Preuve : [specifications-integration.md](conception/specifications-integration.md), chapitres 1 et 10.

### 18. « Le formulaire est public et quatorze écarts RGPD sont ouverts. Et si un inconnu dépose une vraie demande ? »

« Sa demande serait enregistrée, avec une information incomplète sur ses droits, et elle passerait par un serveur aux États-Unis. Je pourrais l'effacer par l'écran d'effacement. Aucun client n'est dirigé vers ce site, mais rien ne l'empêche techniquement : c'est pour cela que ces écarts sont à lever avant tout pilote. »

Preuve : [registre-rgpd.md](registre-rgpd.md).

### 19. « L'IA a écrit des faits faux dans votre dossier. Pourquoi croire vos chiffres ? »

« Parce qu'ils sont datés, que la commande qui les produit est écrite, et qu'ils ont été relus contre le code et l'historique par des IA qui ne connaissaient pas le raisonnement de la première. La dernière relecture, le 9 décembre, a encore trouvé des contradictions entre documents : elles sont corrigées. Je ne prétends pas qu'il n'en reste aucune. »

Preuve : [exemples-usage-ia.md](exemples-usage-ia.md) ; [plan-de-tests.md](qualite/plan-de-tests.md).

### 20. « Pourquoi Next.js, Supabase, Netlify et N8N ? Quelles alternatives avez-vous comparées ? »

« Au départ, pour l'application, je n'ai pas comparé plusieurs solutions : l'architecture a été proposée par l'IA à partir du besoin, et je l'ai validée sur deux critères, des règles de sécurité placées au plus près des données et des offres gratuites pour démarrer. En décembre, j'ai fait la comparaison complète : elle confirme Supabase et N8N, et elle me fait revoir le modèle d'IA. Pour les briques IA, deux choix sont argumentés : une recherche par mots-clés plutôt qu'une base vectorielle, parce qu'elle est gratuite et vérifiable ; un service d'email limité à l'envoi plutôt qu'un accès complet à une boîte. »

Preuve : [veille stratégique](veille-strategique.md) ; [architecture](../_bmad-output/planning-artifacts/architecture/architecture-coursenia-2026-11-03/architecture.md) ; [cadrage de l'agent](../n8n/agent/cadrage.md).

### 21. « Personne ne répond sur Telegram pendant trente minutes. Que devient le client ? »

« Rien n'est envoyé : la demande de rappel reste en attente, et un conseiller doit la reprendre à la main. Ce cas n'a pas été testé, et rien ne dit qui valide en mon absence. C'est une limite de l'agent tel qu'il est. »

Preuve : [cadrage.md](../n8n/agent/cadrage.md) ; [garde-fous.md](../n8n/agent/garde-fous.md).

### 22. « Les tests utilisateurs prennent une demi-journée, la double authentification un quart d'heure. Pourquoi n'était-ce pas fait plus tôt ? »

**À compléter par vous** : le dossier ne donne pas la raison, et vous seul la connaissez. Ne pas répondre « je n'avais pas d'utilisateurs » : le protocole demande des personnes extérieures au projet, pas des clients. Si les séances ont eu lieu avant l'oral, la réponse devient : « Elles ont été faites le …, avec … personnes ; voici ce qu'elles ont changé. »

Preuve : [tests-utilisateurs.md](tests-utilisateurs.md) ; [matrice-des-droits.md](matrice-des-droits.md).

## Ce que ces réponses ont en commun

Chaque réponse contient un fait mesuré, une limite dite sans détour, et ce qui la réduit ou ce qui est prévu. Un jury pardonne une limite assumée ; il ne pardonne pas une limite découverte.
