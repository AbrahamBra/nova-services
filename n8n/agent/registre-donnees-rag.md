# Registre des données et de l'index RAG de l'agent Nova

Ce que l'agent sait (sa base de connaissances), comment il y cherche, quelles données il traite, et qui a le droit de changer quoi. Vérifié dans le workflow le 07/12/2026.

Le **RAG** (« génération augmentée par la recherche ») est le principe suivant : avant de répondre, l'agent cherche des extraits dans des documents de l'entreprise, puis répond à partir de ces extraits seulement, et pas de mémoire.

## Statut

**L'agent tourne seulement sur le PC du responsable technique, avec des données fictives.** Il n'est pas ouvert au public. Nova Services est une entreprise fictive : les six fichiers de la base ont été écrits pour l'exercice. Chaque fichier le dit en tête (« Ressource fictive, écrite pour l'exercice »).

## 1. Registre des sources

Les six fichiers du dossier [base-connaissances/](base-connaissances/).

| Fichier | Contenu | Sections | Nature | Dernière modification (Git) | Données personnelles |
|---|---|---|---|---|---|
| [faq.md](base-connaissances/faq.md) | Devis, moyens et dates de paiement, factures, résiliation, propriété du site, interventions sur place, clientèle | 8 | Fictive | 14/11/2026 | Aucune |
| [horaires-contact.md](base-connaissances/horaires-contact.md) | Horaires, fermetures, délais de réponse, moyens de contact, urgences | 5 | Fictive | 14/11/2026 | Aucune. Une adresse de contact générique et fictive (domaine `.example`) |
| [informations-clients.md](base-connaissances/informations-clients.md) | Démarrage d'un projet, sauvegardes, sécurité des comptes, protection des données | 4 | Fictive | 14/11/2026 | Aucune |
| [procedures.md](base-connaissances/procedures.md) | Mot de passe oublié, panne, modification du site, facturation, effacement des données, rappel | 6 | Fictive | 14/11/2026 | Aucune. La même adresse de contact fictive |
| [services.md](base-connaissances/services.md) | Présentation, création de site, maintenance, support, automatisation, ce que l'entreprise ne fait pas | 6 | Fictive | 14/11/2026 | Aucune |
| [tarifs.md](base-connaissances/tarifs.md) | Prix hors taxes des sites, de la maintenance, du support, devis, remises | 7 | Fictive | 14/11/2026 | Aucune |
| **Total** | | **36** | | | |

Les six fichiers ont un seul enregistrement dans Git, celui de leur création. Aucun nom de personne, aucun numéro de téléphone, aucune donnée de client n'y figure.

**Attention à deux phrases de la base.** [informations-clients.md](base-connaissances/informations-clients.md) dit que les données des clients sont « hébergées en Europe », et [procedures.md](base-connaissances/procedures.md) dit que les données sont effacées « sous 1 mois ». Ce sont des phrases de l'entreprise fictive. L'agent, lui, envoie les conversations à des sociétés situées hors de l'Union européenne (voir le point 3). Avant une ouverture au public, ces deux phrases doivent être mises en accord avec la réalité.

## 2. L'index : découpage et recherche

Un **index** est la forme sous laquelle les documents sont rangés pour qu'on puisse y chercher vite.

### Comment la base est découpée

| Rubrique | Contenu | Où c'est écrit |
|---|---|---|
| Unité de découpage | Une section par titre de niveau 2 (ligne qui commence par `## `). Le titre du fichier (ligne `# `) devient le nom de la source | [generer-workflow-agent.mjs](generer-workflow-agent.mjs), début du fichier |
| Résultat | 36 sections. Chacune garde trois champs : `source`, `titre`, `texte` | Constante `BASE` du nœud `chercher_base_connaissances` |
| Où vit l'index | Dans le code du nœud de recherche, à l'intérieur de [workflow-agent-nova.json](workflow-agent-nova.json). N8N ne relit pas les fichiers : il utilise la copie faite au moment de la génération | Idem |
| Accord entre les fichiers et le workflow | Vérifié le 07/12/2026 : les 36 sections du workflow sont identiques au texte des six fichiers | Comparaison faite par programme |

### Comment la recherche fonctionne

La recherche se fait **par mots-clés pondérés**, sans intelligence artificielle. Il n'y a **pas de base vectorielle** (une base vectorielle range les textes selon leur sens, calculé par un modèle, et retrouve les textes proches même sans mot commun).

| Étape | Ce que fait le code |
|---|---|
| 1. Nettoyage de la question | Minuscules, accents retirés, ponctuation retirée. Les mots de 2 lettres ou moins et 77 mots courants (« le », « pour », « bonjour »…) sont ignorés |
| 2. Synonymes | 47 mots sont remplacés par le mot de la base : « prix », « coût », « combien » deviennent « tarif » ; « bug », « plante » deviennent « panne » ; « internet » devient « site »… |
| 3. Racine | Chaque mot de plus de 5 lettres est coupé à ses 5 premières lettres. Pour les autres, le « s » final est retiré |
| 4. Poids | Un mot rare dans la base compte beaucoup, un mot présent partout compte peu. Formule : logarithme de (1 + 36 ÷ nombre de sections qui contiennent le mot) |
| 5. Score | Pour chaque section : le poids du mot s'il est dans le texte, le double s'il est dans le titre ou le nom de la source |
| 6. Tri | Les sections dont le score est inférieur à 2,5 sont écartées. Les **4 meilleures** sont renvoyées, chacune avec sa source et son titre |
| 7. Rien trouvé | L'outil renvoie `AUCUN_RESULTAT`, avec la consigne de ne pas répondre de mémoire et de proposer un conseiller. Même réponse si la question ne contient aucun mot utile |

L'agent peut relancer la recherche avec d'autres mots, deux fois au plus (règle 1 des [instructions système](instructions-systeme.md)). La recherche ne passe pas par la validation humaine : lire la base n'a aucune conséquence.

### Pourquoi ce choix

Raisons données dans le [cadrage](cadrage.md) (section 8) et dans le script :

- la base est petite : 36 sections ;
- la recherche ne coûte rien et ne demande pas un second fournisseur d'IA ;
- elle est vérifiable : on peut lire dans une exécution N8N quels mots ont été cherchés et quels extraits sont revenus ;
- l'énoncé de l'exercice accepte « un RAG simple ».

### Limites

| Limite | Exemple | Ce qui se passe |
|---|---|---|
| **Synonymes** | Un mot absent de la liste des 47 synonymes et de la base (« honoraires » pour « tarif ») | La section n'est pas trouvée. L'agent dit qu'il n'a pas l'information : c'est une réponse fausse par omission, pas une invention |
| **Fautes de frappe** | « maitnenance », « tarrif » | Aucune correction des fautes. Si la faute touche les 5 premières lettres, le mot ne correspond à rien |
| **Racine grossière** | Deux mots différents qui commencent par les mêmes 5 lettres | Ils sont confondus, ce qui peut faire remonter une section sans rapport |
| **Volume** | Base de plusieurs centaines de sections | Toute la base est écrite dans le code du nœud et relue à chaque recherche. La liste de synonymes, tenue à la main, ne suivrait pas |
| **Langue** | Question en anglais | Les mots vides et les synonymes sont en français seulement |
| **Réglage fait sur les tests** | Les scénarios 1 et 2 du plan de tests échouaient avant la pondération | Les poids, le seuil de 2,5 et le nombre de 4 extraits ont été réglés sur ces cas. Ils ne sont pas validés sur d'autres questions |

Le passage à une base vectorielle se justifierait si la base grossit ou si le journal montre beaucoup de questions classées `absence` alors que la réponse existe. Ce n'est pas mesuré aujourd'hui.

## 3. Registre des données traitées par l'agent

Chaque flux ci-dessous a été vérifié dans [workflow-agent-nova.json](workflow-agent-nova.json), [workflow-nova-demandes.json](../workflow-nova-demandes.json) et [docker-compose.yml](../docker-compose.yml). Pour le volet légal (base légale, droits des personnes, sous-traitants), voir le **traitement 6** de [docs/registre-rgpd.md](../../docs/registre-rgpd.md#traitement-6--automatisation-n8n-et-agent-ia-nova-démonstration).

### Ce qui entre

| Donnée | D'où elle vient | Obligatoire ? |
|---|---|---|
| Texte de chaque message | Tapé par la personne dans la fenêtre de discussion | Oui |
| Identifiant de session | Créé par la fenêtre de discussion. Il relie les messages d'une même conversation, il ne dit pas qui est la personne | Automatique |
| Nom, adresse email, objet de la demande | Demandés par l'agent, seulement pour une transmission à un conseiller | Seulement pour une transmission |
| Numéro de téléphone | Proposé par l'agent pour un rappel | Facultatif |
| Toute autre information | Le champ est libre : la personne peut y écrire n'importe quoi, y compris une donnée sensible | Non voulue |

L'agent ne demande jamais de mot de passe, de code reçu par SMS ni de coordonnées bancaires ([instructions système](instructions-systeme.md), section « Sécurité »). Il n'a aucun moyen technique d'empêcher la personne d'en écrire.

### Où vont les données

| Destinataire | Ce qui part | Quand | Nœud du workflow | Durée de conservation |
|---|---|---|---|---|
| **Anthropic** (modèle de l'agent, États-Unis) | Les instructions, le message, les 10 derniers échanges de la conversation, les extraits de la base. Donc le nom, l'email et le téléphone dès que la personne les a écrits | À chaque message | « Modèle Claude » | Non précisée dans le dépôt |
| **Anthropic** (fiche de suivi) | Le message du client et la réponse de l'agent, une seconde fois, pour classer l'échange | Après chaque réponse | « Fiche de suivi (IA) », « Modèle Claude (fiche) » | Non précisée dans le dépôt |
| **Google Sheets**, onglet « Journal agent » | 11 colonnes : date, session, **message du client en entier**, **réponse de l'agent en entier**, type de réponse, catégorie, priorité, info manquante, info trouvée dans la base, raison, numéro d'exécution | Après chaque réponse | « Journal agent (Sheets) » | **Aucune durée fixée.** Aucune suppression automatique |
| **Telegram** (validation) | Nom, email et objet de la demande | Avant chaque transmission | « Validation équipe (Telegram) » | **Aucune durée fixée** |
| **Telegram** (alertes) | Le message du client, la réponse de l'agent, la raison, la catégorie, le numéro d'exécution | Quand la fiche est classée urgente, `absence`, `hors_perimetre` ou `refus_manipulation` | « Alerte demande urgente », « Question sans réponse », « Hors sujet ou manipulation » | **Aucune durée fixée** |
| **Telegram** (erreurs) | Nom du workflow, nœud en erreur, message d'erreur, numéro d'exécution | À chaque exécution en erreur | [workflow-alertes-erreurs.json](workflow-alertes-erreurs.json) | **Aucune durée fixée** |
| **Exécutions N8N** (sur le PC) | Tout ce qui est passé par chaque nœud : messages, réponses, coordonnées | À chaque message | Réglages du workflow et de `docker-compose.yml` | **14 jours**, suppression automatique (`EXECUTIONS_DATA_MAX_AGE=336` heures) |
| **Mémoire de la conversation** (dans N8N, sur le PC) | Les 10 derniers échanges de chaque session | Pendant la conversation | « Mémoire de la conversation » | Non précisée dans le dépôt |
| **Workflow des demandes** (sur le PC) | Nom, email, et un message formé de « [Agent IA Nova] » suivi de l'objet (avec le téléphone s'il a été donné) | Seulement après « Approuver » sur Telegram | `transmettre_a_un_conseiller` | Voir les trois lignes suivantes |
| ↳ **Anthropic** (classification, autre modèle) | Le message seulement. Ni le nom ni l'email ne sont envoyés dans des champs à part, mais l'objet peut contenir un téléphone | À chaque demande complète | « Analyse IA (Claude) » | Non précisée dans le dépôt |
| ↳ **Google Sheets**, onglet « Demandes » | Date, nom, email, message, catégorie, service prévenu, statut, remarque, numéro d'exécution | À chaque demande, même rejetée | « Enregistrer la demande », « Noter la demande incomplète » | **Aucune durée fixée** |
| ↳ **Resend** (envoi d'email) | Un email au service concerné, avec le nom, l'email et le message de la personne | À chaque demande complète | « Prévenir le service » | Non précisée dans le dépôt |

### Ce qu'il faut retenir

- **Chaque message est copié quatre fois au moins** : deux fois chez Anthropic (pour l'agent, puis pour la fiche de suivi), une fois dans la feuille Google, une fois dans les exécutions N8N. Il part aussi sur Telegram dans les quatre cas d'alerte.
- **Une seule durée est appliquée automatiquement** : 14 jours pour les exécutions N8N. Partout ailleurs, rien n'est effacé.
- **Aucun masquage** : le message est enregistré tel qu'il a été écrit. Un mot de passe ou un numéro de carte tapé par erreur se retrouve dans la feuille Google, et sur Telegram si l'échange déclenche une alerte.
- **L'écran d'effacement de l'application ne couvre aucun de ces endroits.** Un effacement se fait à la main, endroit par endroit ([docs/registre-rgpd.md](../../docs/registre-rgpd.md#traitement-6--automatisation-n8n-et-agent-ia-nova-démonstration)).
- Les accords de traitement des données avec ces sociétés n'ont pas été relus pour ce projet : le registre RGPD les note « Non vérifié ».

Pendant les essais, seules des données fictives ont circulé (noms inventés, adresses en `@example.com`).

## 4. Politiques de gouvernance

La **gouvernance** répond à quatre questions : qui peut changer la base, comment un changement entre en service, comment on le vérifie, comment on retire ce qui est faux.

### En place (ce que le dépôt montre)

| Sujet | Ce qui existe |
|---|---|
| Source unique | La base est faite de six fichiers texte dans le dépôt. L'agent ne lit rien d'autre : ni le web, ni les emails, ni des fichiers de clients |
| Versionnement | Chaque changement des fichiers passe par Git : on sait quoi a changé et quand, et on peut revenir en arrière |
| Mise en service | Le script [generer-workflow-agent.mjs](generer-workflow-agent.mjs) relit les six fichiers et les [instructions système](instructions-systeme.md), puis réécrit `workflow-agent-nova.json`. Il faut ensuite réimporter ce fichier dans N8N et le publier. Tant que ce n'est pas fait, l'agent garde l'ancienne base |
| Qui peut le faire | Le responsable technique : il est le seul à avoir N8N, qui tourne sur son PC |
| Marquage des sources | Chaque fichier porte la mention « Ressource fictive, écrite pour l'exercice » |
| Traçabilité des réponses | Chaque réponse cite sa source. Chaque exécution montre les extraits renvoyés. Le journal note si la réponse s'appuie sur la base |
| Repérage des manques | Une alerte Telegram « Question sans réponse » part quand l'agent n'a rien trouvé. Elle sert à savoir quoi ajouter à la base |
| Jeu de tests | Les 13 scénarios du [plan de tests](plan-de-tests.md), rejouables avec [tester-agent.mjs](tester-agent.mjs) |
| Lecture seule | L'agent ne peut pas écrire dans la base. Son seul outil d'écriture enregistre une demande, après validation humaine |

### Pas en place

| Sujet | État |
|---|---|
| Règle écrite sur qui valide un changement de la base | Aucune. Une seule personne écrit, génère et importe |
| Relecture par une seconde personne | Aucune |
| Test obligatoire avant mise en service | Aucun. Rien n'empêche d'importer un workflow sans rejouer le plan de tests |
| Vérification que N8N utilise bien la dernière version | Aucune. Le workflow importé ne porte ni date ni numéro de version de la base |
| Date de validité ou de revue par section | Aucune. Un prix périmé reste en service tant que personne ne le corrige |
| Revue périodique de la base | Aucune. Les six fichiers n'ont pas changé depuis leur création |
| Propriétaire désigné pour chaque fichier | Aucun |

### Proposé (non réalisé)

| Règle proposée | Détail |
|---|---|
| Un propriétaire par fichier | Par exemple : le service commercial pour `tarifs.md`, le support pour `procedures.md`. Lui seul valide le contenu |
| Toute modification passe par une demande de fusion | Relue par le propriétaire du fichier et par le responsable technique. Aucun changement direct |
| Test avant mise en service | Régénérer le workflow, l'importer, rejouer tout le plan de tests. Ajouter un scénario pour chaque information ajoutée ou changée. Importer seulement si tout passe |
| Numéro de version visible | Écrire dans le workflow la date et l'identifiant Git de la base, pour vérifier d'un coup d'œil ce qui est en service |
| Retrait d'une information périmée | Supprimer ou corriger la section, régénérer, importer, puis poser à l'agent la question concernée et vérifier qu'il ne donne plus l'ancienne réponse. Démarrer une nouvelle conversation pour ce test : la mémoire d'une conversation en cours garde les anciennes réponses |
| Revue périodique | Tous les 3 mois, et à chaque changement de tarif : relire les 36 sections, noter la date de revue en tête de chaque fichier |
| Suivi des manques | Chaque semaine, relire les alertes « Question sans réponse » et décider : ajouter à la base, ajouter un synonyme, ou laisser |
| Pas de données personnelles dans la base | Règle à écrire : aucun nom de client, aucun cas particulier, aucune coordonnée personnelle dans les fichiers |
| Durées de conservation | Fixer une durée pour le journal Google Sheets et pour Telegram, et l'appliquer. Aujourd'hui il n'y en a pas |
