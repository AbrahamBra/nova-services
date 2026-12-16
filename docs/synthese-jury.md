# Synthèse du dossier : une page par bloc

Pour chaque bloc : ce qui est prouvé, par quelle preuve, ce qui manque, et la suite. Le détail est dans les documents cités. La liste complète des livrables est dans [dossier-jury.md](dossier-jury.md).

**Statut.** L'application est un démonstrateur de formation, en ligne, sans client réel. Chiffres relevés le 09/12/2026.

## Bloc 1 — Besoin et gestion de projet

| Prouvé | Preuve |
|---|---|
| Le besoin est écrit : 4 profils d'utilisateurs, 4 parcours, un périmètre avec ce qui est exclu | [PRD](../_bmad-output/planning-artifacts/prds/prd-coursenia-2026-11-03/prd.md), sections 2 et 9 |
| 32 stories construites, avec 106 critères d'acceptation | [epics.md](../_bmad-output/planning-artifacts/epics.md) |
| 3 maquettes des écrans décisifs | [mockups/](../_bmad-output/planning-artifacts/ux-designs/ux-coursenia-2026-11-03/mockups/) |
| Un business case chiffré, avec son seuil : rentable au-delà de 85 demandes par semaine | [business-case.md](business-case.md) |
| Les données personnelles sont cartographiées, avec leur base légale | [registre-rgpd.md](registre-rgpd.md) |

**Ce qui manque.** Les tests utilisateurs de l'application ne sont pas faits : le protocole est prêt ([tests-utilisateurs.md](tests-utilisateurs.md)). Il existe seulement des retours informels de quatre proches, et le test d'une maquette par une personne ([premiers retours](tests-utilisateurs.md#premiers-retours-hors-protocole)). Les chiffres du business case sont des hypothèses, car l'entreprise est fictive. Le gain principal, les oublis évités, n'est pas chiffré.

**Suite.** Une à trois séances de test (trois est la cible), puis un pilote de 4 semaines pour remplacer les hypothèses par des mesures.

## Bloc 2 — Conception

| Prouvé | Preuve |
|---|---|
| 12 tables décrites colonne par colonne, avec leurs règles d'intégrité et 23 codes d'erreur | [dictionnaire-de-donnees.md](conception/dictionnaire-de-donnees.md) |
| La vie d'une demande : 3 statuts, 12 opérations permises, tout le reste refusé par la base | [workflows-metier.md](conception/workflows-metier.md) |
| Un design system et des règles d'accessibilité, contrôlées par 30 tests automatiques | [DESIGN.md](../_bmad-output/planning-artifacts/ux-designs/ux-coursenia-2026-11-03/DESIGN.md) ; [plan de tests](qualite/plan-de-tests.md) |
| Chaque échange avec un service extérieur a son contrat | [specifications-integration.md](conception/specifications-integration.md) |
| Une exigence de performance mesurée : la liste répond en 438 ms au pire, pour une cible de 2 s | [qualite-de-service.md](conception/qualite-de-service.md) |

**Ce qui manque.** Le délai de traitement de 2 jours ouvrés est écrit, mais l'application ne le calcule pas et n'alerte pas. La disponibilité cible (99 % en heures ouvrées) est proposée, mais aucune sonde ne la mesure. Le lien entre N8N et l'application existe en version 1, essayé en local le 07/12/2026 ; il n'est pas activé en production et l'agent n'est pas relié ([chapitre 10](conception/specifications-integration.md#10-contrat-n8n--application-version-1-construite)).

**Suite.** Afficher l'âge de chaque demande, puis alerter au-delà de 2 jours ouvrés.

## Bloc 3 — Construction

| Prouvé | Preuve |
|---|---|
| L'application est en ligne et utilisable | <https://nova-services-abraham.netlify.app> |
| 34 migrations, des contraintes dans la base, un jeu d'essai refusé par la production | `supabase/migrations/`, `supabase/essai/` |
| 1 554 tests du code et de la base, 246 tests dans un navigateur, tous verts à la dernière exécution | [plan-de-tests.md](qualite/plan-de-tests.md), exécution du 09/12/2026 |
| Une fusion est refusée tant que les tests et la recherche de secrets ne sont pas verts | Règle « Protéger main », active depuis le 06/11/2026 |
| Un workflow N8N qui reçoit, classe, enregistre et prévient : 7 cas sur 7 | [n8n/resultats-tests.md](../n8n/resultats-tests.md) |
| Chaque erreur de l'IA repérée est notée, avec sa correction | [exemples-usage-ia.md](exemples-usage-ia.md) |

**Ce qui manque.** Le workflow N8N enregistre ses demandes dans l'application depuis le 07/12/2026, mais seulement en local : en production, le secret n'est pas créé. Il n'y a pas de tableau de bord unique. 14 exécutions de tests sur 97 ont été rouges, et un test reste inexpliqué. Deux numéros de version seulement pour 23 fusions sur `main`.

**Suite.** Activer en production le lien entre N8N et l'application, et publier la prochaine version sous le numéro 1.1.0.

## Bloc 4 — Déploiement et exploitation

| Prouvé | Preuve |
|---|---|
| Deux environnements séparés, une mise en ligne automatique après des tests verts sur la demande de fusion (6 fois, en novembre, l'exécution relancée sur `main` a été rouge) | [compte-rendu-mise-en-production.md](exploitation/compte-rendu-mise-en-production.md) |
| Un retour arrière joué en production : moins d'une minute, 9 minutes avec les vérifications | [Procès-verbal du 06/11/2026](exploitation/retour-arriere.md#essai-réel) |
| 32 sauvegardes planifiées sans échec en 33 jours, chiffrées, hors de l'hébergeur de la base | [continuite.md](exploitation/continuite.md) |
| Deux restaurations de test réussies : 6 demandes sur 6 et un effacement refait le 10/11 ; 2 sur 2 le 07/12, après un échec dont la cause a été trouvée et corrigée | [Procès-verbaux](exploitation/restauration.md#essai-réel) |
| 18 actions réparties entre les profils, vérifiées dans la base et par des tests | [matrice-des-droits.md](matrice-des-droits.md) |
| Un support à deux niveaux et un registre des traitements | [support.md](support.md) ; [registre-rgpd.md](registre-rgpd.md) |

**Ce qui manque.** Ni double authentification ni connexion unique dans l'application. La restauration a été jouée à la main le 07/12/2026 sur le poste du responsable technique, mais jamais dans un nouveau projet de l'hébergeur avec bascule du site. Une seule personne détient tous les accès. 14 écarts RGPD restent ouverts sur 16 écrits (2 corrigés, 2 avancés en partie), dont le serveur du site aux États-Unis.

**Suite.** Restauration réelle chronométrée, suppléant nommé, double authentification, puis les écarts RGPD avant tout client réel.

## Bloc 7 — Solution pilotée par l'IA

| Prouvé | Preuve |
|---|---|
| Un agent qui cherche dans 36 sections de connaissances, répond avec sa source, ou passe la main | [n8n/agent/README.md](../n8n/agent/README.md) |
| 13 scénarios réussis : 4 réponses justes sur 4, aucune réponse inventée sur 3 pièges | [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md) |
| Aucune action sans validation humaine : l'outil est branché derrière la validation, pas derrière l'agent | [garde-fous.md](../n8n/agent/garde-fous.md) |
| L'agent annonce qu'il est une IA : 3 réponses conformes sur 3 | [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md#latence) |
| Un coût mesuré : environ 0,0005 $ par message | [plan de tests de l'agent](../n8n/agent/plan-de-tests.md) |
| Les données de l'agent et leurs destinations sont listées | [registre-donnees-rag.md](../n8n/agent/registre-donnees-rag.md) |

**Ce qui manque.** L'agent tourne sur un seul PC. Les scénarios ont été écrits par l'auteur ; ils ont été rejoués trois fois le 07/12/2026, le même jour et sur le même poste. La latence est mesurée sur 30 messages seulement (médiane 5,7 s, 95e centile 10,9 s, un message à 74 s). Il n'y a ni modération ni masquage des données sensibles. La validation Telegram ne fonctionne que depuis le PC.

**Suite.** Faire écrire des questions par une autre personne, puis héberger l'agent.

## Ce qui reste à faire avant la soutenance

La liste pas à pas est dans [avant-la-soutenance.md](avant-la-soutenance.md).
