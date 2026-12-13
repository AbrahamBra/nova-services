# Exigences de qualité de service

Ce que le service doit tenir : rapidité, surveillance, comportement en cas de panne. Pour chaque exigence, ce document dit si elle est **mesurée**, et où est la preuve. Les flux entre systèmes sont décrits dans [specifications-integration.md](specifications-integration.md).

**Statut.** L'application en ligne est un démonstrateur de formation, sans client réel. N8N (l'outil d'automatisation) tourne seulement sur le PC du responsable technique. Aucun chiffre de ce document ne vient d'un usage réel.

Trois mots à connaître :

- **Budget de performance** : le temps maximal qu'on s'autorise pour une opération.
- **Observabilité** : ce qu'on est capable de voir du fonctionnement du service, sans le démonter.
- **Mode dégradé** : ce qui continue de marcher quand une partie est en panne.

## Budgets de performance

### Exigences écrites, et leur mesure

Les exigences viennent du [PRD](../../_bmad-output/planning-artifacts/prds/prd-coursenia-2026-11-03/prd.md) (le cahier des exigences du produit).

| Exigence | Cible | Mesurée ? | Résultat et preuve |
|---|---|---|---|
| **NFR-7** : rapidité de la liste | Moins de 2 secondes avec 2 000 demandes fictives | ✅ **Mesuré** | Pire lecture : **438 ms**. Les autres : entre 127 et 177 ms. Preuve : [carnet d'usage de l'IA](../carnet-ia.md), ligne de la story 2.5 ; script `scripts/mesure-liste.ts` |
| **SM-1** : dépôt d'une demande | Moins de 2 minutes, pour 2 testeurs sur 3 | ❌ **Non mesuré** | Le protocole est écrit dans [tests-utilisateurs.md](../tests-utilisateurs.md). Les séances n'ont pas eu lieu |
| **SM-3** : retrouver une demande parmi 50 | Moins de 30 secondes | ❌ **Non mesuré** | Même protocole, mêmes séances à faire |
| **OPS-1** : une erreur provoquée apparaît dans l'outil de suivi | Moins de 5 minutes | ✅ **Mesuré** | Le 10/11/2026, en production : erreur de test reçue en moins d'une minute ([carnet](../carnet-ia.md), incident 58). Le 04/11/2026, en développement : erreur et email d'alerte reçus |
| Retour à la version précédente | 15 minutes après la décision | ✅ **Mesuré** | Moins d'une minute après le clic, vérification complète en 8 minutes, le 06/11/2026 ([continuite.md](../exploitation/continuite.md#objectifs-de-reprise)) |
| Reprise après perte de la base | 1 jour ouvré | 🟠 **Mesuré en partie** | Déchiffrer et restaurer à la main : 3 minutes le 07/12/2026, sur 2 demandes. Création du projet et bascule du site : jamais jouées ([continuite.md](../exploitation/continuite.md#objectifs-de-reprise)) |

**Ce que la mesure de NFR-7 prouve, et ce qu'elle ne prouve pas.**

- Elle a été faite dans l'environnement de développement, comme le demande le PRD, avec 2 000 demandes créées par `npm run donnees:charge`, puis effacées.
- Elle porte sur 8 combinaisons de recherche et de filtres. Chaque lecture est faite 3 fois et le temps retenu est le plus long.
- Elle mesure le temps de **lecture des données** par le même chemin que la page. Elle ne mesure pas l'affichage complet dans un navigateur.
- Elle n'a pas été faite en production, et elle ne tourne pas dans les tests automatiques : il faut la relancer à la main.

### Délais déjà fixés dans le code et les workflows

Ces valeurs sont des réglages lus dans le dépôt. Ce sont des plafonds, pas des temps mesurés.

| Opération | Plafond | Où |
|---|---|---|
| Envoi d'un email par l'application | 5 secondes, puis compté comme un échec | `lib/server/emails.ts` |
| Recherche dans la liste | Lancée 300 ms après la dernière frappe | Écran de la liste |
| Session d'un membre | Déconnexion après 8 heures | Architecture, règle AD-21 |
| Appel au modèle Claude dans le workflow des demandes | 60 secondes par essai, 2 essais au plus | `n8n/workflow-nova-demandes.json` |
| Envoi de l'email dans le workflow | 30 secondes | Idem |
| Appel du webhook par l'outil de l'agent | 60 secondes | `n8n/agent/workflow-agent-nova.json` |
| Attente de la validation Telegram | 30 minutes | Idem |
| Réponse de l'agent | 1 024 jetons au plus, 6 étapes au plus par message (un jeton est un morceau de mot) | Idem |
| Tâche « Sauvegarde nocturne » | 30 minutes | `.github/workflows/` |
| Tâche « Réveil » | 5 minutes, 10 secondes pour se connecter | Idem |

**Conséquence pour le webhook.** Il ne répond qu'à la fin du traitement. Avec ces réglages, une réponse peut attendre plus de deux minutes si le modèle ne répond pas (deux essais de 60 secondes, puis l'email). Ce cas n'a pas été chronométré.

### Coût mesuré

| Mesure | Valeur | Preuve |
|---|---|---|
| Coût de l'agent par message, fiche de suivi comprise | Environ 0,0005 $ | [Plan de tests de l'agent](../../n8n/agent/plan-de-tests.md) : 13 messages, 32 appels au modèle, environ 0,006 $ |

Le coût du workflow des demandes par demande n'est pas mesuré.

### Cibles proposées, non mesurées

Ces budgets n'existent dans aucun document du projet. Ce sont des **propositions**, à valider puis à mesurer avant une vraie mise en service. Aucune n'est tenue ni vérifiée aujourd'hui.

| Opération | Cible proposée | Comment la mesurer |
|---|---|---|
| Affichage du formulaire public | Moins de 2 secondes | Mesure dans un navigateur, sur le site en ligne |
| Envoi du formulaire jusqu'à la page de confirmation | Moins de 3 secondes, email compris | Idem |
| Réponse du webhook, demande complète | Moins de 15 secondes | Relevé des exécutions dans N8N |
| Réponse du webhook, demande rejetée | Moins de 3 secondes | Idem |
| Réponse complète de l'agent | Médiane sous 10 secondes | Idem. Relevé du 07/12/2026 : réponse complète (pas le premier texte) : médiane 5,7 s, 95e centile 10,9 s, sur 30 messages en trois passages ; un message à 74 s, à cause d'une écriture lente dans la feuille Google ([rapport d'évaluation](../../n8n/agent/rapport-evaluation.md#latence)) |
| Disponibilité du site | 99 % par mois, de 8 h à 19 h les jours ouvrés : au plus 2 h 30 d'arrêt par mois sur ces heures | Sonde extérieure toutes les 5 minutes, qui n'existe pas encore |

**Pourquoi 99 % et pas plus.** L'application remplace une boîte email et des fichiers : une heure d'arrêt retarde des demandes, elle n'en perd pas, car le mode dégradé est écrit ([indisponibilite.md](../exploitation/indisponibilite.md)). Les offres gratuites utilisées ne garantissent aucune disponibilité. Promettre davantage demanderait des offres payantes et une astreinte, que le [business case](../business-case.md) ne finance pas. Cette cible reste une proposition tant qu'aucune sonde ne la mesure.

N8N garde chaque exécution pendant 14 jours. Le temps de réponse du webhook n'a pas été relevé dans le dépôt.

## Observabilité

### Ce qui est observé aujourd'hui

| Outil | Ce qu'il voit | Ce qu'il ne voit pas | Qui le regarde |
|---|---|---|---|
| **Sentry** (suivi des erreurs) | Les erreurs imprévues du serveur et du navigateur, avec la version et l'environnement. Email d'alerte à chaque nouvelle erreur importante | Un site coupé ; une page lente (le suivi des performances est désactivé) ; toute donnée personnelle, retirée avant l'envoi ; les erreurs prévues, comme un formulaire refusé | Responsable technique |
| **Journal de l'application** (Administration → Journal) | Comptes créés, modifiés, désactivés ; paramètres et catégories changés ; effacements et suppressions ; échecs d'email ; connexions bloquées | Les consultations ; les données des demandeurs (jamais écrites) ; les pannes techniques | Administrateurs |
| **Historique d'une demande** | Chaque changement de la demande : qui, quoi, quand | Qui a seulement lu la demande | Tous les membres de l'équipe |
| **État de l'email** sur la demande | Envoyé, en échec, non envoyé (démonstration), sans email | Si l'email a été lu, ou s'il est arrivé en courrier indésirable | Tous les membres de l'équipe |
| **Onglet Actions de GitHub** | Chaque exécution des tâches : sauvegarde, réveil, tests. Une pastille verte ou rouge | Une tâche qui **ne s'est pas lancée** : il n'y a alors rien à voir | Responsable technique, une fois par mois ([maintenance.md](../exploitation/maintenance.md#limites-des-offres-gratuites)) |
| **Compteur de crédits Netlify** | Les crédits consommés dans le mois | Le dépôt ne décrit aucune alerte avant la coupure | Responsable technique, chaque semaine |
| **Exécutions N8N** | Chaque exécution des workflows, réussie ou en erreur, avec les données de chaque nœud. Gardées 14 jours | Rien au-delà de 14 jours ; rien si N8N est arrêté | Responsable technique |
| **Feuille Google, onglet `Demandes`** | Une ligne par demande passée par le workflow : catégorie, statut, remarque, numéro d'exécution | Une demande perdue avant l'écriture | Titulaire de la feuille |
| **Feuille Google, onglet `Journal agent`** | Chaque échange avec l'agent : message, réponse, type, catégorie, priorité, base trouvée ou non | Un échange dont l'exécution a échoué avant le journal | Titulaire de la feuille |
| **Alertes Telegram de l'agent** | Demande urgente, question sans réponse, hors sujet ou manipulation ; erreur d'exécution de l'agent | Une erreur du workflow des demandes (réglage pas en place) ; toute alerte si Telegram est en panne | Membres du groupe de l'équipe |

Le serveur écrit aussi des traces courtes dans sa console (codes seulement, jamais de donnée personnelle). Le dépôt ne décrit pas où les consulter ni combien de temps elles sont gardées.

### Trois faits vérifiés

| Fait | Date | Preuve |
|---|---|---|
| Une erreur de test arrive dans Sentry, sans utilisateur ni adresse IP, et déclenche un email | 04/11/2026, en développement ; 10/11/2026, en production (réception de l'email non notée) | [Carnet](../carnet-ia.md), story 3.3 et incident 58 |
| Une erreur de l'agent déclenche une alerte Telegram | 16/11/2026 | [Plan de tests de l'agent](../../n8n/agent/plan-de-tests.md), test n° 12 |
| La sauvegarde planifiée a tourné 32 fois sans échec, avec un écart maximal de 31 h 30 | Du 05/11 au 07/12/2026 | [continuite.md](../exploitation/continuite.md#politique-de-sauvegarde) |

### Ce qui manque

| Manque | Conséquence | Ce qu'il faudrait |
|---|---|---|
| **Une sonde simple, pas une mesure de disponibilité** | Tâche GitHub « Surveillance », ajoutée le 07/12/2026 : elle ouvre la page publique (3 essais) et vérifie que la dernière sauvegarde a moins de 40 heures. En cas d'échec, la tâche est rouge ; l'email que GitHub doit alors envoyer n'a jamais été constaté. Fusionnée sur `main` le 07/12/2026, deux passages réussis. Elle est réglée pour toutes les 15 minutes, mais GitHub lance les tâches planifiées de ce dépôt avec plusieurs heures de retard ([relevé](../exploitation/tableau-de-bord.md#4-longlet-actions-de-github)) : elle ne donne pas un pourcentage de disponibilité et ne remplace pas une astreinte | Un service de sonde dédié, avec historique et alerte par SMS |
| **Alerte de sauvegarde absente : sur GitHub seulement** | Depuis le 07/12/2026, la tâche « Surveillance » est rouge si la dernière sauvegarde a 40 heures ou plus. Si GitHub suspend les tâches planifiées, elle se tait aussi | Une alerte hébergée ailleurs que sur GitHub |
| **Aucune mesure des temps de réponse** en production | On ne sait pas si le site ralentit | Activer le suivi des performances, ou relever les temps à intervalle fixe |
| **Aucune alerte d'erreur pour le workflow des demandes** | Une exécution en erreur n'est vue que si on ouvre N8N | Brancher le workflow sur « Alertes d'erreur », puis le tester |
| **Un seul canal d'alerte pour N8N** : Telegram | Si Telegram est en panne, aucune alerte ne part | Un second canal |
| **Aucun tableau de bord commun** | Il faut ouvrir sept outils pour avoir une vue d'ensemble | Hors du besoin d'un démonstrateur |
| **Aucun indicateur d'usage relevé** | Aucun chiffre d'activité n'existe ([business case](../business-case.md#indicateurs-de-suivi-kpi)) | Les relever chaque mois une fois le pilote ouvert |
| **Une seule personne** regarde Sentry, GitHub, Netlify et N8N | Rien n'est vu pendant son absence | Un suppléant ([continuite.md](../exploitation/continuite.md#risques-qui-restent)) |
| **Le journal de l'application n'est jamais purgé** | La durée d'un an promise n'est pas appliquée | Le nettoyage nocturne, pas en place ([maintenance.md](../exploitation/maintenance.md#nettoyage-nocturne-purger_technique)) |

## Résilience et modes dégradés

La résilience est la capacité à continuer de rendre le service quand une dépendance tombe. Le plan de reprise et le travail pendant une panne sont dans [continuite.md](../exploitation/continuite.md) et dans la [fiche d'indisponibilité](../exploitation/indisponibilite.md). Ce tableau ajoute le comportement technique, dépendance par dépendance.

### Application en ligne

| Dépendance en panne | Ce qui se passe | Ce qui continue | Preuve |
|---|---|---|---|
| **Supabase** (base et comptes) | Toute page qui lit la base affiche « Le serveur ne répond pas » avec « Réessayer ». Le dépôt est refusé avec le même message ; la saisie reste dans le formulaire. L'erreur part dans Sentry | Rien d'utile dans l'application. L'équipe reçoit les demandes par téléphone et par email, puis les saisit au retour | Règle AD-7 ; `lib/server/appeler.ts` ; [indisponibilite.md](../exploitation/indisponibilite.md) |
| **Supabase en pause** (7 jours sans activité, offre gratuite) | Même effet qu'une panne | Idem. Reprise : relancer le projet, puis la tâche « Réveil » | [continuite.md](../exploitation/continuite.md#plan-de-reprise-pra--que-faire-selon-la-panne) |
| **Netlify** (hébergement) | Le site ne s'ouvre plus. Le visiteur voit une page d'erreur : **aucune page de maintenance n'est prévue** | Les données ne sont pas touchées. Travail par téléphone et email | [continuite.md](../exploitation/continuite.md#plan-de-continuité-pca--travailler-pendant-la-panne) |
| **Crédits Netlify épuisés** | Le site est coupé jusqu'au mois suivant | Idem. Reprise : passer à l'offre payante | [deploiement.md](../exploitation/deploiement.md#crédits-netlify-offre-gratuite) |
| **Resend** (emails) | **Un email non envoyé n'annule jamais l'action.** La demande est enregistrée, le visiteur voit sa confirmation à l'écran. L'état « échec » est noté sur la demande et au journal. Au-delà de 5 secondes, l'envoi est abandonné | Tout le reste | Règle AD-13 ; `lib/server/emails.ts` |
| **Resend absent** (état actuel de la production) | Aucun email ne part. Le détail de la demande l'indique | Tout le reste. Les liens d'invitation sont affichés à l'administrateur, qui les transmet lui-même | [deploiement.md](../exploitation/deploiement.md#variables-denvironnement) |
| **Sentry** | L'envoi d'une erreur échoue en silence. Il ne fait jamais échouer l'action en cours | Toute l'application. Les erreurs ne sont plus vues pendant la panne | `lib/server/appeler.ts` |
| **GitHub Actions** | Plus de sauvegarde ni de réveil. Sans réveil pendant 7 jours, la base se met en pause | L'application, tant que la base n'est pas en pause | [maintenance.md](../exploitation/maintenance.md#limites-des-offres-gratuites) |
| **Secret de brouillage absent** en production (`HMAC_SECRET`) | Le dépôt public et la connexion sont refusés, par sécurité : l'anti-spam et le blocage de connexion ne peuvent plus fonctionner | Le traitement des demandes par les membres déjà connectés, qui n'utilise pas ce secret | [deploiement.md](../exploitation/deploiement.md#variables-denvironnement) ; `lib/actions/` |

### N8N et agent, en local

| Dépendance en panne | Ce qui se passe | Preuve |
|---|---|---|
| **Anthropic**, dans le workflow des demandes | Deux essais, puis le workflow **continue**. La demande est enregistrée « À trier », l'adresse « à trier » est prévenue, la raison est notée | Observé avec une clé invalide ([resultats-tests.md](../../n8n/resultats-tests.md)) |
| **Anthropic**, dans l'agent | L'exécution tombe en erreur. **Le client voit un message technique brut** : aucune réponse de secours, aucun modèle de repli. Une alerte Telegram part vers l'équipe | Test n° 12 et limites connues du [plan de tests](../../n8n/agent/plan-de-tests.md) |
| **Google Sheets**, dans le workflow des demandes | L'exécution s'arrête en erreur. **Rien n'est enregistré, aucun email ne part.** La demande n'existe plus que dans l'exécution N8N, gardée 14 jours | Observé pendant la mise en route ([resultats-tests.md](../../n8n/resultats-tests.md)) |
| **Google Sheets**, dans le journal de l'agent | Non testé. Le workflow ne prévoit ni nouvelle tentative ni solution de repli pour ce nœud | Fichier du workflow |
| **Resend**, dans le workflow des demandes | L'exécution s'arrête en erreur. La demande est **déjà dans la feuille**, mais le service n'est pas prévenu | Observé pendant la mise en route ([resultats-tests.md](../../n8n/resultats-tests.md)) |
| **Telegram** | Non testé. La transmission d'une demande passe obligatoirement par la validation : sans approbation, rien n'est envoyé. Les alertes ne partent plus, alertes d'erreur comprises | [cadrage.md](../../n8n/agent/cadrage.md), section 4 ; fichiers des workflows |
| **Personne ne valide** sous 30 minutes | Rien n'est envoyé, d'après le réglage du workflow. L'agent a pour consigne de ne pas insister et de dire qu'un conseiller reprendra la demande. Le client a déjà reçu sa réponse d'attente. Le refus est testé (test n° 9) ; l'attente de 30 minutes sans réponse ne l'est pas | [Plan de tests](../../n8n/agent/plan-de-tests.md) ; [cadrage.md](../../n8n/agent/cadrage.md), section 4 |
| **N8N arrêté**, ou PC éteint | L'agent et le workflow ne répondent plus. Aucune alerte ne part | N8N ne tourne que sur ce PC |
| **Workflow des demandes en erreur**, appelé par l'agent | L'outil rend l'erreur à l'agent, qui dit au client qu'un conseiller reprendra la demande | Consignes de l'agent ([instructions-systeme.md](../../n8n/agent/instructions-systeme.md)) |

**À retenir.** L'automatisation N8N et l'agent ne sont pas indispensables à l'activité : sans eux, l'application et le travail de l'équipe continuent. L'inverse est vrai aussi : si l'application ne répond pas, le workflow est prévu pour continuer, noter la demande dans la feuille et le signaler dans sa réponse. Ce cas n'a pas été essayé ([résultats des tests](../../n8n/resultats-tests.md#essai-du-lien-avec-lapplication-07122026)).

### Ce qui protège contre les pannes courtes

| Mécanisme | Effet | État |
|---|---|---|
| Clé anti-doublon sur chaque formulaire | Un double clic ou une connexion coupée ne crée pas deux demandes | ✅ En place |
| Clé anti-doublon sur l'email de confirmation | Deux envois pour la même demande donnent un seul email | ✅ En place |
| Saisie conservée en cas d'erreur | Le visiteur ne retape rien | ✅ En place |
| Protection de Netlify contre le décalage de version entre une page déjà ouverte et le serveur (`NETLIFY_NEXT_SKEW_PROTECTION`) | Limite les erreurs pendant une mise en ligne | ✅ Réglée dans Netlify |
| Migrations compatibles avec la version précédente | Le retour arrière reste possible | ✅ Règle AD-10 |
| Nouvelle tentative automatique d'un appel à la base ou d'un email | | ❌ Pas en place |
| File d'attente pour rejouer une demande ou un email en échec | | ❌ Pas en place |
| Page de maintenance | | ❌ Pas en place |
| Second hébergeur ou seconde base | | ❌ Pas en place. Hors du budget d'un démonstrateur |

### Ce qui a été testé

| Mode dégradé | Testé ? |
|---|---|
| Email non envoyé : la demande reste enregistrée | ✅ Tests automatiques de l'application |
| Modèle en panne dans le workflow : classement « À trier » | ✅ Observé pendant la mise en route |
| Erreur de l'agent : alerte Telegram | ✅ Test n° 12 |
| Validation refusée : rien n'est envoyé | ✅ Test n° 9 |
| Retour à la version précédente | ✅ Essai réel du 06/11/2026 |
| Restauration dans une base de test | ✅ Essais du 10/11 et du 07/12/2026 |
| **Exercice de panne simulée** de l'application | 🟠 Fiche déroulée le 10/11/2026 par l'assistant IA ; pas encore par une autre personne ([compte rendu](../exploitation/indisponibilite.md#exercice-de-panne-simulée)) |
| **Panne de Supabase, de Netlify ou de Telegram** | ❌ Jamais provoquée ni simulée |

## Limites des offres

Tous les services sont sur leur offre gratuite. Le tableau complet, avec ce qu'on fait pour chaque limite, est dans [maintenance.md](../exploitation/maintenance.md#limites-des-offres-gratuites). Les coûts et le passage aux offres payantes sont dans l'[architecture](../../_bmad-output/planning-artifacts/architecture/architecture-coursenia-2026-11-03/architecture.md), section 8, et dans le [business case](../business-case.md#coûts).

Ce qui touche directement la qualité de service :

| Limite | Effet sur le service |
|---|---|
| Netlify : crédits mensuels | **Site coupé** au-delà, jusqu'au mois suivant |
| Supabase : pause après 7 jours sans activité | **Site en erreur** tant que le projet n'est pas relancé |
| Supabase : taille de base plafonnée | À surveiller une fois par mois. Loin d'être atteint avec des données fictives |
| Supabase : pas de sauvegarde incluse | Remplacée par la tâche « Sauvegarde nocturne » |
| GitHub : tâches planifiées suspendues après 60 jours sans activité sur le dépôt | Plus de sauvegarde ni de réveil, **sans avertissement** |
| GitHub : heure de lancement non garantie | Sauvegarde lancée le plus souvent avec 6 à 21 heures de retard, une nuit sautée |
| Resend sans domaine vérifié | N'envoie qu'à l'adresse du compte |
| Sentry : nombre d'erreurs par mois plafonné, un seul utilisateur | Une seule personne peut voir les erreurs |
| N8N en local | Disponible seulement quand le PC est allumé |

## Sécurité de base

Les règles de sécurité sont décrites ailleurs. Ce tableau renvoie vers la source et vers la preuve.

| Mesure | Valeur | Où c'est décrit |
|---|---|---|
| Longueurs maximales des champs | 150 pour le nom, la société et l'objet ; 254 pour l'email ; 30 pour le téléphone ; 5 000 pour la description. Vérifiées à l'écran, sur le serveur et dans la base | [specifications-integration.md](specifications-integration.md#exemple-détaillé--le-dépôt-public) |
| Anti-spam du formulaire public | Champ piège invisible ; 5 envois au plus en 10 minutes par adresse IP (gardée sous forme d'empreinte) | Architecture, règle AD-16 |
| Blocage de connexion | 15 minutes après 5 échecs de suite, pour le même email ou la même adresse IP. Déblocage automatique | [support.md](../support.md) ; architecture, règle AD-21 |
| Mot de passe oublié | Une demande par adresse en 60 secondes, 5 par adresse IP en 15 minutes | [Carnet](../carnet-ia.md), story 4.3 |
| Session | Déconnexion après 8 heures | Architecture, règle AD-21 |
| Mot de passe | 8 caractères au minimum. **Pas de double authentification** | [matrice-des-droits.md](../matrice-des-droits.md) |
| Droits d'accès | Vérifiés dans la base et sur le serveur, à chaque action | [matrice-des-droits.md](../matrice-des-droits.md) |
| Secrets | Aucun dans le dépôt ; recherche automatique à chaque fusion | [securite.md](../securite.md#secrets) |
| Données personnelles dans les outils de suivi | Retirées avant l'envoi à Sentry ; jamais dans le journal | [securite.md](../securite.md#suivi-des-erreurs) |
| Contrôles du webhook N8N | Nom 150, email 254, message 5 000 caractères. **Pas d'authentification, pas de limite de débit** | [specifications-integration.md](specifications-integration.md#limites) |

Ces mesures sont couvertes par les tests automatiques de l'application (dossiers `tests/securite/` et `tests/story-*`), sauf celles de N8N, vérifiées par les essais manuels cités plus haut.

## Synthèse : ce qui est tenu, ce qui ne l'est pas

| Sujet | État |
|---|---|
| Rapidité de la liste (NFR-7) | ✅ Mesurée, largement sous la cible, en développement |
| Temps de dépôt et de recherche par un utilisateur (SM-1, SM-3) | ❌ Non mesurés |
| Temps de réponse en production et du webhook | ❌ Non mesurés |
| Temps de réponse de l'agent | 🟠 Mesuré sur 30 messages : médiane 5,7 s, sous la cible de 10 s ; 95e centile 10,9 s, au-dessus ; un message à 74 s |
| Disponibilité cible | 🟠 Proposée (99 % en heures ouvrées), pas mesurée : la sonde alerte, elle ne calcule pas de pourcentage |
| Suivi des erreurs de l'application | ✅ En place, sans donnée personnelle |
| Détection d'un site coupé | 🟠 Tâche « Surveillance », fusionnée le 07/12 ; lancée par GitHub avec plusieurs heures de retard |
| Alerte sur sauvegarde absente | 🟠 Même tâche : rouge si la dernière sauvegarde a 40 heures ou plus ; active après fusion sur `main` |
| Un email en échec n'annule pas l'action | ✅ En place et testé |
| Le workflow survit à une panne du modèle | ✅ En place et observé |
| L'agent survit à une panne du modèle | ❌ Non : message technique brut pour le client |
| Le workflow survit à une panne de Google Sheets | ❌ Non : la demande n'est pas enregistrée |
| Exercice de panne simulée | 🟠 Déroulé une fois par l'assistant IA, pas par une autre personne |

## Revue

Ce document est relu après chaque mesure, après chaque incident, et à chaque changement d'offre ou de fournisseur.
