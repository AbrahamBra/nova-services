# Documentation de Nova Services

Fiches courtes pour faire fonctionner l'application, aider l'équipe et répondre aux questions de sécurité, même sans le responsable technique. Ce qui n'est pas encore fait est écrit comme une limite, avec la suite prévue dans la [roadmap](business-case.md#roadmap). L'installation sur un poste de développement est décrite dans le [README du projet](../README.md).

| Document | À quoi il sert |
|---|---|
| [dossier-jury.md](dossier-jury.md) | **Table des matières du dossier de soutenance** : chaque livrable demandé, son état, où le trouver. |
| [exploitation/deploiement.md](exploitation/deploiement.md) | Mettre une nouvelle version en ligne : règles, réglages Netlify, variables, crédits. |
| [exploitation/maintenance.md](exploitation/maintenance.md) | Sauvegarde nocturne, réveil des bases, mises à jour, migrations, limites des offres gratuites. |
| [exploitation/indisponibilite.md](exploitation/indisponibilite.md) | Que faire, étape par étape, quand l'application ne répond plus. |
| [exploitation/restauration.md](exploitation/restauration.md) | Remettre la base dans l'état d'une sauvegarde (story 3.4). |
| [exploitation/retour-arriere.md](exploitation/retour-arriere.md) | Remettre en ligne la version précédente (story 3.5). |
| [support.md](support.md) | Qui aide qui, dans quel délai : support en deux niveaux, avec trois cas d'exemple. |
| [securite.md](securite.md) | Accès, secrets, mots de passe, et que faire si un secret a fuité. |
| [protection-des-donnees.md](protection-des-donnees.md) | Données personnelles gardées, pourquoi, combien de temps, où. |
| [matrice-des-droits.md](matrice-des-droits.md) | Qui peut faire quoi, où le droit est vérifié, ce qui manque (double authentification). |
| [registre-rgpd.md](registre-rgpd.md) | Registre des traitements : finalités, bases légales, sous-traitants, durées, écarts connus, registre des violations. |
| [exploitation/continuite.md](exploitation/continuite.md) | Politique de sauvegarde, objectifs de reprise (RPO, RTO), plan de reprise et de continuité, essais réalisés. |
| [business-case.md](business-case.md) | Coûts, bénéfices, risques, objectifs (OKR) et roadmap. |
| [veille-strategique.md](veille-strategique.md) | Les quatre outils du projet comparés au marché, avec sources, notes et limites. |
| [reponse-au-sujet.md](reponse-au-sujet.md) | Les 24 exigences du sujet de la formation, chacune avec ce qui y répond et sa preuve. |
| [synthese-jury.md](synthese-jury.md) | Une page par bloc : ce qui est prouvé, la preuve, ce qui manque, la suite. |
| [exemples-usage-ia.md](exemples-usage-ia.md) | Dix erreurs de l'IA, et comment chacune a été vue et corrigée. |
| [avant-la-soutenance.md](avant-la-soutenance.md) | Les six actions qui restent à faire, pas à pas. |
| [tests-utilisateurs-feuille.md](tests-utilisateurs-feuille.md) | La feuille de l'observateur pour les tests utilisateurs. |
| [fiches-de-revision.md](fiches-de-revision.md) | Le projet en neuf chantiers : l'idée, les phrases à savoir redire, les chiffres, la limite et le piège de chacun. |
| [fiche-orale.md](fiche-orale.md) | Quoi dire sur chacune des 27 diapositives montrées, et sur les 3 gardées en réserve. |
| [deroule-soutenance.md](deroule-soutenance.md) | Le minutage des 30 minutes d'oral : 28 min prévues, écrans de l'application à 1 min 30, démonstration à 11 min 15. |
| [questions-jury.md](questions-jury.md) | Vingt-deux questions difficiles, avec une réponse courte et sa preuve. |
| [tests-utilisateurs.md](tests-utilisateurs.md) | Protocole des tests utilisateurs, compte rendu à remplir et premiers retours hors protocole. |
| [parcours-ecrans.md](parcours-ecrans.md) | Les trois parcours clés, écran par écran, avec captures ; relecture des scénarios avant les séances. |
| [droits-des-personnes.md](droits-des-personnes.md) | Fiche de l'administrateur : répondre à une demande d'accès, de rectification, d'opposition, de limitation ou d'effacement. |
| [note-information-equipe.md](note-information-equipe.md) | Note à remettre aux membres de l'équipe sur leurs données et la traçabilité de leurs actions. |
| [conception/dictionnaire-de-donnees.md](conception/dictionnaire-de-donnees.md) | Tables, colonnes, règles d'intégrité, codes d'erreur, schéma des données. |
| [conception/workflows-metier.md](conception/workflows-metier.md) | Vie d'une demande et d'un compte : états, passages permis, exceptions, délais. |
| [conception/specifications-integration.md](conception/specifications-integration.md) | Échanges avec les services extérieurs : contrats, webhooks, correspondances de champs, authentification. |
| [conception/qualite-de-service.md](conception/qualite-de-service.md) | Exigences de performance, d'observabilité et de résilience : ce qui est mesuré, ce qui ne l'est pas. |
| [qualite/plan-de-tests.md](qualite/plan-de-tests.md) | Stratégie de test, inventaire chiffré, rapports d'exécution, corrections, ce qui n'est pas testé. |
| [exploitation/compte-rendu-mise-en-production.md](exploitation/compte-rendu-mise-en-production.md) | Compte rendu des mises en production. |
| [exploitation/tableau-de-bord.md](exploitation/tableau-de-bord.md) | Indicateurs d'exploitation et où les lire. |
| [carnet-ia.md](carnet-ia.md) | Carnet d'usage de l'IA : ce que l'IA a produit, ce que le porteur du projet a vérifié et corrigé. |
| [cahier-des-charges.md](cahier-des-charges.md) | Sujet de départ de la formation. |
| [prompts-formation.md](prompts-formation.md) | Consignes utilisées pendant la formation. |

## Limites connues

- Un seul responsable technique, sans suppléant.
- La phrase qui déchiffre les sauvegardes est détenue par lui seul.
- Lui seul a accès aux tableaux de bord Netlify, Supabase, GitHub, Resend et Sentry.

Suite prévue : désigner un suppléant et lui confier une copie scellée de la phrase de sauvegarde (étape 2 de la [roadmap](business-case.md#roadmap)).
