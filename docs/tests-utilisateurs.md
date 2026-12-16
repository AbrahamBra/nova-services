# Tests utilisateurs : protocole et compte rendu

**État au 16/12/2026 : le protocole est prêt, ses séances sur l'application ne sont pas encore faites.** Les tableaux de résultats sont donc vides. Deux choses existent en dehors du protocole, et elles ne le remplacent pas : des retours informels sur l'application, et le test d'une maquette par une personne. Elles sont dans [Premiers retours, hors protocole](#premiers-retours-hors-protocole).

Ces tests mesurent trois indicateurs du [PRD](../_bmad-output/planning-artifacts/prds/prd-coursenia-2026-11-03/prd.md) : SM-1, SM-2 et SM-3. Ils vérifient aussi que les parcours clés se font sans aide.

## Protocole

| Point | Choix |
|---|---|
| Testeurs | De 1 à 3 personnes qui n'ont pas participé au projet. Trois est la cible : c'est le chiffre du support de la formation (séquence 9, « le groupe pilote ») et du PRD (indicateurs SM-1 et SM-3). Un ou deux testeurs sont un repli, à annoncer comme tel. Ordre de priorité si on n'en trouve pas 3 : d'abord une personne peu à l'aise avec l'informatique, puis une personne qui traite des demandes de clients dans son métier, puis une personne au choix |
| Durée | 20 minutes par personne |
| Lieu | Une séance par personne, en présence ou en visio avec partage d'écran |
| Environnement | L'application de développement, avec ses données fictives. Jamais la production |
| Données | Le jeu d'essai (`npm run donnees:remplir`), complété pour atteindre 50 demandes ; un compte de test « collaborateur » |
| Matériel | Le téléphone du testeur pour le scénario 1, un ordinateur pour les scénarios 2 et 3 ; un chronomètre |
| Règle de l'observateur | Il lit la consigne, puis se tait. Il n'aide pas. Il note le temps, les hésitations, les erreurs et les phrases dites à voix haute |
| Données personnelles | Le testeur utilise un nom et un email fictifs. Rien de personnel n'est saisi ni noté. Les testeurs sont désignés par T1, T2, T3 |

### Scénario 1 — Déposer une demande (SM-1 et SM-2)

**Consigne lue au testeur** : « Vous êtes client de Nova Services. Votre imprimante ne fonctionne plus depuis ce matin. Signalez-le avec cette page, sur votre téléphone. »

- Le chronomètre démarre à l'ouverture de la page. Il s'arrête à l'écran de confirmation.
- Le testeur lit à voix haute la référence affichée. L'observateur la note.
- **Cible SM-1** : moins de 2 minutes pour au moins 2 testeurs sur 3.
- Avec moins de 3 testeurs, la cible du PRD ne peut pas être vérifiée telle qu'elle est écrite : voir [Lecture des résultats](#lecture-des-résultats-selon-le-nombre-de-testeurs).

### Scénario 2 — Retrouver sa demande dans la liste (SM-2)

**Consigne** : « Vous êtes maintenant un membre de l'équipe Nova. Connectez-vous et retrouvez la demande que vous venez de déposer. »

- L'observateur vérifie que la référence notée au scénario 1 est bien dans la liste.
- **Cible SM-2** : toutes les demandes déposées sont retrouvées (3 sur 3 avec trois testeurs).

### Scénario 3 — Retrouver une demande précise parmi 50 (SM-3)

**Consigne** : « Une cliente, Mme Dupont-Aïdi, vous appelle pour savoir où en est sa demande. Retrouvez-la. »

- Le chronomètre démarre à la fin de la consigne. Il s'arrête quand le détail de la demande est ouvert.
- **Cible SM-3** : moins de 30 secondes.

### Scénario 4 — Traiter une demande (parcours UJ-2, sans chronomètre)

**Consigne** : « Revenez à la demande que vous avez déposée, celle de l'imprimante. Prenez-la en charge, mettez-la en priorité haute, ajoutez une note, puis marquez-la comme traitée. »

- Le scénario porte sur la demande déposée au scénario 1 : elle est nouvelle et sans responsable pour chaque testeur. La première version disait « cette demande », celle de Dupont-Aïdi, que le jeu d'essai contient déjà prise en charge et en priorité haute : le scénario ne pouvait pas être joué. Corrigé le 13/12/2026, avant toute séance.

- L'observateur note seulement : réussi sans aide, réussi avec hésitation, ou abandonné.

### Trois questions à la fin

1. Qu'est-ce qui vous a gêné ?
2. Qu'est-ce qui vous a semblé clair ?
3. Si vous pouviez changer une seule chose, laquelle ?

### Lecture des résultats selon le nombre de testeurs

La règle est fixée avant les séances, pour ne pas l'arranger après.

| Testeurs | SM-1 (dépôt en moins de 2 min) | SM-2 (demande retrouvée) | SM-3 (retrouver en moins de 30 s) | Ce qu'on peut dire |
|---|---|---|---|---|
| 3 | Atteinte si 2 sur 3 | Atteinte si 3 sur 3 | Atteinte si 3 sur 3 | Les cibles du PRD sont vérifiées comme écrites |
| 2 | Atteinte si 2 sur 2 ; sinon « non atteinte » | Atteinte si 2 sur 2 | Atteinte si 2 sur 2 | « Vérifié sur 2 testeurs au lieu de 3 » |
| 1 | Le temps est donné, sans conclure | Oui ou non | Le temps est donné, sans conclure | « Une séance : les défauts d'usage sont observés, les cibles ne sont pas vérifiées » |

Dans tous les cas, les observations (hésitations, erreurs, phrases dites) comptent autant que les temps : c'est elles qui décident des ajustements.

### En fin de séance, si le testeur a encore dix minutes

Lui demander d'écrire dix questions qu'un client poserait à l'assistant de Nova Services, sans lui montrer la base de connaissances. Ces questions servent à l'[évaluation de l'agent IA](../n8n/agent/rapport-evaluation.md), dont les questions ont jusqu'ici été écrites par l'équipe du projet. Elles ne font pas partie des tests utilisateurs.

## Résultats

Séances : date à noter.

| Mesure | T1 | T2 | T3 | Cible | Atteinte ? |
|---|---|---|---|---|---|
| Scénario 1 : temps de dépôt | | | | Moins de 2 min pour 2 sur 3 | |
| Scénario 2 : demande retrouvée dans la liste | | | | 3 sur 3 | |
| Scénario 3 : temps pour retrouver la demande | | | | Moins de 30 s | |
| Scénario 4 : traitement de la demande | | | | Réussi sans aide | |

### Observations

| Testeur | Scénario | Ce qui s'est passé | Gravité (bloquant, gênant, détail) |
|---|---|---|---|
| | | | |

### Réponses aux trois questions

| Testeur | Gêne | Clair | À changer |
|---|---|---|---|
| T1 | | | |
| T2 | | | |
| T3 | | | |

## Ajustements décidés

Pour chaque observation retenue : ce qui change, ou pourquoi rien ne change.

| Observation | Décision | Fait le |
|---|---|---|
| | | |

## Premiers retours, hors protocole

Cette partie a été écrite le 16/12/2026. Elle ne compte pas dans les résultats ci-dessus, et ne vérifie aucune cible du PRD.

### L'application, montrée à quatre proches

Entre fin novembre et début décembre 2026, le porteur du projet a montré l'application à quatre proches, sur son téléphone, sans aller jusqu'au bout du parcours. C'est une présentation, pas un test : rien n'a été chronométré ni noté sur le moment, et ces lignes sont écrites de mémoire.

| Retour | Ce qu'on en fait |
|---|---|
| L'application est jugée claire | Rien à conclure : l'avis vient de proches, et personne n'a été observé en autonomie |
| Aucun email de confirmation n'arrive | Manque réel, déjà connu : l'envoi d'emails n'est pas activé sur le site en ligne. Il fait partie de l'étape « vraie production » de la [roadmap](business-case.md#roadmap) |
| Une remarque sur le design | Le détail n'a pas été noté : elle ne peut pas être traitée |

**Ce que le porteur du projet en retient** : il avait cru qu'une petite remarque ne valait pas la peine d'être notée. L'email absent montre le contraire. Pour les séances, chaque remarque est écrite tout de suite, même un détail.

### Une maquette du même parcours, testée par une personne

Le 14/12/2026, un collègue du porteur du projet, technicien de maintenance, a testé seul une maquette cliquable. Elle vient d'un autre exercice de la formation (projet UMARIS) et reprend un parcours proche. **Ce n'est pas l'application Nova Services**, et ce test est postérieur à sa construction : il n'a pas servi à la concevoir.

| Mission | Temps | Cible de l'exercice | Résultat |
|---|---|---|---|
| Déposer une demande | 1 min 21 s | 2 min | Réussie |
| Retrouver une demande | 12 s | 30 s | Réussie |
| Voir que l'IA a choisi la catégorie, puis la corriger | 23 s | Pas de temps visé | Réussie |
| Confier une demande oubliée | 14 s | 1 min | Réussie |

Le testeur a jugé chaque mission facile et n'a signalé aucune gêne.

Limites : une seule personne, sans observateur, donc des hésitations ont pu passer inaperçues ; le formulaire de la première mission parlait déjà de l'IA, ce qui a facilité la troisième.

## Limites de ces tests

- Trois testeurs suffisent pour repérer les gros défauts d'usage, pas pour produire une statistique. Avec un ou deux, encore moins : on observe, on ne mesure pas.
- Les testeurs ne sont ni de vrais clients ni l'équipe de Nova Services, qui est fictive.
- Les temps sont mesurés à la main.
- L'agent IA et le workflow N8N ne sont pas dans ce protocole : ils ont leur propre [plan de tests](../n8n/agent/plan-de-tests.md).
