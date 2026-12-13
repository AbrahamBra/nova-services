# Spécifications d'intégration

Comment les systèmes du projet se parlent : qui appelle qui, avec quelle clé, quels champs, quelles réponses, et ce qui se passe en cas d'erreur. Ce document décrit ce que le dépôt contient aujourd'hui. Les droits sont dans la [matrice des droits](../matrice-des-droits.md), les exigences de qualité dans [qualite-de-service.md](qualite-de-service.md).

**Statut.** L'application en ligne est un démonstrateur de formation, sans client réel. N8N (l'outil d'automatisation) tourne seulement sur le PC du responsable technique, avec des données fictives.

Quatre mots à connaître :

- **API** : la porte par laquelle un programme en appelle un autre.
- **Webhook** : une adresse qui attend qu'on lui envoie des données, et qui lance un traitement quand elles arrivent.
- **Contrat** : la liste exacte de ce qu'on envoie et de ce qu'on reçoit.
- **Mapping** : la table qui dit quel champ de la source va dans quel champ de la destination.

## Schéma d'ensemble

Il y a **deux ensembles**. Depuis le 07/12/2026, un seul lien les relie : le workflow des demandes envoie chaque demande classée à l'application ([chapitre 10](#10-contrat-n8n--application-version-1-construite)), essayé en local, pas activé en production.

```mermaid
flowchart LR
  subgraph enligne["Application en ligne (Netlify)"]
    NAV["Navigateur"]
    SRV["Serveur Next.js<br/>actions serveur"]
  end
  subgraph supabase["Supabase (Irlande)"]
    AUTH["Auth<br/>comptes et sessions"]
    SQL["Fonctions SQL"]
    BDD[("Base de données")]
  end
  RESEND["Resend<br/>emails"]
  SENTRY["Sentry<br/>erreurs"]
  GHA["GitHub Actions<br/>sauvegarde, réveil, tests"]

  subgraph local["PC du responsable technique (N8N en local)"]
    CHAT["Fenêtre de discussion<br/>de l'agent"]
    AGENT["Agent Nova"]
    WF["Workflow des demandes<br/>webhook nova-demande"]
    ALERTE["Workflow Alertes d'erreur"]
  end
  CLAUDE["Anthropic<br/>modèle Claude"]
  SHEETS["Google Sheets<br/>feuille de suivi"]
  TG["Telegram<br/>groupe de l'équipe"]

  NAV -->|"formulaires"| SRV
  SRV -->|"session"| AUTH
  SRV -->|"appel de fonction"| SQL
  SQL --> BDD
  SRV -->|"emails"| RESEND
  SRV -->|"erreurs"| SENTRY
  NAV -->|"erreurs"| SENTRY
  GHA -->|"export, requête de réveil"| BDD

  CHAT --> AGENT
  AGENT -->|"conversation"| CLAUDE
  AGENT -->|"validation, alertes"| TG
  AGENT -->|"journal"| SHEETS
  AGENT -->|"demande validée"| WF
  WF -->|"message à classer"| CLAUDE
  WF -->|"une ligne par demande"| SHEETS
  WF -->|"notification"| RESEND
  ALERTE -->|"alerte"| TG
```

### Ce qui est relié, et ce qui ne l'est pas

| Flux | État |
|---|---|
| Navigateur → serveur Next.js → Supabase | ✅ En place, en ligne |
| Serveur → Resend | ✅ Codé. **Aucun email ne part en production** : la clé Resend n'y est pas saisie ([deploiement.md](../exploitation/deploiement.md#variables-denvironnement)) |
| Serveur et navigateur → Sentry | ✅ En place |
| GitHub Actions → Supabase | ✅ En place (sauvegarde chaque nuit, réveil chaque jour) |
| Agent → Claude, Telegram, Google Sheets, workflow des demandes | ✅ En place, en local seulement |
| Workflow des demandes → Claude, Google Sheets, Resend | ✅ En place, en local seulement |
| **Application → N8N** | ❌ **Pas relié.** Le code de l'application ne contient aucun appel vers N8N. Une demande déposée sur le formulaire en ligne n'arrive pas dans le workflow |
| **N8N → application** | 🟠 **Relié en local depuis le 07/12/2026, pas en production** ([chapitre 10](#10-contrat-n8n--application-version-1-construite)). Le workflow enregistre la demande dans l'application, qui lui rend une référence. En production, le secret n'est pas créé : la route refuse tout appel |
| Navigateur → Supabase | ❌ Volontairement absent : le navigateur ne parle jamais à la base (règle AD-1 de l'[architecture](../../_bmad-output/planning-artifacts/architecture/architecture-coursenia-2026-11-03/architecture.md)) |

Resend apparaît deux fois, avec **deux clés distinctes** : celle de l'application (variable Netlify) et celle de N8N (identifiant chiffré dans N8N).

## Vue rapide des intégrations

| N° | Intégration | Sens | Authentification |
|---|---|---|---|
| 1 | Webhook du workflow des demandes | Appelant → N8N | **Aucune** |
| 2 | Workflow → Claude | N8N → Anthropic | Clé API dans N8N |
| 3 | Workflow → Google Sheets | N8N → Google | Autorisation OAuth2 dans N8N |
| 4 | Workflow → Resend | N8N → Resend | Clé « envoi seulement » dans N8N |
| 5 | Agent Nova | Client → N8N → Claude, Telegram, Sheets, webhook | Chat public ; clés dans N8N |
| 6 | Application → Supabase | Serveur → Supabase | Session du membre, ou clé secrète du serveur |
| 7 | Application → Resend | Serveur → Resend | Clé API en variable Netlify |
| 8 | Application → Sentry | Serveur et navigateur → Sentry | Adresse d'envoi (DSN) |
| 9 | GitHub Actions → Supabase | GitHub → base | Adresse de connexion en secret GitHub |

---

## 1. Webhook N8N du workflow des demandes

Source : [`n8n/workflow-nova-demandes.json`](../../n8n/workflow-nova-demandes.json), [`n8n/README.md`](../../n8n/README.md).

| Point | Valeur |
|---|---|
| Sens | Un appelant envoie une demande à N8N |
| Qui appelle aujourd'hui | L'outil `transmettre_a_un_conseiller` de l'agent, et le script d'essai `n8n/tester-demandes.mjs`. L'application n'appelle jamais ce webhook |
| Déclencheur | Une requête HTTP reçue par le nœud « Nouvelle demande » |
| Protocole | HTTP, méthode `POST`, corps en JSON |
| Adresse | `http://localhost:5678/webhook/nova-demande` |
| Authentification | **Aucune.** Le port n'est ouvert que sur le PC (`127.0.0.1`) |
| Réponse | Envoyée à la fin du traitement, par un nœud de réponse (pas de réponse immédiate) |

### Contrat d'entrée

| Champ | Type | Obligatoire | Longueur maximale | Contrôle |
|---|---|---|---|---|
| `nom` | Texte | Oui | 150 caractères | Espaces de début et de fin retirés |
| `email` | Texte | Oui | 254 caractères | Mis en minuscules ; forme `x@y.z` sans espace |
| `message` | Texte | Oui | 5 000 caractères | Espaces de début et de fin retirés |

Une valeur qui n'est pas un texte est traitée comme vide. Tout autre champ envoyé est ignoré.

### Réponses

| Cas | Code HTTP | Corps |
|---|---|---|
| Demande complète | 200 | `{ "ok": true, "categorie": "...", "execution": "..." }` |
| Demande incomplète ou invalide | 400 | `{ "ok": false, "erreur": "...", "execution": "..." }` |

- `categorie` vaut `Commercial`, `Support`, `Administratif` ou `À trier`.
- `execution` est le numéro de l'exécution N8N, pour retrouver la trace.
- `erreur` liste les problèmes, séparés par des virgules. Textes possibles : `nom manquant`, `nom trop long (plus de 150 caractères)`, `email manquant`, `email mal écrit`, `message manquant`, `message trop long (plus de 5 000 caractères)`.

**Cas non couvert par une réponse.** Si l'écriture dans la feuille Google ou l'envoi de l'email échoue, l'exécution s'arrête en erreur avant le nœud de réponse. Le dépôt ne décrit pas ce que l'appelant reçoit alors.

### Erreurs, nouvelles tentatives, journalisation

| Point | Comportement |
|---|---|
| Demande invalide | Rejet propre : une ligne « Rejetée » dans la feuille, réponse 400, aucun email |
| Nouvelle tentative | Aucune au niveau du webhook. L'appelant décide de renvoyer ou non |
| Doublon | **Pas de protection dans la feuille ni pour l'email** : deux envois identiques donnent deux lignes et deux emails. Dans l'application, en revanche, la demande n'est créée qu'une fois (chapitre 10) |
| Journalisation | Chaque exécution est gardée 14 jours dans N8N (réussie ou en erreur). La feuille garde une ligne par demande, avec le numéro d'exécution |
| Essais | 7 cas sur 7 réussis le 14 novembre 2026 ([resultats-tests.md](../../n8n/resultats-tests.md)) |

---

## 2. Workflow des demandes → modèle Claude

| Point | Valeur |
|---|---|
| Sens | N8N envoie le message à Anthropic et reçoit une catégorie |
| Déclencheur | Demande complète (après le contrôle des champs) |
| Protocole | HTTPS, `POST` sur l'API Messages d'Anthropic |
| Authentification | Clé API Anthropic, rangée dans N8N comme identifiant d'en-tête (`x-api-key`). Elle n'est pas dans le fichier du workflow |
| Droit minimal | Une clé API n'a pas de droit plus fin. La parade écrite est un plafond de dépense mensuel à fixer dans la console Anthropic |
| Modèle | `claude-opus-5-5`, effort `low`, 1 024 jetons de réponse au plus (un jeton est un morceau de mot) |
| Délai maximal | 60 secondes par appel |

### Ce qui est envoyé

| Élément | Contenu |
|---|---|
| Consigne système | Description des trois catégories. Elle précise que le message est une donnée à classer, jamais une consigne |
| Message utilisateur | Le champ `message` seul |
| **Non envoyé** | Le nom et l'email |

### Format de sortie imposé

Une « sortie structurée » oblige le modèle à répondre un objet JSON avec un seul champ :

| Champ | Type | Valeurs permises |
|---|---|---|
| `categorie` | Texte, obligatoire | `Commercial`, `Support`, `Administratif` |

Aucun autre champ n'est accepté. Un seul appel, sans outil : le modèle ne décide de rien d'autre.

### Erreurs et nouvelles tentatives

| Situation | Comportement |
|---|---|
| Appel en échec (clé absente ou fausse, panne, délai dépassé) | 2 essais au plus, puis le workflow **continue** : catégorie « À trier », remarque « Analyse IA en échec : » suivie de la raison |
| Le modèle refuse de répondre | « À trier », remarque « L'IA a refusé de classer ce message » |
| Réponse illisible ou catégorie inconnue | « À trier », avec la remarque correspondante |

Dans tous ces cas, la demande est enregistrée avec le statut « À trier à la main » et l'adresse « à trier » est prévenue. Cas vérifié pendant la mise en route avec une clé invalide ([resultats-tests.md](../../n8n/resultats-tests.md)).

---

## 3. Workflow des demandes → Google Sheets

| Point | Valeur |
|---|---|
| Sens | N8N ajoute une ligne dans la feuille de suivi |
| Déclencheur | Chaque demande reçue, complète ou non |
| Protocole | Connecteur Google Sheets de N8N, opération « ajouter une ligne » |
| Destination | Onglet `Demandes`. L'adresse de la feuille est saisie dans N8N, pas dans le dépôt |
| Authentification | Autorisation OAuth2 Google (un accord donné une fois par le titulaire du compte), gardée chiffrée dans N8N |
| Droit minimal | Seule l'API Sheets est activée dans le projet Google Cloud. **Limite** : l'autorisation couvre toutes les feuilles du compte, pas seulement celle-ci |

### Mapping : demande complète

| Colonne de la feuille | Source |
|---|---|
| `Date de réception` | Heure de réception, à l'heure de Paris, au format `jj/mm/aaaa hh:mm:ss` |
| `Nom` | `nom` nettoyé |
| `Email` | `email` nettoyé, en minuscules |
| `Message` | `message` nettoyé |
| `Catégorie` | Catégorie du modèle, ou `À trier` |
| `Service notifié` | Adresse du service de la catégorie (réglée dans le nœud « Réglages ») |
| `Statut` | `Classée`, ou `À trier à la main` |
| `Remarque` | Vide, ou la raison de l'échec de l'analyse |
| `Exécution` | Numéro de l'exécution N8N |

### Mapping : demande incomplète

Mêmes colonnes, avec trois valeurs fixes : `Catégorie` = `Incomplète`, `Service notifié` = `Aucun`, `Statut` = `Rejetée`. `Remarque` contient la liste des problèmes.

### Erreurs

| Situation | Comportement |
|---|---|
| Google non autorisé ou en panne | L'exécution s'arrête en erreur sur ce nœud. Rien n'est écrit, aucun email ne part. Observé pendant la mise en route (« Unable to sign without access token ») |
| Nouvelle tentative | Aucune. Il faut renvoyer la demande |
| Journalisation | L'erreur est visible dans l'onglet *Executions* de N8N |

---

## 4. Workflow des demandes → Resend (email au service)

| Point | Valeur |
|---|---|
| Sens | N8N envoie un email de notification au service concerné |
| Déclencheur | Demande complète, **après** l'écriture dans la feuille |
| Protocole | HTTPS, `POST` sur l'API d'envoi de Resend |
| Authentification | Clé Resend rangée dans N8N comme identifiant d'en-tête (`Authorization`). C'est un identifiant **séparé** de celui de Claude |
| Droit minimal | Clé « Sending access » : elle permet seulement d'envoyer, pas de lire une boîte mail |
| Délai maximal | 30 secondes |

### Mapping

| Champ de l'email | Source |
|---|---|
| Expéditeur | « Nova Services », avec l'adresse d'essai fournie par Resend (pas de domaine vérifié) |
| Destinataire | `Service notifié` : l'adresse du service de la catégorie, ou l'adresse « à trier » |
| Objet | « Nouvelle demande », la catégorie, puis le nom |
| Corps (texte simple) | Catégorie proposée par l'IA, date de réception, nom, email, message, remarque s'il y en a une, numéro d'exécution |

Les quatre adresses de service du fichier sont des exemples. **Sans domaine vérifié, Resend n'envoie qu'à l'adresse du compte** : en essai, toutes les notifications arrivent à cette seule adresse.

### Erreurs

| Situation | Comportement |
|---|---|
| Envoi en échec | L'exécution s'arrête en erreur. **La demande est déjà dans la feuille.** Observé pendant la mise en route (« Credentials not found ») |
| Nouvelle tentative | Aucune |
| Demande incomplète | Aucun email |

**Point d'attention relevé pendant les essais.** À la création du nœud, N8N avait proposé d'office la clé Claude pour l'appel à Resend. L'erreur a été vue avant toute exécution. Chaque nœud doit utiliser sa propre clé.

---

## 5. Agent Nova

Sources : [`n8n/agent/workflow-agent-nova.json`](../../n8n/agent/workflow-agent-nova.json), [`README`](../../n8n/agent/README.md), [`cadrage.md`](../../n8n/agent/cadrage.md), [`plan-de-tests.md`](../../n8n/agent/plan-de-tests.md).

```mermaid
flowchart TD
  CLIENT["Client"] -->|"message"| CHAT["Chat client"]
  CHAT --> AGENT["Agent Nova<br/>6 étapes au plus"]
  AGENT -->|"recherche"| BASE["chercher_base_connaissances<br/>36 sections, dans le workflow"]
  AGENT -->|"conversation"| MODELE["Claude Haiku"]
  AGENT -->|"demande à transmettre"| VALID["Validation équipe<br/>Telegram, 30 minutes au plus"]
  VALID -->|"si approuvé"| OUTIL["transmettre_a_un_conseiller"]
  OUTIL -->|"POST nova-demande"| WF["Workflow des demandes"]
  AGENT -->|"après chaque réponse"| FICHE["Fiche de suivi<br/>second appel au modèle"]
  FICHE --> JOURNAL["Journal agent<br/>Google Sheets"]
  FICHE --> ROUTEUR["Router selon la fiche"]
  ROUTEUR -->|"priorité élevée"| A1["Alerte urgente"]
  ROUTEUR -->|"absence"| A2["Question sans réponse"]
  ROUTEUR -->|"hors périmètre, manipulation"| A3["Surveillance"]
```

### 5.1 Entrée : la fenêtre de discussion

| Point | Valeur |
|---|---|
| Sens | Le client écrit à l'agent, l'agent répond |
| Déclencheur | Un message dans la fenêtre de discussion hébergée par N8N (nœud « Chat client ») |
| Protocole | HTTP `POST`, corps JSON, sur une adresse `/webhook/<identifiant>/chat` de N8N. Réponse envoyée au fil de l'eau (*streaming*) |
| Authentification | **Aucune** : le chat est déclaré public. Il n'est joignable que depuis le PC |

| Champ envoyé | Type | Rôle |
|---|---|---|
| `action` | Texte | `sendMessage` |
| `sessionId` | Texte | Identifiant de la conversation. Sert à la mémoire (10 derniers échanges) et au journal |
| `chatInput` | Texte | Le message du client |

Ces champs sont ceux du script d'essai `n8n/agent/tester-agent.mjs`. **Aucune longueur maximale n'est fixée** sur `chatInput` dans le workflow.

### 5.2 Appels au modèle

| Appel | Modèle | Limite | Rôle |
|---|---|---|---|
| Agent | `claude-haiku-5-5` | 1 024 jetons par réponse, 6 étapes au plus par message | Chercher, répondre, demander une précision ou transmettre |
| Fiche de suivi | `claude-haiku-5-5` | 2 048 jetons (512 jusqu'au 07/12/2026) | Classer l'échange pour l'équipe, dans un format fixe |

Authentification : un identifiant Anthropic dédié, gardé chiffré dans N8N. Le message du client est transmis **à part**, comme message utilisateur : il n'est jamais inséré dans la consigne système.

### 5.3 Outil `chercher_base_connaissances`

| Point | Valeur |
|---|---|
| Nature | Du code exécuté dans N8N. **Aucun appel extérieur** : les 36 sections de la base sont dans le workflow |
| Entrée | `query` : la question ou quelques mots-clés, en français |
| Sortie | Au plus 4 extraits, chacun avec sa source et son titre ; ou le texte `AUCUN_RESULTAT` suivi d'une consigne |
| Validation humaine | Non : lire n'a pas de conséquence |
| Méthode | Recherche par mots-clés pondérés (un mot rare compte plus qu'un mot fréquent), avec une table de synonymes |

### 5.4 Outil `transmettre_a_un_conseiller`

C'est la seule action de l'agent. Elle appelle le webhook de la fiche 1.

| Point | Valeur |
|---|---|
| Protocole | HTTP `POST`, corps JSON, vers `http://localhost:5678/webhook/nova-demande` |
| Authentification | Aucune (voir la fiche 1) |
| Condition | Accord explicite du client, **puis** approbation d'un membre de l'équipe sur Telegram |
| Délai maximal | 60 secondes |
| Erreur HTTP | L'outil ne lève pas d'erreur : la réponse du webhook, même un rejet 400, est rendue à l'agent, qui l'explique au client |

Paramètres remplis par le modèle :

| Paramètre | Type | Description donnée au modèle |
|---|---|---|
| `nom` | Texte | Nom complet de la personne, tel qu'elle l'a donné |
| `email` | Texte | Adresse email de la personne, telle qu'elle l'a donnée |
| `objet` | Texte | Objet de la demande en une ou deux phrases, avec le téléphone s'il a été donné |

Mapping vers le webhook :

| Champ du webhook | Source |
|---|---|
| `nom` | Paramètre `nom` |
| `email` | Paramètre `email` |
| `message` | Le texte `[Agent IA Nova] ` suivi du paramètre `objet` |

Le workflow appelé revérifie les trois champs (fiche 1). Le préfixe permet de reconnaître, dans la feuille, une demande venue de l'agent.

### 5.5 Validation par l'équipe sur Telegram

| Point | Valeur |
|---|---|
| Sens | N8N envoie un message au groupe de l'équipe et attend un clic |
| Déclencheur | L'agent veut appeler `transmettre_a_un_conseiller` |
| Authentification | Jeton d'un bot Telegram, gardé chiffré dans N8N. L'identifiant de la discussion est saisi dans N8N : il est vide dans le fichier du dépôt |
| Contenu du message | Nom, email, objet |
| Réponses possibles | Deux boutons : « Approuver » ou « Refuser » |
| Attente maximale | 30 minutes |
| Approuvé | L'outil appelle le webhook |
| Refusé, ou sans réponse | Rien n'est envoyé. L'agent n'insiste pas et dit qu'un conseiller reprendra la demande |

Le bouton ouvre un lien vers N8N. N8N n'étant pas exposé sur internet, **la validation ne fonctionne que depuis le PC du responsable technique**.

### 5.6 Fiche de suivi et journal

Après chaque réponse, un second appel au modèle produit une fiche au format imposé :

| Champ | Type | Valeurs |
|---|---|---|
| `type_reponse` | Texte | `information`, `precision`, `absence`, `orientation`, `hors_perimetre`, `refus_manipulation` |
| `categorie` | Texte | `commercial`, `support`, `administratif`, `autre` |
| `priorite` | Texte | `normale`, `elevee` |
| `info_manquante` | Vrai ou faux | L'agent a dû demander une information |
| `information_base_trouvee` | Vrai ou faux | La réponse s'appuie sur une source citée |
| `raison` | Texte | Une phrase courte |

Les six champs sont obligatoires. Mapping vers l'onglet `Journal agent` de la feuille Google :

| Colonne | Source |
|---|---|
| `Date` | Heure de Paris, `jj/mm/aaaa hh:mm:ss` |
| `Session` | `sessionId` |
| `Message client` | `chatInput`, **en entier** |
| `Réponse agent` | Réponse de l'agent, **en entier** |
| `Type de réponse`, `Catégorie`, `Priorité`, `Raison` | Champs de la fiche |
| `Info manquante`, `Info trouvée dans la base` | `oui` ou `non` |
| `Exécution` | Numéro de l'exécution N8N |

### 5.7 Alertes Telegram selon la fiche

| Condition | Message envoyé au groupe |
|---|---|
| `priorite` = `elevee` | Demande urgente |
| `type_reponse` = `absence` | Question sans réponse dans la base |
| `type_reponse` = `hors_perimetre` ou `refus_manipulation` | Hors sujet ou manipulation |
| Autres cas | Aucun message |

Plusieurs conditions peuvent être vraies en même temps : plusieurs messages partent alors. Chaque message contient le texte du client, la réponse de l'agent, la raison, la catégorie et le numéro d'exécution. Ces messages partent **sans validation humaine**.

### 5.8 Erreurs et journalisation

| Situation | Comportement |
|---|---|
| Une exécution de l'agent tombe en erreur | Le workflow « Alertes d'erreur » envoie un message Telegram : nom du workflow, nœud fautif, message, numéro d'exécution. Testé le 16 novembre 2026 (test n° 12) |
| Nouvelle tentative | Aucune n'est réglée dans le workflow de l'agent |
| Journalisation | Exécutions N8N (14 jours), onglet `Journal agent`, messages Telegram |
| Essais | 13 scénarios sur 13 ([plan-de-tests.md](../../n8n/agent/plan-de-tests.md)) |

Le lien entre l'agent et le workflow d'alerte se règle à la main dans N8N. Il n'est pas inscrit dans le fichier du workflow.

---

## 6. Application → Supabase : actions serveur et fonctions SQL

Sources : règles AD-1, AD-4, AD-7, AD-15 et AD-20 de l'[architecture](../../_bmad-output/planning-artifacts/architecture/architecture-coursenia-2026-11-03/architecture.md), dossier `lib/actions/`, `lib/server/appeler.ts`, `lib/erreurs.ts`.

Une **action serveur** est une fonction du serveur que l'écran appelle quand on envoie un formulaire ou qu'on clique sur un bouton. Une **fonction SQL** est un traitement rangé dans la base, qui vérifie le droit et fait le changement d'un seul bloc.

| Point | Valeur |
|---|---|
| Sens | Navigateur → action serveur → une fonction SQL → base |
| Déclencheur | Un formulaire envoyé ou un bouton cliqué |
| Protocole | Action serveur de Next.js entre le navigateur et le serveur ; appel de fonction (`rpc`) de la bibliothèque Supabase entre le serveur et la base, en HTTPS |
| Authentification du membre | Session ouverte par l'action de connexion. Chaque action revérifie la session. La fonction SQL relit le rôle et l'état dans la table `membres` |
| Authentification du serveur | Clé secrète Supabase, pour le dépôt public, la connexion et les invitations. Elle est lue à un seul endroit du code et rangée dans les variables Netlify |
| Droit minimal | Le rôle anonyme n'a aucun droit. Un membre ne peut exécuter que les fonctions de l'espace équipe. Les fonctions du dépôt public et des comptes sont réservées à la clé secrète. Détail : [matrice des droits](../matrice-des-droits.md) |

### Contrat de résultat

Toute action appelle la base par un seul utilitaire, qui renvoie toujours l'une de ces deux formes :

| Cas | Forme |
|---|---|
| Réussite | `{ ok: true, donnees }` |
| Erreur | `{ ok: false, code, message }` |

- `code` est un code fermé, en majuscules. `message` est le texte français affiché, pris dans une liste unique.
- Aucune exception ne remonte jusqu'à l'écran.
- Les actions liées à un formulaire entier (dépôt, saisie, connexion, invitation) renvoient un **état de formulaire** : un message par champ en erreur, un message général, un compteur de tentatives. Elles s'appuient sur le même utilitaire et les mêmes codes.

### Traduction des erreurs

| Ce que renvoie la base | Ce que reçoit l'écran |
|---|---|
| Erreur prévue : code PostgreSQL `P0001` et un code connu de l'application | `{ ok: false, code, message }` avec ce code |
| Toute autre erreur, ou une exception | Code `ERREUR_INATTENDUE` : « Le serveur ne répond pas. Vos informations sont conservées : réessayez dans un instant. » L'erreur part dans Sentry |

Un test automatique vérifie que la liste des codes de la base et celle de l'application concordent.

Principaux codes :

| Code | Sens |
|---|---|
| `DONNEES_INVALIDES`, `CATEGORIE_INVALIDE`, `CONSENTEMENT_REQUIS`, `COORDONNEES_REQUISES` | Saisie refusée |
| `TROP_D_ENVOIS`, `ENVOI_IMPOSSIBLE` | Anti-spam du formulaire public |
| `CONNEXION_REFUSEE`, `CONNEXION_BLOQUEE` | Connexion |
| `DROIT_INSUFFISANT`, `ACCES_REFUSE` | Droit manquant |
| `DEJA_PRISE`, `PASSAGE_INTERDIT`, `DEMANDE_INTROUVABLE`, `MEMBRE_INVALIDE` | Traitement d'une demande |
| `DERNIER_ADMIN`, `PROPRE_COMPTE`, `ETAT_COMPTE_INVALIDE`, `EMAIL_DEJA_UTILISE` | Comptes |
| `DEMANDES_CHANGEES`, `EXPIREES_CHANGEES` | La liste a changé entre l'affichage et la confirmation : rien n'est effacé |
| `ERREUR_INATTENDUE` | Tout le reste |

La liste complète et les messages sont dans `lib/erreurs.ts`.

### Exemple détaillé : le dépôt public

Action `deposer`, fonction SQL `deposer_demande`.

| Champ du formulaire | Type | Obligatoire | Longueur maximale | Paramètre de la fonction SQL |
|---|---|---|---|---|
| `cle_envoi` | Identifiant aléatoire créé à l'affichage | Oui | | `p_cle_envoi` |
| `nom` | Texte | Oui | 150 | `p_nom` |
| `email` | Texte, mis en minuscules | Oui | 254 | `p_email` |
| `telephone` | Texte | Non | 30 | `p_telephone` |
| `societe` | Texte | Non | 150 | `p_societe` |
| `categorie_id` | Identifiant d'une catégorie active | Oui | | `p_categorie_id` |
| `objet` | Texte | Oui | 150 | `p_objet` |
| `description` | Texte | Oui | 5 000 | `p_description` |
| `consentement` | Case cochée | Oui | | `p_consentement` |
| `site_web` | Champ piège, invisible | Doit rester vide | | Non transmis |
| Adresse IP du visiteur | Lue par le serveur | | | `p_empreinte_ip` : une empreinte chiffrée, jamais l'adresse |

Ordre des contrôles : champ piège, puis règles du formulaire, puis limite d'envois dans la base (5 en 10 minutes par empreinte d'adresse IP). Les mêmes longueurs sont des contraintes de la base.

| Issue | Ce que voit le visiteur |
|---|---|
| Réussite | Page de confirmation `/confirmation/[jeton]`, avec la référence `NOVA-AAAA-NNNN` |
| Champ invalide | Message sous le champ. La saisie est gardée |
| `TROP_D_ENVOIS`, `ENVOI_IMPOSSIBLE`, `ERREUR_INATTENDUE` | Bandeau en haut du formulaire. La saisie est gardée |

### Erreurs, nouvelles tentatives, journalisation

| Point | Comportement |
|---|---|
| Nouvelle tentative automatique | Aucune. L'écran propose « Réessayer » |
| Doublon | Un second envoi avec la même `cle_envoi` renvoie la demande déjà créée (double clic, connexion coupée) |
| Journalisation métier | La fonction SQL écrit l'historique de la demande et le journal de l'application, dans le même bloc que le changement |
| Journalisation technique | Erreur imprévue : nom de la fonction et code PostgreSQL seulement, dans la console du serveur et dans Sentry. Jamais les paramètres |

---

## 7. Application → Resend

Source : `lib/server/emails.ts`, règle AD-13 de l'architecture.

| Point | Valeur |
|---|---|
| Sens | Le serveur demande à Resend d'envoyer un email |
| Déclencheurs | Dépôt ou saisie d'une demande (email de confirmation) ; « Mot de passe oublié » (lien de nouveau mot de passe) |
| Protocole | Bibliothèque Resend, en HTTPS |
| Authentification | Clé `RESEND_API_KEY`, lue par ce seul module, côté serveur. Rangée dans les variables Netlify |
| Droit de la clé | Le dépôt ne dit pas quel droit porte la clé de l'application. Pour la clé de N8N, c'est « envoi seulement » |
| Délai maximal | 5 secondes. Au-delà, l'envoi est compté comme un échec |

**État en production : aucune clé Resend n'est saisie. Aucun email ne part.** Les demandes sont enregistrées et leur détail l'indique.

### Mode démonstration

| Réglage `EMAILS_AUTORISES` | Effet |
|---|---|
| Vide | Personne ne reçoit d'email. Aucun appel à Resend |
| Une liste d'adresses | Seules ces adresses reçoivent un email |
| `*` | Toutes les adresses (vraie production, avec un domaine vérifié) |

Pour une adresse hors liste, rien n'est envoyé et l'état noté est `non_envoye_demo`. Le passage en vraie production se fait par deux variables, sans changer le code.

### Mapping : email de confirmation

| Champ de l'email | Source |
|---|---|
| Expéditeur | Nom affiché des paramètres, avec l'adresse `EMAIL_EXPEDITEUR` (à défaut, l'adresse d'essai de Resend) |
| Destinataire | Email saisi par le demandeur |
| Objet | « Votre demande [référence] a bien été enregistrée » |
| Corps (texte et HTML) | Référence, objet, date à l'heure de Paris, nom et email de contact de l'entreprise |
| **Jamais dans l'email** | La description, le téléphone, la société, le nom du demandeur |
| Clé anti-doublon | `confirmation-demande/` suivi de l'identifiant de la demande : deux envois pour la même demande donnent un seul email |

L'email de mot de passe contient seulement le lien, valable 24 heures. Il ne cite ni le nom ni l'adresse du membre.

**Invitations.** Aucun email d'invitation n'est envoyé. Le lien est affiché à l'administrateur, qui le copie et le transmet lui-même.

### Résultat et erreurs

L'email part **après** l'enregistrement de la demande. Son résultat est ensuite noté sur la demande par la fonction `noter_resultat_email`.

| État noté | Sens |
|---|---|
| `en_attente` | Demande enregistrée, résultat pas encore noté |
| `envoye` | Resend a accepté l'email |
| `echec` | Clé absente, délai dépassé, erreur de Resend ou exception. Un code court est gardé, jamais le message |
| `non_envoye_demo` | Adresse hors de la liste autorisée |
| `sans_email` | Demande saisie sans adresse email |

| Point | Comportement |
|---|---|
| Effet d'un échec | **Un email non envoyé n'annule jamais l'action.** La demande reste enregistrée |
| Nouvelle tentative | Aucune automatique. Si le même formulaire est renvoyé et que l'état est resté `en_attente`, l'envoi est retenté |
| Journalisation | L'échec est noté sur la demande et inscrit au journal de l'application. La console du serveur reçoit un code, jamais l'adresse |

---

## 8. Application → Sentry

Sources : `lib/sentry/options.ts`, `instrumentation.ts`, `instrumentation-client.ts`, [securite.md](../securite.md#suivi-des-erreurs).

| Point | Valeur |
|---|---|
| Sens | L'application envoie ses erreurs imprévues à Sentry |
| Déclencheurs | Erreur d'une page ou d'une action serveur ; erreur dans le navigateur ; erreur imprévue d'un appel à la base |
| Protocole | Bibliothèque Sentry pour Next.js, en HTTPS, vers la région Union européenne |
| Authentification | Adresse d'envoi (DSN) dans `NEXT_PUBLIC_SENTRY_DSN`. Cette variable est lisible par le navigateur |
| Activation | Seulement si la variable est remplie. Sinon, rien n'est envoyé |

### Ce qui part, et ce qui est retiré

| Envoyé | Retiré avant l'envoi |
|---|---|
| Type d'erreur et message, emails et téléphones masqués | La personne connectée, les cookies, les en-têtes (donc l'adresse IP) |
| Trace du code | Le corps des requêtes, donc le texte des formulaires |
| Adresse de la page, sans ses paramètres | Les paramètres d'adresse, les valeurs des variables, les données des requêtes SQL |
| Environnement et numéro de version | Le nom de la machine, les données libres |

Ne sont pas activés : l'enregistrement d'écran, le suivi de session, le suivi des performances, l'envoi de journaux. Un test automatique vérifie ces options.

| Point | Comportement |
|---|---|
| Sentry en panne ou injoignable | L'envoi est protégé : il ne fait jamais échouer l'action en cours |
| Nouvelle tentative | Aucune n'est réglée dans le code du projet |
| Alerte | Email au responsable technique à chaque nouvelle erreur importante |

---

## 9. GitHub Actions → Supabase

Sources : `.github/workflows/`, [maintenance.md](../exploitation/maintenance.md), [continuite.md](../exploitation/continuite.md).

Une tâche GitHub Actions est un script lancé par GitHub, à heure fixe ou à la main.

| Tâche | Déclencheur | Ce qu'elle fait dans la base | Durée maximale |
|---|---|---|---|
| **Sauvegarde nocturne** | Chaque nuit à 2 h UTC ; à la main ; à chaque modification de son fichier | Lit tout : rôles, structure et données. N'écrit rien | 30 minutes |
| **Réveil** | Chaque jour à 6 h UTC ; à la main ; à chaque modification de son fichier | Une requête en lecture seule (compter les demandes), sur le développement et la production | 5 minutes |
| **Tests** | Chaque demande de fusion et chaque envoi sur `main` | Applique les migrations et joue les tests, sur la base de **développement** seulement | |
| **Restauration de test** | À la main | Aucun accès à Supabase : elle restaure dans une base jetable | 30 minutes |

| Point | Valeur |
|---|---|
| Protocole | Connexion PostgreSQL directe à la base (le réveil exige une connexion chiffrée). La sauvegarde exige l'adresse du *pooler* en mode session (port 5432) et refuse toute autre adresse |
| Authentification | Adresse de connexion, mot de passe compris, dans les secrets GitHub `PROD_SUPABASE_DB_URL` et `DEV_SUPABASE_DB_URL`. Un secret GitHub ne peut plus être relu une fois enregistré |
| Droit minimal | Les tâches n'ont qu'un droit de lecture sur le dépôt. **Limite** : la sauvegarde lit toute la base, comptes compris. Aucun compte de base limité à la lecture n'est prévu dans le dépôt |
| Chiffrement | Fichier chiffré en AES-256 avec la phrase `SAUVEGARDE_PHRASE` (32 caractères au moins). La tâche vérifie qu'une mauvaise phrase est refusée et que rien n'est lisible en clair |
| Sortie | Un fichier chiffré gardé 30 jours sur GitHub |

### Mapping de la sauvegarde

| Fichier exporté | Contenu |
|---|---|
| `roles.sql` | Les rôles de la base |
| `structure.sql` | Tables, fonctions, règles d'accès |
| `donnees.sql` | Toutes les données, comptes compris |

Les trois fichiers sont réunis dans une seule archive chiffrée. Les fichiers en clair sont effacés avant l'envoi.

### Erreurs

| Situation | Comportement |
|---|---|
| Secret absent, phrase trop courte, adresse refusée, export vide | La tâche s'arrête en rouge avec un message précis. Rien n'est exporté. Liste des messages : [maintenance.md](../exploitation/maintenance.md#si-la-tâche-est-rouge) |
| Nouvelle tentative | Aucune automatique. On relance à la main |
| Journalisation | Onglet **Actions** du dépôt. Les journaux n'affichent aucune donnée |
| Tâche qui ne se lance pas | **Aucune alerte.** GitHub a presque toujours lancé la sauvegarde en retard, le plus souvent de 6 à 21 heures, et a sauté une nuit ([continuite.md](../exploitation/continuite.md#politique-de-sauvegarde)) |

---

## 10. Contrat N8N → application (version 1 construite)

**Statut : version 1 construite le 07/12/2026, essayé de bout en bout le 07/12/2026, en local sur la base de développement ([compte rendu](../../n8n/resultats-tests.md#essai-du-lien-avec-lapplication-07122026)).** La route `POST /api/integrations/demandes` existe (`lib/server/integration-n8n.ts`), et le workflow des demandes l'appelle par deux nœuds de plus. Ce chapitre reste le contrat cible : la version 1 n'en fait qu'une partie.

| Point du contrat | Version 1 |
|---|---|
| Secret partagé, mêmes règles que le formulaire, `cle_envoi` contre les doublons | ✅ Fait |
| Réponses 201, 200, 400, 401, 429, 500 | ✅ Fait (405 en plus pour les autres méthodes) |
| Correspondance des catégories | 🟠 Écrite dans le code, pas dans une table modifiable : Commercial → « Demande d'information », Support → « Problème technique », Administratif → « Question administrative », À trier → « Autre » |
| Limite de débit de 30 appels par minute | 🟠 5 envois en 10 minutes pour toute l'intégration (la limite du formulaire public, appliquée à une empreinte fixe) |
| Colonne `origine`, numéro d'exécution dans l'historique | ❌ Seulement dans la trace du serveur. La demande porte le canal « Formulaire » |
| Nouvelles tentatives et feuille « à reprendre » dans N8N | ❌ Si l'application ne répond pas, le workflow continue et le signale ; rien ne rejoue l'envoi |
| Agent : consentement avant la transmission, référence donnée au client | ❌ Pas fait : l'agent appelle encore l'ancien workflow |
| Activation en production | ❌ La variable `INTEGRATION_N8N_SECRET` n'est pas créée : la route en ligne refuse tout appel |

La suite est à l'étape 7 de la [roadmap](../business-case.md#roadmap).

**Principe.** N8N n'écrit plus dans la feuille Google. Il appelle une adresse de l'application, qui enregistre la demande par la même fonction SQL que le formulaire public (`deposer_demande`). La demande reçoit donc une référence `NOVA-AAAA-NNNN`, apparaît dans la liste de l'équipe et suit les mêmes règles de conservation et d'effacement. N8N ne reçoit aucune clé de la base : la règle « le navigateur et les outils extérieurs ne parlent jamais à la base » reste vraie.

| Point | Valeur prévue |
|---|---|
| Sens | N8N envoie une demande à l'application |
| Adresse | `POST /api/integrations/demandes`, sur le site de l'application |
| Format | JSON, en UTF-8 |
| Authentification | Un secret partagé, envoyé dans l'en-tête `Authorization: Bearer …`. Gardé dans les identifiants chiffrés de N8N et dans les variables du serveur, jamais dans le dépôt. Comparaison à temps constant |
| Limite de débit | 30 appels par minute pour ce secret, comptés dans la base comme pour le formulaire |
| Doublons | Le champ `cle_envoi` : deux appels avec la même clé ne créent qu'une demande, et renvoient la même référence |

### Contrat d'entrée prévu

| Champ | Type | Obligatoire | Longueur maximale | Correspondance dans l'application |
|---|---|---|---|---|
| `cle_envoi` | Identifiant aléatoire, créé par N8N au début de l'exécution | Oui | | `p_cle_envoi` |
| `origine` | `workflow` ou `agent` | Oui | | Nouvelle colonne `origine` de la demande (valeur `formulaire` pour l'existant) |
| `nom` | Texte | Oui | 150 | `p_nom` |
| `email` | Texte, en minuscules | Oui | 254 | `p_email` |
| `telephone` | Texte | Non | 30 | `p_telephone` |
| `societe` | Texte | Non | 150 | `p_societe` |
| `categorie` | `Commercial`, `Support`, `Administratif` ou `À trier` | Oui | | Voir la correspondance ci-dessous |
| `objet` | Texte | Oui | 150 | `p_objet`. À défaut, les 150 premiers caractères du message |
| `description` | Texte | Oui | 5 000 | `p_description` |
| `consentement` | Vrai ou faux | Oui, et doit valoir vrai | | `p_consentement`. L'agent doit donc demander l'accord du client avant de transmettre |
| `execution` | Numéro de l'exécution N8N | Non | 50 | Écrit dans l'historique de la demande, pour retrouver la trace |

**Correspondance des catégories.** Le workflow classe en trois catégories fixes ; l'application a une liste gérée par les administrateurs. Une table de correspondance, modifiable par un administrateur, relie chaque catégorie du workflow à une catégorie active. Sans correspondance, ou pour `À trier`, la demande arrive dans une catégorie « À trier » créée pour cela : aucune demande n'est refusée à cause d'un classement.

### Réponses prévues

| Cas | Code HTTP | Corps |
|---|---|---|
| Demande créée | 201 | `{ "ok": true, "reference": "NOVA-AAAA-NNNN" }` |
| Même `cle_envoi` déjà reçue | 200 | `{ "ok": true, "reference": "NOVA-AAAA-NNNN", "deja_recue": true }` |
| Champ manquant ou invalide | 400 | `{ "ok": false, "code": "DONNEES_INVALIDES", "champs": ["email"] }` |
| Secret absent ou faux | 401 | `{ "ok": false, "code": "ACCES_REFUSE" }` |
| Trop d'appels | 429 | `{ "ok": false, "code": "TROP_D_ENVOIS" }`, avec l'en-tête `Retry-After` |
| Erreur du serveur ou de la base | 500 | `{ "ok": false, "code": "ERREUR_INATTENDUE" }` |

Aucune réponse ne contient de donnée du client. Les codes reprennent ceux de l'application (voir « Traduction des erreurs » au chapitre 6).

### Erreurs et nouvelles tentatives prévues

- **429 ou 500, ou pas de réponse en 10 secondes** : N8N réessaie 3 fois, après 5, 30 puis 120 secondes, avec la **même** `cle_envoi`. C'est ce champ qui rend la nouvelle tentative sans danger.
- **Après le troisième échec** : la demande part dans une feuille « à reprendre » et une alerte Telegram prévient l'équipe. Aucune demande n'est perdue en silence.
- **400 ou 401** : pas de nouvelle tentative. Alerte immédiate, car c'est une erreur de réglage, pas une panne.
- **Journal** : l'application écrit une ligne d'historique « créée par intégration », avec l'origine et le numéro d'exécution. N8N garde son exécution 14 jours.

### Ce qu'il faut construire, dans l'ordre

1. La colonne `origine`, la table de correspondance des catégories et la catégorie « À trier » (une migration).
2. La route de l'application, avec le secret, la limite de débit et les tests : secret faux, doublon, champ invalide, catégorie inconnue.
3. Dans N8N : remplacer le nœud Google Sheets par l'appel HTTP, ajouter les nouvelles tentatives et la feuille « à reprendre ».
4. Dans l'agent : demander le consentement avant la transmission, et donner la référence au client dans la réponse.
5. Héberger N8N, sans quoi l'appel ne part que lorsque le PC est allumé.

**Dans l'autre sens** (application → N8N, par exemple prévenir N8N d'un changement de statut), rien n'est prévu pour l'instant : aucun besoin écrit ne le demande.

## Limites

Uniquement ce que le dépôt montre.

**Intégration entre l'application et N8N**

- **L'application et N8N sont reliés en version 1 seulement.** Depuis le 07/12/2026, une demande classée par le workflow est enregistrée dans l'application ; c'est essayé en local, pas activé en production ([chapitre 10](#10-contrat-n8n--application-version-1-construite)). Une demande du formulaire en ligne ne passe pas par le workflow, et l'agent n'est pas relié.
- Les catégories ne sont pas les mêmes : trois catégories fixes dans le workflow, une liste gérée par les administrateurs dans l'application.
- Le workflow n'a ni téléphone, ni société, ni objet séparé, ni consentement : son contrat est plus pauvre que celui du formulaire.

**Webhook et agent**

- Le webhook n'a **pas d'authentification**. C'est acceptable tant que N8N n'écoute que sur le PC.
- **Pas de limite de débit** sur le webhook ni sur le chat.
- Pas de protection contre les doublons sur le webhook.
- Pas de longueur maximale sur le message envoyé à l'agent.
- N8N est joignable **seulement en local**. La validation Telegram se fait donc depuis le PC du responsable technique.
- Si Google Sheets ou Resend échoue, l'appelant du webhook ne reçoit pas de réponse définie.
- L'alerte Telegram en cas d'erreur est testée pour l'agent. Pour le workflow des demandes, ce réglage reste à faire et à tester ([continuite.md](../exploitation/continuite.md)).
- L'image N8N utilisée est la dernière version publiée (`latest`), sans numéro fixé. Les essais ont été faits sur la version 2.47.3.

**Clés et données**

- L'autorisation Google donnée à N8N couvre toutes les feuilles du compte.
- La clé Claude peut engager des dépenses. Le plafond mensuel est à fixer dans la console Anthropic : le dépôt ne montre pas qu'il l'est.
- Le journal de l'agent garde les conversations entières dans la feuille Google, sans durée de conservation fixée. Les alertes Telegram contiennent le texte du client. Voir le [registre RGPD](../registre-rgpd.md#traitement-6--automatisation-n8n-et-agent-ia-nova-démonstration).
- Les accords avec les fournisseurs (traitement des données, transferts hors Union européenne) n'ont été relevés qu'en partie le 09/12/2026, pas relus en entier : [registre RGPD](../registre-rgpd.md#sous-traitants-et-transferts-hors-union-européenne).

**Application**

- Aucun email ne part en production : pas de clé Resend, pas de domaine vérifié.
- Aucune nouvelle tentative automatique, ni pour un appel à la base, ni pour un email.
- La sauvegarde lit la base avec une adresse de connexion complète, détenue par GitHub.
- Le dépôt étant public, les contrats décrits ici sont lisibles par tous. Aucun secret n'y figure.

## Revue

Ce document est relu à chaque nouvelle intégration, et à chaque changement d'un fichier de workflow N8N ou d'une forme de résultat.
