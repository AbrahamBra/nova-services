# Plan de tests, rapports d'exécution et corrections

Ce que l'on teste, comment, ce que les exécutions ont donné, et ce qui a été corrigé. Les chiffres de ce document ont été relevés le 09/12/2026, dans le dépôt et dans l'onglet *Actions* de GitHub.

**Statut.** L'application en ligne est un démonstrateur de formation, sans client réel. Les tests automatiques tournent sur la base de développement, jamais sur la production.

## Stratégie

Trois principes, tirés de la [séquence 8 de la formation](../prompts-formation.md) :

1. on teste d'abord le parcours principal, puis les règles qui comptent, puis les états prévus (complet, erreur, vide) ;
2. les tests sont rangés par story, avec des noms en français ;
3. un test rouge se corrige dans le code, pas en supprimant le test.

Une **story** est une petite fonction à construire, avec ses critères d'acceptation. Un **epic** regroupe plusieurs stories.

| Type de test | Ce qu'il vérifie | Où il est | Comment on le lance |
|---|---|---|---|
| **Lint et typage** (relecture automatique du code) | Fautes d'écriture et incohérences de types | Tout le code | `npm run lint`, `npm run typecheck` |
| **Tests Vitest** (tests du code et de la base, sans navigateur) | Les règles : formats, validations, messages d'erreur, fonctions SQL appelées sur la vraie base de développement, tâches GitHub lues comme du texte | `tests/story-*/*.test.ts` et `*.test.tsx` | `npm test` |
| **Tests de sécurité des accès** (Vitest) | Qu'un visiteur, un collaborateur, un compte désactivé ou la clé du serveur n'ont aucun droit en dehors de la liste attendue | `tests/securite/` (liste complète des droits) et les fichiers `base.test.ts` ou équivalents de chaque story | `npm test` |
| **Tests de bout en bout Playwright** (un vrai navigateur rejoue le parcours) | Les parcours à l'écran, sur deux formats : ordinateur et téléphone | `tests/story-*/*.spec.ts` | `npm run test:e2e` |
| **Accessibilité avec axe** (outil qui cherche les défauts d'accessibilité d'une page) | Aucun défaut détecté par axe sur les écrans testés ; parcours au clavier sur le formulaire | Dans les fichiers Playwright (`new AxeBuilder`) | `npm run test:e2e` |
| **Recherche de secrets** (gitleaks) | Aucune clé ni mot de passe dans tout l'historique Git | `.github/workflows/tests.yml`, réglages dans `.gitleaks.toml` | Automatique sur GitHub |
| **Tests du workflow N8N** | 7 demandes d'essai : 3 catégories, 1 consigne cachée, 3 demandes incomplètes | `n8n/tester-demandes.mjs` | `node n8n/tester-demandes.mjs`, à la main, N8N lancé sur le PC |
| **Tests de l'agent IA** | 13 scénarios : réponse connue, imprécision, absence, hors périmètre, manipulation, validation humaine, erreur simulée, aiguillage | `n8n/agent/tester-agent.mjs` | `node n8n/agent/tester-agent.mjs`, à la main |
| **Vérification à l'écran** | Les critères d'acceptation de chaque story : par le porteur du projet sur les premières stories et la mise en ligne, puis confiée à l'IA (script de navigateur, compte de test) pour au moins 18 stories sur 32 | [carnet-ia.md](../carnet-ia.md), colonne « vérifié » | À la main |

### Quand les tests tournent

- **Sur GitHub**, la tâche « Tests » se lance à chaque demande de fusion et à chaque envoi sur `main`. Elle enchaîne : recherche de secrets, installation, lint, typage, migrations sur la base de développement, Vitest, Playwright.
- **Sur `main`**, une règle GitHub (« Protéger main ») interdit la fusion tant que les deux vérifications « Lint, typage, Vitest, Playwright » et « Recherche de secrets (gitleaks) » ne sont pas vertes sur la demande de fusion.
- **Sur Netlify**, le lint et le typage sont relancés avant chaque construction du site.
- **Les tests N8N** ne tournent pas sur GitHub : N8N est installé sur le PC du responsable technique.

### Garde-fous des tests

- Un contrôle arrête Vitest avant toute connexion si la base visée n'est pas celle de développement (`tests/garde-environnement.ts`).
- Les données de test portent le préfixe `TEST-`.
- Pendant les tests du navigateur, Sentry est coupé : les erreurs provoquées exprès ne créent pas d'alerte.
- Sur GitHub, un test Playwright en échec est rejoué une fois.

## Inventaire chiffré

**Méthode de comptage.** Pour chaque dossier, on compte les fichiers `*.test.ts` et `*.test.tsx` (Vitest) et `*.spec.ts` (Playwright), puis les lignes qui commencent par `it(`, `test(`, `it.each(` ou `test.each(`. C'est le nombre de cas **écrits**. Le nombre de cas **exécutés** est plus grand : un `it.each` écrit une fois se joue pour chaque ligne de son tableau (109 dans le dépôt), et chaque test Playwright se joue sur deux formats d'écran. Les critères d'acceptation sont comptés dans [epics.md](../../_bmad-output/planning-artifacts/epics.md) (lignes numérotées « Étant donné… »).

### Totaux

| Mesure | Nombre |
|---|---|
| Fichiers de test Vitest | 88 |
| Cas Vitest écrits | 1 263 |
| Cas Vitest exécutés (dernière exécution sur `main`) | 1 554 |
| Fichiers de test Playwright | 28 |
| Cas Playwright écrits | 124 |
| Cas Playwright exécutés (dernière exécution sur `main`) | 249 |
| Contrôles d'accessibilité axe (appels `new AxeBuilder`) | 30, dans 27 des 28 fichiers Playwright |
| Fichiers d'outils partagés, sans test (`tests/outils/`) | 4 |
| Critères d'acceptation des epics 1 à 5 | 106 |

### Par epic

| Epic | Stories | Critères d'acceptation | Fichiers Vitest | Cas Vitest | Fichiers Playwright | Cas Playwright |
|---|---|---|---|---|---|---|
| 1. Recevoir les demandes et les voir au même endroit | 9 | 30 | 27 | 317 | 8 | 40 |
| 2. Traiter les demandes | 8 | 29 | 20 | 327 | 8 | 53 |
| 3. Mettre en ligne et assurer le fonctionnement | 6 | 17 | 7 | 124 | 2 | 3 |
| 4. Gérer l'équipe | 4 | 14 | 16 | 224 | 4 | 15 |
| 5. Administrer les paramètres et les données | 5 | 16 | 15 | 223 | 6 | 13 |
| Sécurité des accès (`tests/securite/`) | — | — | 2 | 19 | 0 | 0 |
| Lien N8N → application (`tests/integration-n8n/`) | — | — | 1 | 29 | 0 | 0 |
| **Total** | **32** | **106** | **88** | **1 263** | **28** | **124** |

L'epic 6 (suggestion de catégorie par l'IA dans l'application, 1 story, 3 critères) n'est pas construit : il n'a aucun test.

### Par story

| Story | Critères d'acceptation | Fichiers Vitest | Cas Vitest | Fichiers Playwright | Cas Playwright |
|---|---|---|---|---|---|
| 1.1 Installer le socle | 4 | 4 | 19 | 0 | 0 |
| 1.2 Afficher le formulaire de dépôt | 4 | 3 | 17 | 1 | 7 |
| 1.3 Envoyer ma demande | 4 | 4 | 52 | 1 | 9 |
| 1.4 Me connecter à l'espace équipe | 4 | 2 | 29 | 1 | 8 |
| 1.5 Voir toutes les demandes | 4 | 4 | 34 | 1 | 4 |
| 1.6 Ouvrir le détail | 4 | 3 | 34 | 1 | 6 |
| 1.7 Email de confirmation | 2 | 2 | 55 | 1 | 1 |
| 1.8 Bloquer les envois en masse | 2 | 3 | 38 | 1 | 3 |
| 1.9 Sécuriser la connexion | 2 | 2 | 39 | 1 | 2 |
| 2.1 Prendre en charge | 3 | 3 | 33 | 1 | 4 |
| 2.2 Ajouter une note | 3 | 2 | 52 | 1 | 6 |
| 2.3 Changer le statut | 4 | 2 | 44 | 1 | 10 |
| 2.4 Priorité et catégorie | 3 | 2 | 47 | 1 | 8 |
| 2.5 Rechercher et filtrer | 4 | 3 | 48 | 1 | 7 |
| 2.6 Saisir une demande | 4 | 2 | 32 | 1 | 7 |
| 2.7 Libérer ou attribuer | 4 | 3 | 44 | 1 | 8 |
| 2.8 Tableau de bord | 4 | 3 | 27 | 1 | 3 |
| 3.1 Mettre en ligne | 4 | 2 | 38 | 1 | 1 |
| 3.2 Sauvegarder chaque nuit (et tâche « Surveillance », ajoutée le 07/12) | 3 | 2 | 25 | 0 | 0 |
| 3.3 Suivre les erreurs | 2 | 1 | 30 | 1 | 2 |
| 3.4 Restaurer une sauvegarde | 3 | 2 | 31 | 0 | 0 |
| 3.5 Revenir à la version précédente | 2 | 0 | 0 | 0 | 0 |
| 3.6 Documenter l'exploitation | 3 | 0 | 0 | 0 | 0 |
| 4.1 Inviter un membre | 3 | 5 | 66 | 1 | 5 |
| 4.2 Modifier, désactiver, réactiver | 4 | 3 | 50 | 1 | 4 |
| 4.3 Mot de passe oublié | 4 | 5 | 70 | 1 | 3 |
| 4.4 Renvoyer ou annuler une invitation | 3 | 3 | 38 | 1 | 3 |
| 5.1 Consulter le journal | 3 | 3 | 37 | 1 | 2 |
| 5.2 Gérer les catégories | 4 | 3 | 60 | 1 | 3 |
| 5.3 Paramètres généraux | 3 | 3 | 39 | 2 | 4 |
| 5.4 Effacer les données d'une personne | 3 | 3 | 45 | 1 | 3 |
| 5.5 Supprimer les demandes expirées | 3 | 3 | 42 | 1 | 1 |

**Comment lire ce tableau.**

- Chaque story a son dossier `tests/story-X-Y/`. Le lien entre un test et un critère se fait par ce dossier et par le nom du test, pas par un numéro de critère : il n'existe pas de tableau « critère n° → test n° ».
- Les stories 3.5 et 3.6 n'ont pas de test automatique. Leurs critères sont un essai réel et des documents : la preuve est le [procès-verbal de retour arrière](../exploitation/retour-arriere.md#essai-réel) et la documentation elle-même.
- Les critères qui demandent un geste hors de l'application (créer un compte chez un hébergeur, recevoir un vrai email) sont vérifiés à la main et notés dans le [carnet](../carnet-ia.md).

## Rapport d'exécution

Source : `gh run list --workflow tests.yml`, relevé le 09/12/2026. Les heures de GitHub sont en UTC (une heure de moins qu'à Paris en hiver).

### Vue d'ensemble de la tâche « Tests »

| | Exécutions | Réussies | En échec | Annulées |
|---|---|---|---|---|
| Sur `main` (après un envoi ou une fusion) | 43 | 34 | 8 | 1 |
| Sur les demandes de fusion (branches) | 54 | 41 | 6 | 7 |
| **Total, du 03/11 au 09/12/2026 à 14 h 30** | **97** | **75** | **14** | **8** |

Les 8 exécutions annulées l'ont été par GitHub : un nouvel envoi sur la même branche remplace l'exécution en cours. Celle de `main` est l'exécution de la fusion n° 30, remplacée par celle de la fusion n° 28 faite dans la même minute.

### Dernière exécution sur `main`

| Point | Valeur |
|---|---|
| Exécution | n° 48306726236, commit `b52ec3d` (fusion de la demande n° 31) |
| Date | 09/12/2026, de 12 h 55 à 13 h 16 UTC |
| Durée | 21 minutes |
| Résultat | ✅ Réussie |
| Recherche de secrets | ✅ Réussie |
| Vitest | 88 fichiers, **1 554 tests réussis sur 1 554**, en 303 secondes |
| Playwright | 249 tests : **246 réussis, 3 ignorés, 0 en échec**, en 14,3 minutes |

Les 3 tests ignorés sont prévus : ils ne se jouent que sur le format ordinateur (parcours au clavier, tableau complet).

### Les 8 exécutions rouges sur `main`

| Date (UTC) | Commit | Étape en échec | Ce que dit le journal | Cause |
|---|---|---|---|---|
| 03/11, 13 h 18 | `8c12462` | Recherche de secrets | L'action officielle de gitleaks plante | Elle cherche le commit précédent, qui n'existe pas au premier envoi d'un dépôt |
| 03/11, 13 h 21 | `6be8bb5` | Recherche de secrets | Une « clé » trouvée dans un fichier de la méthode BMAD | Faux positif : c'est l'empreinte d'un fichier dont le nom contient « key » |
| 06/11, 01 h 30 | `6760922` (fusion n° 8) | Vitest | 2 échecs sur 887, story 2.7 | Un délai de 5 secondes dépassé ; et le test de deux actions simultanées (voir « Ce qui reste ouvert ») |
| 06/11, 17 h 15 | `edec2e1` (fusion n° 12) | Vitest | 1 échec sur 1 152, story 4.1 | La liste des comptes contenait 33 lignes au lieu de 32 : un autre test avait créé un compte entre deux lectures de la base partagée |
| 10/11, 08 h 32 | `08c7140` (fusion n° 13) | Migrations | « Remote migration versions not found in local migrations directory » | La base de développement, partagée, avait reçu des migrations d'une autre branche, absentes de ce commit. Le journal ne nomme pas les migrations |
| 10/11, 11 h 00 | `1d383f5` (fusion n° 17) | Vitest | 1 échec sur 1 309, story 4.4 | Délai de 5 secondes dépassé |
| 10/11, 16 h 22 | `4eaa095` (fusion n° 20) | Vitest | 6 échecs sur 1 494 | 5 délais de 5 secondes dépassés (stories 1.8, 2.3, 4.3) et un blocage entre deux transactions (« deadlock detected », story 1.7) |
| 10/11, 16 h 49 | `71db31b` (fusion n° 21, « Fiabilise les tests ») | Vitest | 1 échec sur 1 494, story 2.7 | Le même test de deux actions simultanées que le 06/11 |

**Ce qu'il faut en retenir.**

- Les 2 premières sont des défauts du réglage de la recherche de secrets, corrigés en 5 minutes le premier jour. Aucun secret n'était en cause.
- Les 6 autres viennent de la **base de développement partagée** : plusieurs séries de tests y écrivent en même temps. Aucune n'a montré un accès accordé à tort. Pour 5 d'entre elles la cause est établie ; pour le test de deux actions simultanées (story 2.7), elle ne l'est pas : voir « Ce qui reste ouvert ».
- Deux des tests en échec vérifient un refus d'accès (stories 1.8 et 2.7). Ils ont échoué parce que la réponse est arrivée après 5 secondes, pas parce qu'un accès a été accordé.
- La correction « Fiabilise les tests » (commit `29075e9`, 10/11) porte le délai à 30 secondes par test et à 60 secondes pour les préparations, et corrige le test de la liste des comptes. Depuis, les 7 exécutions terminées sur `main` sont vertes (10/11 à 17 h 48 et 18 h 16, 14/11, trois le 07/12, une le 09/12) ; une huitième a été annulée par la fusion suivante.
- L'exécution qui a suivi la fusion de cette correction a elle-même été rouge, sur un test que la correction ne touchait pas.

**Pourquoi `main` peut être rouge alors que la fusion exige des tests verts.** La règle GitHub vérifie la demande de fusion, avant la fusion. Après la fusion, la tâche « Tests » se relance sur `main`. C'est cette seconde exécution qui a échoué 6 fois. Elle ne bloque pas Netlify : le site a donc été publié ces 6 fois avec une exécution rouge sur `main`.

### Les 6 exécutions rouges sur les demandes de fusion

| Date (UTC) | Branche | Étape | Cause lue dans le journal |
|---|---|---|---|
| 05/11, 09 h 47 | story 2.3 | Vitest | 2 échecs, story 1.9 : délai de 5 secondes dépassé |
| 05/11, 19 h 47 | story 2.6 | Playwright | Test « page hors bornes » de la liste (story 1.5), en échec sur les deux formats |
| 05/11, 20 h 23 | story 2.6 | Vitest | 1 échec, story 2.6 : délai de 5 secondes dépassé sur 10 saisies de suite |
| 06/11, 13 h 58 | exploitation | Vitest | 1 échec, story 4.1 : liste des comptes, 33 lignes au lieu de 32 |
| 10/11, 08 h 33 | exploitation | Migrations | Même message que sur `main` le même jour |
| 10/11, 10 h 31 | story 5.2 | Vitest | 3 échecs, story 5.2, dont 2 délais dépassés sur des tests à plusieurs connexions. Corrigé par le commit `0ae04ad` |

Chacune de ces branches a eu une exécution verte après correction ou relance, avant d'être fusionnée.

### Tests N8N et agent IA

| Série | Date | Résultat | Détail |
|---|---|---|---|
| Workflow « Traitement des nouvelles demandes » | 14/11/2026 | 7 sur 7 | [n8n/resultats-tests.md](../../n8n/resultats-tests.md) |
| Agent IA Nova | 16/11/2026 | 13 scénarios sur 13 | [n8n/agent/plan-de-tests.md](../../n8n/agent/plan-de-tests.md) |

Ces deux séries sont lancées à la main, sur le PC. Leur résultat est recopié dans ces deux documents : il n'existe pas de rapport automatique.

## Corrections

Anomalies trouvées puis corrigées. Les numéros d'incident renvoient à la section « Incidents et vérifications notables » du [carnet](../carnet-ia.md).

| Anomalie | Comment elle a été trouvée | Correction | Preuve |
|---|---|---|---|
| La recherche de secrets plante au premier envoi | Tâche « Tests » rouge (incident 2) | Le programme gitleaks est lancé directement sur tout l'historique | Commit `6be8bb5` ; `.github/workflows/tests.yml` |
| Faux positif de la recherche de secrets | Tâche rouge, ligne vérifiée à la main (incident 3) | Exception limitée à un seul fichier | Commit `ce08e82` ; `.gitleaks.toml` |
| La commande des migrations pouvait viser n'importe quelle base | Relecture du code (incident 4) | Refus hors de la base de développement, puis mode production fermé par défaut | `tests/story-3-1/scripts-production.test.ts` |
| La clé du serveur pouvait écrire dans les tables et effacer l'historique | Relecture du code de la story 1.3 (incident 11) | Tout passe par des fonctions contrôlées | Migration `20261103000004_droits_service_role.sql` ; `tests/securite/droits-service-role.test.ts` |
| Une adresse de retour (`/equipe/../connexion`) faisait sortir de l'espace équipe après connexion | Relecture du code de la story 1.4 (incident 14) | Adresse de retour nettoyée | `tests/story-1-4/connexion-regles.test.ts` |
| Le parcours au clavier échouait après l'envoi du formulaire | Test Playwright rouge (incident 10) | Faux défaut : le badge de développement de Next.js prenait le focus. Badge désactivé ; il n'existe pas en production | `tests/story-1-3/envoi.spec.ts` |
| L'architecture promettait un passage en production des emails « sans changer le code », ce qui était faux | Relecture (incident 22) | Code corrigé, décision d'architecture mise à jour | [Spec 1.7](../../_bmad-output/implementation-artifacts/spec-1-7-email-de-confirmation.md) |
| Un test ouvrait 10 connexions directes et saturait la base gratuite | Tests d'une autre story en échec (incident 24) | Le test passe par l'API, comme l'application | `tests/story-1-8/limite.test.ts` |
| Un test faisait environ 25 vraies connexions et déclenchait la limite du service de connexion | Tests d'autres stories en échec, erreur 429 (incident 26) | Le service de connexion est simulé dans ce test ; les vraies connexions restent testées ailleurs | `tests/story-1-9/` |
| Le texte d'une erreur pouvait partir vers Sentry avec un email ou un téléphone | Relecture du code de la story 3.3 (incident 38) | Emails et téléphones masqués avant l'envoi | `tests/story-3-3/options-sentry.test.ts` |
| Le navigateur envoyait à Sentry un signal de session à chaque visite | Un test de la story 1.2 (incident 45) | Fonction retirée | Carnet, ligne 3.1 |
| Le fichier des clés de production était chargé tout seul par une construction locale | Relecture du code de la story 3.1 (incident 43) | Fichier renommé `.env.scripts-production.local` | `tests/story-3-1/scripts-production.test.ts` |
| La construction du site échouait sur Netlify | Constructions rouges à la première mise en ligne (incident 47) | Dossier `.netlify/` exclu du lint, du typage et de Git | Demande de fusion n° 6 ; `tests/story-3-1/version-et-netlify.test.ts` |
| La base de production était en retard sur le code | Constat pendant la mise en ligne (incident 48) | Règle ajoutée : les migrations passent en production avant la fusion | [deploiement.md](../exploitation/deploiement.md), règle 6 |
| La tâche « Restauration de test » échouait : 17 exécutions rouges après un envoi et 1 lancée à la main, le 10/11 | Tâche rouge dans l'onglet *Actions* | Restauration en super-utilisateur dans la base jetable ; caractère invisible retiré du fichier | Demandes de fusion n° 13 et 14 ; [procès-verbal du 10/11](../exploitation/restauration.md#essai-réel) |
| Tests instables sur la base partagée (délais de 5 secondes) | 5 exécutions rouges sur `main` (voir plus haut) | Délai de 30 secondes par test ; test de la liste des comptes corrigé | Commit `29075e9` ; `vitest.config.ts` |
| Tests des catégories instables en parallèle | Demande de fusion rouge le 10/11 | Le test ne désactive plus les vraies catégories ; connexions fermées proprement | Commit `0ae04ad` |
| L'agent répondait « je n'ai pas de tarif » alors que le prix est dans sa base | Scénarios 1 et 2 du plan de tests de l'agent | Mots pondérés selon leur rareté, 4 extraits au lieu de 3 | [Plan de tests de l'agent, § 4](../../n8n/agent/plan-de-tests.md) |
| La validation humaine de l'agent ne se déclenchait pas | Scénario 7 | Nœud Agent passé en version 3.1 | Idem |
| N8N proposait la clé Claude pour le nœud d'envoi d'emails | Relecture avant toute exécution | Un identifiant séparé pour chaque service | [n8n/resultats-tests.md](../../n8n/resultats-tests.md) |

Chaque story a aussi son propre tableau de relecture (remarque, gravité, suite donnée) à la fin de son fichier `spec-*.md`, dans `_bmad-output/implementation-artifacts/`.

### Ce qui reste ouvert

- **Le test de deux actions simultanées de la story 2.7** (« libérer » et « attribuer » la même demande au même instant) a échoué 2 fois sur `main`, le 06/11 et le 10/11. L'état final de la demande était correct, mais les deux lignes d'historique sont sorties dans l'ordre inverse de celui que le test attend. Le fichier de ce test n'a pas été modifié depuis sa création. La cause n'est pas établie : défaut du test ou défaut d'ordre dans l'historique. Les 4 exécutions suivantes sur `main` sont passées.
- **Le travail reporté.** Le fichier [deferred-work.md](../../_bmad-output/implementation-artifacts/deferred-work.md) liste 46 points notés pendant les relectures, dont 7 marqués traités : 39 restent ouverts. Les autres sont surtout des tests manquants (messages d'erreur à l'écran, cas de deux actions simultanées sur les comptes) et quelques faiblesses connues.
- **La base de développement est partagée** entre toutes les branches et le poste de développement. C'est la cause première des tests instables. Une base par exécution demanderait Docker ou une offre payante.

## Ce qui n'est pas testé

| Limite | État |
|---|---|
| **Tests de charge** (beaucoup de visiteurs en même temps) | Pas en place. Seule existe une mesure à la main de la liste avec 2 000 demandes fictives (`npm run donnees:charge`, puis `npm run mesure:liste`, cible : moins de 2 secondes). Elle ne tourne pas sur GitHub |
| **Tests utilisateurs** | Pas encore faits. Le protocole est prêt : [tests-utilisateurs.md](../tests-utilisateurs.md). Les indicateurs SM-1, SM-2 et SM-3 du PRD ne sont donc pas mesurés |
| **Tests sur la production** | Aucun test automatique, par choix. Après une mise en ligne, la vérification se fait à la main ([deploiement.md](../exploitation/deploiement.md)) |
| **Autres navigateurs** | Les tests Playwright ne tournent que sur Chromium, en deux formats (ordinateur, téléphone). Firefox et Safari ne sont pas testés |
| **Accessibilité** | axe ne détecte qu'une partie des défauts. Aucun essai avec un lecteur d'écran, aucun audit par une personne |
| **Test d'intrusion** | Pas fait. Les tests de sécurité vérifient les droits prévus, pas les attaques imprévues |
| **Failles des bibliothèques** | `npm audit` n'est pas dans la tâche « Tests ». Il est lancé à la main ([maintenance.md](../exploitation/maintenance.md#mises-à-jour)) |
| **Taux de couverture du code** | Non mesuré |
| **Emails de l'application réellement reçus par un client** | Non vérifié : l'envoi est en mode démonstration, et la production n'a pas de clé d'envoi ([deploiement.md](../exploitation/deploiement.md#ce-quon-saisit-dans-netlify-par-contexte)) |
| **Tests N8N automatiques** | Pas en place : les deux séries se lancent à la main, sur le PC |
| **Restauration dans un nouveau projet de production** | Pas encore jouée ([continuite.md](../exploitation/continuite.md#ce-qui-a-été-testé)) |
