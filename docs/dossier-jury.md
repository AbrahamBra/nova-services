# Dossier de soutenance : où trouver chaque livrable

Ce document est la table des matières du dossier. Il suit deux ordres : celui des livrables demandés par bloc, puis celui de la présentation orale.

**Statut du projet.** L'application est en ligne comme démonstrateur de formation : <https://nova-services-abraham.netlify.app>. Aucun client réel ne l'utilise. Le workflow N8N et l'agent IA tournent sur le PC du responsable technique. Ce qui n'est pas fait est écrit comme une limite dans chaque document, avec la suite prévue dans la [roadmap](business-case.md#roadmap).

Légende : ✅ en place et prouvé · 🟠 en place en partie, la limite est écrite · ❌ pas fait.

Les documents de cadrage (PRD, architecture, UX) datent du 03/11/2026 et n'ont pas été réécrits. Quand ils diffèrent des documents d'exploitation, ces derniers font foi. Exemple : le PRD annonce un hébergement à Paris ; la base est en Irlande et le serveur du site aux États-Unis ([registre RGPD](registre-rgpd.md)).

**Le sujet d'abord** : [reponse-au-sujet.md](reponse-au-sujet.md) met les 24 exigences du sujet de la formation en face de leur preuve (23 tenues, 1 en partie).

**Pour lire vite** : [synthese-jury.md](synthese-jury.md) donne, pour chaque bloc, ce qui est prouvé, la preuve, ce qui manque et la suite. [exemples-usage-ia.md](exemples-usage-ia.md) montre dix erreurs de l'IA et comment elles ont été vues.

## Livrables par bloc

### Bloc 1 — Besoin et gestion de projet

| Livrable demandé | État | Où |
|---|---|---|
| Veille stratégique : matrice de comparaison et recommandation | ✅ | [veille-strategique.md](veille-strategique.md). Faite en décembre 2026, après la construction, pour vérifier les choix d'outils |
| Expression de besoin : personas, user stories et critères d'acceptation, périmètre | ✅ | [PRD](../_bmad-output/planning-artifacts/prds/prd-coursenia-2026-11-03/prd.md) (utilisateurs §2, périmètre §9) ; [epics et stories](../_bmad-output/planning-artifacts/epics.md) |
| Prototype décisionnel couvrant les parcours clés | 🟠 | Les trois parcours, écran par écran, sur l'application finie : [parcours-ecrans.md](parcours-ecrans.md) (12 écrans sur 14, captures du 09/12/2026). Avant la construction : 3 maquettes statiques, pas encore montrées à des utilisateurs, dans [mockups/](../_bmad-output/planning-artifacts/ux-designs/ux-coursenia-2026-11-03/mockups/) ; [EXPERIENCE.md](../_bmad-output/planning-artifacts/ux-designs/ux-coursenia-2026-11-03/EXPERIENCE.md) |
| Compte rendu de tests utilisateurs | 🟠 | Aucune séance du protocole sur l'application. Ce qui existe : des retours informels de quatre proches, et une maquette du même parcours testée par une personne ([premiers retours](tests-utilisateurs.md#premiers-retours-hors-protocole)). Protocole prêt pour 1 à 3 testeurs : [tests-utilisateurs.md](tests-utilisateurs.md). Une relecture des parcours par l'équipe du projet existe ([parcours-ecrans.md](parcours-ecrans.md#relecture-des-parcours-par-léquipe-du-projet-09122026)) : elle ne remplace pas ces tests |
| Business case et roadmap : coûts, bénéfices, risques, KPI, OKR, jalons | 🟠 | [business-case.md](business-case.md). Chiffres posés par hypothèse : l'entreprise est fictive. Le calcul est repris avec chaque hypothèse dégradée ([sensibilité](business-case.md#et-si-les-hypothèses-sont-fausses-)) |
| Exigences de sécurité et de conformité : cartographie des données, bases légales, mesures | 🟠 | [registre-rgpd.md](registre-rgpd.md) ; [matrice-des-droits.md](matrice-des-droits.md) ; [droits-des-personnes.md](droits-des-personnes.md) ; [note-information-equipe.md](note-information-equipe.md). MFA et SSO pas en place |

### Bloc 2 — Conception

| Livrable demandé | État | Où |
|---|---|---|
| Schéma de données, dictionnaire, règles d'intégrité | ✅ | [conception/dictionnaire-de-donnees.md](conception/dictionnaire-de-donnees.md) ; [architecture](../_bmad-output/planning-artifacts/architecture/architecture-coursenia-2026-11-03/architecture.md) §3 |
| Diagrammes de workflows : états, événements, règles, exceptions, délais | 🟠 | Délais écrits, mais ni mesurés ni surveillés par l'application. [conception/workflows-metier.md](conception/workflows-metier.md) |
| Guide UX et design system, critères d'accessibilité | ✅ | [DESIGN.md](../_bmad-output/planning-artifacts/ux-designs/ux-coursenia-2026-11-03/DESIGN.md) ; [EXPERIENCE.md](../_bmad-output/planning-artifacts/ux-designs/ux-coursenia-2026-11-03/EXPERIENCE.md) §7 |
| Spécifications d'intégration : contrats, webhooks, correspondances, authentification | ✅ | [conception/specifications-integration.md](conception/specifications-integration.md). Le lien N8N → application y est spécifié (chapitre 10) ; sa version 1 est construite et essayée en local le 07/12/2026 |
| Exigences de qualité de service : performance, observabilité, résilience | 🟠 | [conception/qualite-de-service.md](conception/qualite-de-service.md) |

### Bloc 3 — Construction

| Livrable demandé | État | Où |
|---|---|---|
| Interface opérationnelle | ✅ | Application en ligne ; code dans `app/` et `components/` |
| Schéma de données paramétré, règles et contraintes, jeu d'essai | ✅ | `supabase/migrations/` (34 migrations) ; `supabase/essai/` |
| Automatisations et intégrations configurées, journalisation | 🟠 | [Workflow N8N](../n8n/README.md) : fonctionne en local ; relié à l'application depuis le 07/12/2026 ([essai](../n8n/resultats-tests.md#essai-du-lien-avec-lapplication-07122026)), pas activé en production |
| Plan de tests, rapports d'exécution, corrections | ✅ | [qualite/plan-de-tests.md](qualite/plan-de-tests.md) ; [tests N8N](../n8n/resultats-tests.md) ; [carnet d'usage de l'IA](carnet-ia.md) |
| Tableau de bord de KPI et documentation | 🟠 | [exploitation/tableau-de-bord.md](exploitation/tableau-de-bord.md) ; [sommaire de la documentation](README.md). Pas de tableau de bord unique |

### Bloc 4 — Déploiement et exploitation

| Livrable demandé | État | Où |
|---|---|---|
| Dossier de déploiement, compte rendu de mise en production, retour arrière | 🟠 | Retour arrière joué en production. Compte rendu reconstitué depuis Git ; numéros de version non tenus. [exploitation/deploiement.md](exploitation/deploiement.md) ; [exploitation/compte-rendu-mise-en-production.md](exploitation/compte-rendu-mise-en-production.md) ; [exploitation/retour-arriere.md](exploitation/retour-arriere.md) |
| Sécurité d'accès : SSO, MFA, matrice des droits, gestion des secrets | 🟠 | [matrice-des-droits.md](matrice-des-droits.md) ; [securite.md](securite.md). MFA et SSO pas en place |
| Continuité testée : sauvegardes, RPO et RTO, procès-verbal de restauration, PRA et PCA | 🟠 | [exploitation/continuite.md](exploitation/continuite.md) ; [procès-verbaux de restauration de test](exploitation/restauration.md#essai-réel) du 10/11 et du 07/12, et restauration à la main sur le poste du responsable technique le 07/12. Restauration dans un nouveau projet de l'hébergeur, avec bascule du site, pas encore faite |
| Exploitation et conformité : tableau de bord, support à deux niveaux, registre RGPD | 🟠 | [exploitation/tableau-de-bord.md](exploitation/tableau-de-bord.md) ; [support.md](support.md) ; [registre-rgpd.md](registre-rgpd.md) |

### Bloc 7 — Solution pilotée par l'IA

| Livrable demandé | État | Où |
|---|---|---|
| Application ou fonction IA opérationnelle | 🟠 | [Agent Nova](../n8n/agent/README.md) : fonctionne en local, démonstration en direct. Pas de lien public |
| Rapport d'évaluation : pertinence, hallucinations, latence, coût | 🟠 | [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md) ; [plan de tests de l'agent](../n8n/agent/plan-de-tests.md) |
| Registre des données et de l'index RAG, gouvernance | 🟠 | [registre-donnees-rag.md](../n8n/agent/registre-donnees-rag.md). Recherche par mots-clés, sans base vectorielle ; règles de gouvernance écrites, pas toutes en place |
| Dossier des garde-fous et de la conformité | 🟠 | Validation humaine en place et testée ; annonce « je suis une IA » en place et testée le 07/12 ; pas de modération, pas de masquage. [garde-fous.md](../n8n/agent/garde-fous.md) ; [instructions système](../n8n/agent/instructions-systeme.md) ; [cadrage](../n8n/agent/cadrage.md) |

## Dans l'ordre de la présentation

| Partie | Documents à ouvrir |
|---|---|
| 1. Projet et cadrage métier | PRD ; [business-case.md](business-case.md) |
| 2. Organisation et pilotage | [Epics et stories](../_bmad-output/planning-artifacts/epics.md) ; [roadmap](business-case.md#roadmap) ; [prompts de la formation](prompts-formation.md) |
| 3. Conception fonctionnelle et expérience utilisateur | Maquettes ; DESIGN.md ; EXPERIENCE.md ; [tests-utilisateurs.md](tests-utilisateurs.md) |
| 4. Architecture technique | Architecture ; [dictionnaire de données](conception/dictionnaire-de-donnees.md) ; [workflows métier](conception/workflows-metier.md) ; [intégrations](conception/specifications-integration.md) ; [qualité de service](conception/qualite-de-service.md) |
| 5. Construction par vibe coding | Application en ligne ; [carnet d'usage de l'IA](carnet-ia.md) |
| 6. Automatisation N8N | [n8n/README.md](../n8n/README.md) ; [résultats des tests](../n8n/resultats-tests.md) |
| 7. Agent IA | [n8n/agent/](../n8n/agent/README.md) : cadrage, instructions, base de connaissances, évaluation, garde-fous |
| 8. Tests et qualité | [plan de tests](qualite/plan-de-tests.md) ; [rapport d'évaluation de l'agent](../n8n/agent/rapport-evaluation.md) |
| 9. Sécurité et conformité | [matrice-des-droits.md](matrice-des-droits.md) ; [registre-rgpd.md](registre-rgpd.md) ; [securite.md](securite.md) ; [protection-des-donnees.md](protection-des-donnees.md) |
| 10. Déploiement | [deploiement.md](exploitation/deploiement.md) ; [compte rendu de mise en production](exploitation/compte-rendu-mise-en-production.md) ; [retour-arriere.md](exploitation/retour-arriere.md) |
| 11. Exploitation et continuité | [continuite.md](exploitation/continuite.md) ; [restauration.md](exploitation/restauration.md) ; [maintenance.md](exploitation/maintenance.md) ; [tableau de bord](exploitation/tableau-de-bord.md) ; [support.md](support.md) |
| 12. Bilan et perspectives | [roadmap](business-case.md#roadmap) ; [risques](business-case.md#risques) ; limites écrites dans chaque document |

## Ce qui reste à faire avant la soutenance

Six actions, pas à pas, avec le document à mettre à jour après chacune : [avant-la-soutenance.md](avant-la-soutenance.md).

Le minutage des 30 minutes d'oral : [deroule-soutenance.md](deroule-soutenance.md). Quoi dire sur chaque diapositive : [fiche-orale.md](fiche-orale.md). Le projet résumé en neuf chantiers, pour réviser : [fiches-de-revision.md](fiches-de-revision.md).
