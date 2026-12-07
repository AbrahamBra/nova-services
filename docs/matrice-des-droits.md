# Matrice des droits et contrôle d'accès

Qui peut faire quoi dans l'application, où ce droit est vérifié, et ce qui manque encore. Ce document complète [securite.md](securite.md).

## Les profils

| Profil | Qui | Comment il obtient l'accès |
|---|---|---|
| **Visiteur** | Client ou prospect, sans compte | Aucun compte : il ouvre le formulaire public |
| **Collaborateur** | Membre de l'équipe Nova | Invité par un administrateur ; il choisit lui-même son mot de passe |
| **Administrateur** | Membre de l'équipe avec le rôle Administrateur | Idem, avec le rôle Administrateur |
| **Compte invité ou désactivé** | Invitation pas encore acceptée, ou personne partie | Aucun accès |
| **Serveur** (clé de service) | L'application elle-même, côté serveur | Clé secrète, jamais envoyée au navigateur |
| **Responsable technique** | Abraham | Comptes Netlify, Supabase, GitHub, Resend et Sentry. Ce n'est pas un rôle dans l'application |

## Matrice : actions de l'application

✅ autorisé, ❌ refusé.

| Action | Visiteur | Collaborateur | Administrateur | Fonction SQL qui vérifie |
|---|---|---|---|---|
| Déposer une demande (formulaire public) | ✅ | ✅ | ✅ | `deposer_demande` (appelée par le serveur) |
| Voir sa confirmation avec le jeton reçu | ✅ | ✅ | ✅ | `lire_confirmation` (appelée par le serveur) |
| Lire les demandes, les notes, l'historique | ❌ | ✅ | ✅ | Règles RLS « membres actifs » |
| Rechercher et filtrer les demandes | ❌ | ✅ | ✅ | `rechercher_demandes` |
| Saisir une demande reçue par téléphone ou email | ❌ | ✅ | ✅ | `saisir_demande` |
| Prendre en charge une demande | ❌ | ✅ | ✅ | `prendre_en_charge` |
| Ajouter une note interne | ❌ | ✅ | ✅ | `ajouter_note` |
| Changer le statut, classer sans suite | ❌ | ✅ | ✅ | `changer_statut`, `classer_sans_suite` |
| Changer la priorité ou la catégorie | ❌ | ✅ | ✅ | `changer_priorite`, `changer_categorie` |
| Libérer une demande | ❌ | ✅ la sienne seulement | ✅ toutes | `liberer` |
| Attribuer une demande à quelqu'un | ❌ | ❌ | ✅ | `attribuer` |
| Voir la liste des comptes | ❌ | ❌ (il ne voit que le nom et l'état des membres) | ✅ | `lister_comptes` |
| Inviter, modifier, désactiver, réactiver un compte | ❌ | ❌ | ✅ | `creer_membre` (serveur, après contrôle du rôle), `modifier_membre`, `desactiver_membre`, `reactiver_membre`, `annuler_invitation` |
| Gérer les catégories | ❌ | ❌ | ✅ | `ajouter_categorie`, `renommer_categorie`, `activer_categorie`, `desactiver_categorie` |
| Modifier les paramètres | ❌ | ❌ | ✅ | `modifier_parametres` |
| Consulter le journal | ❌ | ❌ | ✅ | `lire_journal` |
| Retrouver et effacer les données d'une personne | ❌ | ❌ | ✅ | `chercher_demandes_demandeur`, `effacer_demandeur` |
| Supprimer les demandes expirées | ❌ | ❌ | ✅ | `compter_expirees`, `purger_expirees` |

Un compte invité ou désactivé est refusé partout, comme un visiteur.

**Personne ne peut**, quel que soit son rôle : modifier ou supprimer une ligne de l'historique, d'une note ou du journal. Ces tables n'acceptent que des ajouts.

## Où le droit est vérifié

Le droit est vérifié à trois endroits. Cacher un bouton ne compte pas comme une vérification.

1. **Dans la base de données.** Chaque table est fermée par défaut (RLS). Chaque changement passe par une fonction SQL qui vérifie elle-même le rôle de l'appelant dans la table `membres`.
2. **Sur le serveur.** Toute page de `/equipe` exige une connexion et un compte actif. La zone `/equipe/admin` exige le rôle Administrateur.
3. **Par des tests automatiques.** À chaque demande de fusion, des tests essaient les accès interdits (visiteur, collaborateur sur une action d'administration, compte désactivé). Ils doivent tous échouer. Ils sont dans `tests/securite/` et dans les dossiers `tests/story-*`.

Le rôle n'est jamais gardé dans le navigateur : il est relu dans la base à chaque action.

## Accès techniques (hors application)

| Service | Qui y a accès | Ce que cela permet |
|---|---|---|
| GitHub (dépôt public) | Abraham | Code, tâches automatiques, secrets des tâches (non relisibles) |
| Netlify | Abraham | Mise en ligne, retour arrière, variables d'environnement |
| Supabase (développement et production) | Abraham | Base de données complète |
| Sentry | Abraham | Erreurs de l'application, sans donnée personnelle |
| Resend | Abraham | Envoi d'emails |
| N8N (sur le PC d'Abraham) | Abraham | Workflows, clés Claude, Google et Telegram chiffrées par N8N |

**Limite connue** : une seule personne détient tous ces accès. Voir [continuite.md](exploitation/continuite.md).

## Authentification : ce qui est en place et ce qui manque

| Mesure | État |
|---|---|
| Email et mot de passe (8 caractères au moins) | ✅ En place |
| Pas d'inscription libre : comptes sur invitation seulement | ✅ En place |
| Blocage de 15 minutes après 5 échecs de suite | ✅ En place |
| Déconnexion automatique après 8 heures | ✅ En place |
| Liens d'invitation et de mot de passe oublié valables 24 heures | ✅ En place |
| **Double authentification (MFA)** | ❌ **Pas en place** |
| **Connexion unique (SSO)** | ❌ **Pas en place** |

**Pourquoi pas de MFA ni de SSO.** Le cahier des charges ne les demandait pas, et le MVP s'est limité à ce qui était demandé. Nova Services compte environ 10 collaborateurs et n'a pas d'annuaire d'entreprise auquel brancher un SSO.

**Ce que cela laisse comme risque.** Un mot de passe volé suffit pour entrer. Les mesures ci-dessus limitent les essais répétés, mais pas un mot de passe déjà connu de l'attaquant.

**Suite prévue.** Activer la double authentification par application (TOTP), que Supabase fournit, d'abord pour les administrateurs. Elle figure dans la [roadmap](business-case.md#roadmap). Sur les comptes techniques (GitHub, Netlify, Supabase), la double authentification se règle dans chaque service : à vérifier et à noter ici par Abraham.

## Revue des droits

| Quand | Quoi |
|---|---|
| À chaque départ d'un membre | L'administrateur désactive le compte le jour même. Ses demandes en cours reviennent en « Nouvelle » |
| Tous les 3 mois | L'administrateur relit la liste des comptes : chaque compte actif correspond à une personne présente, avec le bon rôle |
| Toujours | Il reste au moins un administrateur actif : la base refuse de désactiver le dernier |
