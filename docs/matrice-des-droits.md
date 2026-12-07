# Matrice des droits et contrôle d'accès

Qui peut faire quoi dans l'application, où ce droit est vérifié, comment les secrets sont gérés, et ce qui manque encore. Ce document complète [securite.md](securite.md).

## Les profils

| Profil | Qui | Comment il obtient l'accès |
|---|---|---|
| **Visiteur** | Client ou prospect, sans compte | Aucun compte : il ouvre le formulaire public |
| **Collaborateur** | Membre de l'équipe Nova | Invité par un administrateur ; il choisit lui-même son mot de passe |
| **Administrateur** | Membre de l'équipe avec le rôle Administrateur | Idem, avec le rôle Administrateur. Le tout premier administrateur est créé par le responsable technique avec `npm run admin:creer` |
| **Compte invité ou désactivé** | Invitation pas encore acceptée, ou personne partie | Aucun accès aux données. Un compte invité peut seulement lire sa propre invitation et activer son compte |
| **Serveur** (clé de service) | L'application elle-même, côté serveur | Clé secrète, jamais envoyée au navigateur |
| **Responsable technique** | Le porteur du projet | Comptes Netlify, Supabase, GitHub, Resend et Sentry. Ce n'est pas un rôle dans l'application |

## Matrice : actions de l'application

✅ autorisé, ❌ refusé.

| Action | Visiteur | Collaborateur | Administrateur | Fonction SQL |
|---|---|---|---|---|
| Déposer une demande (formulaire public) | ✅ | ✅ | ✅ | `deposer_demande` (serveur) |
| Voir sa confirmation avec le jeton reçu | ✅ | ✅ | ✅ | `lire_confirmation` (serveur) |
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
| Inviter, modifier, désactiver, réactiver un compte | ❌ | ❌ | ✅ sauf le sien | `creer_membre` (serveur), `modifier_membre`, `desactiver_membre`, `reactiver_membre`, `annuler_invitation` |
| Gérer les catégories | ❌ | ❌ | ✅ | `ajouter_categorie`, `renommer_categorie`, `activer_categorie`, `desactiver_categorie` |
| Modifier les paramètres | ❌ | ❌ | ✅ | `modifier_parametres` |
| Consulter le journal | ❌ | ❌ | ✅ | `lire_journal` |
| Retrouver et effacer les données d'une personne | ❌ | ❌ | ✅ | `chercher_demandes_demandeur`, `effacer_demandeur` |
| Supprimer les demandes expirées | ❌ | ❌ | ✅ | `compter_expirees`, `purger_expirees` |

**Choix assumé : pas de cloisonnement par service.** Tout collaborateur actif lit toutes les demandes. Dans une équipe de petite taille où chacun peut reprendre la demande d'un collègue, c'est le besoin. Avec plusieurs services distincts, il faudrait restreindre la lecture par catégorie.

**Deux garde-fous sur les comptes** : un administrateur ne peut ni modifier ni désactiver son propre compte, et la base refuse de désactiver le dernier administrateur actif.

**Historique, notes et journal.** Aucun rôle de l'application ne peut modifier une ligne, ni en supprimer une isolément. L'historique et les notes disparaissent seulement avec leur demande, quand un administrateur efface les données d'une personne ou supprime les demandes expirées.

## Où le droit est vérifié

Cacher un bouton ne compte pas comme une vérification. Le droit est vérifié à trois endroits.

1. **Dans la base de données.** Chaque table est fermée par défaut (RLS). Les fonctions appelées par un membre connecté vérifient elles-mêmes son rôle et son état dans la table `membres`. Les fonctions réservées au serveur (dépôt public, connexion, création de compte) ne sont pas appelables par un membre : seule la clé de service en a le droit.
2. **Sur le serveur.** Toute page de `/equipe` exige une connexion et un compte actif. La zone `/equipe/admin` exige le rôle Administrateur.
3. **Par des tests automatiques.** À chaque demande de fusion et à chaque envoi sur `main`, des tests essaient les accès interdits : visiteur, collaborateur sur une action d'administration, compte désactivé. Ils sont dans `tests/securite/` et dans les dossiers `tests/story-*`.

Le rôle n'est jamais gardé dans le navigateur : il est relu dans la base à chaque action.

### Ce que peut la clé de service

La clé de service contourne les règles RLS : c'est le rôle du serveur. Elle sert au dépôt public, à la connexion, aux invitations et aux emails. Elle n'est lue que par le serveur, jamais envoyée au navigateur, et rangée dans les variables de Netlify.

## Accès techniques (hors application)

| Service | Qui l'administre | Ce que cela permet |
|---|---|---|
| GitHub (dépôt public) | Responsable technique | Code, tâches automatiques, secrets des tâches (non relisibles), dont l'adresse de la base de production |
| Netlify | Responsable technique | Mise en ligne, retour arrière, variables d'environnement, dont la clé de service |
| Supabase (développement et production) | Responsable technique | Base de données complète |
| Sentry | Responsable technique | Erreurs de l'application |
| Resend | Responsable technique | Envoi d'emails |
| N8N (sur le PC du responsable technique) | Responsable technique | Workflows ; clés Claude, Google, Resend et Telegram chiffrées par N8N |
| Groupe Telegram de l'équipe | Membres du groupe | Approuver ou refuser une transmission de l'agent ; lire les alertes |
| Feuille Google de suivi | Compte Google du responsable technique | Demandes classées par N8N et journal des conversations de l'agent |

**Limites connues.**

- **Pas de séparation des tâches.** Le responsable technique est propriétaire de la base : il peut techniquement tout lire et tout modifier, journal compris. Le journal protège contre une erreur ou un abus d'un membre de l'équipe, pas contre le propriétaire de la base.
- **Une seule personne** détient tous ces accès. Voir [continuite.md](exploitation/continuite.md).
- L'autorisation Google donnée à N8N couvre toutes les feuilles du compte, pas seulement celle de Nova.
- Le dépôt étant public, les sauvegardes chiffrées sont téléchargeables par tout compte GitHub. Seule la phrase secrète les protège. Voir [continuite.md](exploitation/continuite.md).

## Gestion des secrets

Aucun secret n'est écrit dans le code ni dans le dépôt. Une recherche automatique (gitleaks) parcourt tout l'historique Git à chaque fusion. Le détail et la procédure en cas de fuite sont dans [securite.md](securite.md#secrets).

| Secret | Où il est rangé | Qui y accède |
|---|---|---|
| Clés Supabase de développement | `.env.local` du poste de développement ; secrets GitHub pour les tests | Responsable technique |
| Clés Supabase de production | Variables Netlify ; `.env.scripts-production.local` du poste du responsable technique | Responsable technique |
| Adresse de la base de production | Secret GitHub `PROD_SUPABASE_DB_URL` (pour la sauvegarde) | Non relisible une fois enregistré |
| Phrase de chiffrement des sauvegardes | Secret GitHub ; fichier sur le poste du responsable technique, et sa copie de secours | Responsable technique |
| Secret des empreintes (`HMAC_SECRET`) | Variables Netlify, valeur différente en production | Responsable technique |
| Clés Claude, Google, Resend, Telegram de N8N | Dans N8N, chiffrées | Responsable technique |

**Limites connues** : les clés de production et la phrase de sauvegarde sont dans des fichiers sur un seul PC. Aucune rotation régulière n'est planifiée : un secret n'est changé qu'en cas de fuite.

## Authentification : ce qui est en place et ce qui manque

| Mesure | État | Où c'est réglé |
|---|---|---|
| Email et mot de passe (8 caractères au moins) | ✅ En place | Contrôle dans l'application, et réglage du projet Supabase |
| Pas d'inscription libre : comptes sur invitation seulement | ✅ En place | Réglage du projet Supabase |
| Blocage de 15 minutes après 5 échecs de suite | ✅ En place | Base de données |
| Déconnexion automatique après 8 heures | ✅ En place | Serveur |
| Liens d'invitation et de mot de passe oublié valables 24 heures | ✅ En place | Réglage du projet Supabase |
| **Double authentification (MFA) dans l'application** | ❌ **Pas en place** | — |
| **Connexion unique (SSO)** | ❌ **Pas en place** | — |

Les trois réglages du projet Supabase se font à la main dans son tableau de bord (voir [deploiement.md](exploitation/deploiement.md)). Le dépôt ne peut pas les prouver pour la production.

### MFA et SSO : une limite de la version actuelle

**Décision.** La double authentification n'a pas été livrée dans le MVP. C'est une limite, pas un choix de fond.

**Le risque.** Un mot de passe volé suffit pour entrer et lire toutes les demandes. Le blocage après 5 échecs freine les essais répétés, pas un mot de passe déjà connu de l'attaquant.

**Ce qui le réduit aujourd'hui.** Comptes sur invitation seulement, session de 8 heures, journal des actions d'administration, et aucun client réel dirigé vers l'application tant que la MFA n'est pas active.

**Suite.** Activer la double authentification par application (TOTP), fournie par Supabase, d'abord pour les administrateurs. C'est une condition d'entrée du pilote réel dans la [roadmap](business-case.md#roadmap).

**SSO.** Nova Services n'a pas d'annuaire d'entreprise auquel brancher une connexion unique. Elle n'est pas prévue.

### MFA des comptes techniques

Ces comptes donnent accès à la base complète : leur double authentification compte davantage que celle de l'application.

| Compte | MFA activée | Méthode | Vérifié le |
|---|---|---|---|
| GitHub | Non vérifié | | |
| Netlify | Non vérifié | | |
| Supabase | Non vérifié | | |
| Sentry | Non vérifié | | |
| Resend | Non vérifié | | |
| Google (feuille de suivi) | Non vérifié | | |
| Anthropic (clé Claude) | Non vérifié | | |

## Journalisation

| Ce qui est tracé | Où | Qui le lit | Durée |
|---|---|---|---|
| Chaque action sur une demande : prise en charge, statut, priorité, catégorie, attribution | Historique de la demande | Membres actifs | Autant que la demande |
| Comptes créés, modifiés, désactivés, réactivés ; catégories et paramètres modifiés ; effacements et suppressions | Journal | Administrateurs | 1 an prévu, pas encore appliqué (voir [registre RGPD](registre-rgpd.md#écarts-connus-à-corriger)) |
| Connexions bloquées après 5 échecs ; emails non envoyés | Journal | Administrateurs | Idem |
| Erreurs imprévues de l'application | Sentry | Responsable technique | Selon l'offre Sentry |
| Chaque exécution des workflows N8N | Exécutions N8N | Responsable technique | 14 jours |

**Ce qui n'est pas tracé** : la simple lecture d'une demande, et les connexions réussies.

**Relecture** : aucune relecture régulière du journal n'est organisée aujourd'hui. Elle est à faire avec la revue des droits.

## Revue des droits

| Quand | Quoi |
|---|---|
| Au départ d'un membre | L'administrateur désactive le compte, sous 1 jour ouvré au plus tard (délai de [support.md](support.md)). Ses demandes en cours reviennent en « Nouvelle » |
| Tous les 3 mois | L'administrateur relit la liste des comptes et le journal : chaque compte actif correspond à une personne présente, avec le bon rôle |

Aucune revue n'a encore eu lieu : l'application n'a pas d'équipe réelle. La première est à faire à l'ouverture du pilote.
