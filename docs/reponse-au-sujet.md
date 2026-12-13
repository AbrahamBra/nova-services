# Le sujet, exigence par exigence

Ce document met le [sujet de la formation](cahier-des-charges.md) en face de ce qui a été construit. Pour chaque exigence : ce qui y répond, où le voir, et la preuve.

**Résultat au 10/12/2026 : 24 exigences, 23 tenues, 1 tenue en partie.**

Ce tableau ne couvre que le sujet. Les livrables de la certification, plus larges (tests utilisateurs, business case, automatisation, agent IA), sont suivis bloc par bloc dans [dossier-jury.md](dossier-jury.md).

Légende : ✅ tenue et prouvée · 🟠 tenue en partie, la limite est écrite.

## 1. L'application à développer (14 exigences)

| N° | Ce que le sujet demande | Ce qui y répond | Où le voir | Preuve | État |
|---|---|---|---|---|---|
| 1 | Permettre à un client ou prospect de déposer une demande | Un formulaire public, sans compte | Page d'accueil du site | Stories 1.2 et 1.3 ; tests `tests/story-1-2`, `tests/story-1-3` | ✅ |
| 2 | Renseigner son nom, ses coordonnées, l'objet, la catégorie et la description | Sept champs : nom, email, téléphone et société (facultatifs), catégorie, objet, description | Le même formulaire | [Parcours 1](parcours-ecrans.md#parcours-1--le-client-dépose-une-demande-téléphone) | ✅ |
| 3 | Enregistrer les demandes dans une base de données | Une table `demandes` dans une base PostgreSQL, chez Supabase | Liste de l'espace équipe | [Dictionnaire de données](conception/dictionnaire-de-donnees.md) | ✅ |
| 4 | Afficher une confirmation après l'envoi | Un écran de confirmation avec une référence `NOVA-2026-…` | Après l'envoi du formulaire | Story 1.3 ; tests `tests/story-1-3` | ✅ |
| 5 | Permettre aux collaborateurs de se connecter à un espace sécurisé | Connexion par email et mot de passe ; comptes sur invitation ; blocage après 5 échecs | Page « Connexion » | Stories 1.4 et 1.9 ; [matrice des droits](matrice-des-droits.md) | ✅ |
| 6 | Afficher la liste des demandes reçues | Liste paginée, avec statut, priorité et responsable | Menu « Demandes » | Story 1.5 ; tests `tests/story-1-5` | ✅ |
| 7 | Consulter le détail d'une demande | Une page par demande : description, demandeur, notes, historique | Clic sur une référence | Story 1.6 ; tests `tests/story-1-6` | ✅ |
| 8 | Rechercher ou filtrer les demandes | Recherche par référence, nom, société ou email ; filtres par statut, priorité, catégorie, canal et responsable | Haut de la liste | Story 2.5 ; tests `tests/story-2-5` | ✅ |
| 9 | Modifier le statut d'une demande | Prendre en charge, marquer traitée, rouvrir, classer sans suite | Page de détail | Stories 2.1 et 2.3 | ✅ |
| 10 | Gérer au minimum les statuts Nouvelle, En cours et Traitée | Exactement ces trois statuts, avec les passages permis entre eux | Page de détail | [Workflows métier](conception/workflows-metier.md) | ✅ |
| 11 | Conserver un historique simple du traitement | Une ligne par action, avec la date et le nom ; personne ne peut la modifier | Bas de la page de détail | Story 1.6 ; [dictionnaire de données](conception/dictionnaire-de-donnees.md) | ✅ |
| 12 | Permettre la gestion des comptes utilisateurs | Inviter, modifier, désactiver, réactiver ; mot de passe oublié | Menu « Comptes » | Stories 4.1 à 4.4 | ✅ |
| 13 | Différencier les droits d'un collaborateur et d'un administrateur | Deux rôles ; chaque droit est vérifié par la base de données elle-même | Le groupe « Administration » du menu n'apparaît que pour l'administrateur | [Matrice des droits](matrice-des-droits.md) ; tests `tests/securite` | ✅ |
| 14 | Permettre à un administrateur de gérer les principaux paramètres | Catégories, nom affiché, email de contact, durée de conservation | Menus « Catégories » et « Paramètres » | Stories 5.2 et 5.3 | ✅ |

Ajouts permis par le sujet (« vous pouvez ajouter d'autres fonctionnalités ») : notes internes, priorité, saisie d'une demande reçue par téléphone, tableau de bord, journal, effacement des données d'une personne, protection contre les envois en masse.

## 2. Préparer la mise en production (5 exigences)

| N° | Ce que le sujet demande | Ce qui y répond | Preuve | État |
|---|---|---|---|---|
| 15 | Un environnement de production qui rend l'application accessible en ligne | Le site <https://nova-services-abraham.netlify.app>, en ligne depuis le 06/11/2026 | [Déploiement](exploitation/deploiement.md) ; [compte rendu de mise en production](exploitation/compte-rendu-mise-en-production.md) | ✅ |
| 16 | Séparer les paramètres du développement et de la production | Deux bases distinctes ; des réglages par environnement chez l'hébergeur ; la construction du site s'arrête si les réglages sont mélangés | [Déploiement](exploitation/deploiement.md) | ✅ |
| 17 | Ne pas enregistrer dans le code les identifiants, mots de passe et clés | Aucun secret dans le dépôt ; une recherche automatique de secrets à chaque fusion | [Sécurité](securite.md) | ✅ |
| 18 | Versionner le projet pour garder l'historique et identifier les versions déployées | Tout l'historique est dans Git : 23 fusions datées sur la branche de production. **Mais seulement deux numéros de version** (`v1.0.0`, `v1.0.1`) : le numéro affiché ne dit plus quelle version tourne | [Compte rendu de mise en production](exploitation/compte-rendu-mise-en-production.md) | 🟠 |
| 19 | Une procédure pour revenir à une version précédente | Procédure écrite, et jouée pour de vrai en production le 06/11/2026 | [Retour arrière](exploitation/retour-arriere.md) | ✅ |

## 3. Assurer le fonctionnement de l'application (5 exigences)

| N° | Ce que le sujet demande | Ce qui y répond | Preuve | État |
|---|---|---|---|---|
| 20 | Un dispositif simple pour consulter les erreurs et les événements importants | Les erreurs imprévues arrivent dans un outil de suivi (Sentry) ; les actions d'administration et les connexions bloquées sont dans le journal de l'application | [Tableau de bord d'exploitation](exploitation/tableau-de-bord.md) ; stories 3.3 et 5.1 | ✅ |
| 21 | Sauvegarder les données, avec une procédure de restauration | Une sauvegarde chiffrée par jour ; procédure écrite ; deux restaurations de test réussies et une restauration à la main | [Continuité](exploitation/continuite.md) ; [restauration](exploitation/restauration.md) | ✅ |
| 22 | Prévoir les actions en cas d'indisponibilité | Une fiche pas à pas, déroulée une fois le 10/11/2026 par l'assistant IA. Aucune autre personne ne l'a encore suivie seule | [Indisponibilité](exploitation/indisponibilite.md) | ✅ |
| 23 | Organiser le support en deux niveaux | Un premier niveau (administrateur) et un second (responsable technique), avec ce que chacun traite | [Support](support.md) | ✅ |
| 24 | Présenter les mesures d'accès, de sécurité et de protection des données | Quatre documents | [Matrice des droits](matrice-des-droits.md) ; [sécurité](securite.md) ; [protection des données](protection-des-donnees.md) ; [registre RGPD](registre-rgpd.md) | ✅ |

## La règle de méthode du sujet

Le sujet ajoute une règle qui vaut pour tout le projet : « Les éléments générés avec l'IA devront être compris, vérifiés et testés avant leur intégration. Vous restez responsable du fonctionnement de la solution finale. »

| Mot du sujet | Ce qui y répond | Preuve |
|---|---|---|
| Vérifiés | Chaque fonction est relue par une autre IA, puis fusionnée seulement si les tests sont verts | [Carnet d'usage de l'IA](carnet-ia.md) ; [exemples](exemples-usage-ia.md) |
| Testés | 1 554 tests du code et de la base, 246 tests dans un navigateur | [Plan de tests](qualite/plan-de-tests.md) |
| Compris | C'est ce que le candidat explique à l'oral : le chemin d'une demande, où chaque droit est vérifié, pourquoi chaque décision a été prise | [Fiche orale](fiche-orale.md) ; [questions du jury](questions-jury.md) |

## Deux réserves à connaître

- **« Dans des conditions réelles. »** Le sujet dit que l'entreprise souhaite utiliser l'application dans des conditions réelles. Elle est en ligne, mais c'est un démonstrateur : l'entreprise est fictive et aucun client réel n'y est dirigé.
- **Tenue ne veut pas dire parfaite.** Les limites de chaque point (pas de double authentification, écarts RGPD, restauration jamais jouée dans un nouveau projet) sont écrites dans les documents cités.
