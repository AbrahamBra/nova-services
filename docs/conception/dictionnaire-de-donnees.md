# Schéma de données, dictionnaire et règles d'intégrité

Quelles données l'application garde, dans quelles tables, avec quelles règles. Ce document décrit l'état de la base après les 34 migrations du dossier [`supabase/migrations/`](../../supabase/migrations/). Les cycles de vie (statuts d'une demande, états d'un compte) sont dans [workflows-metier.md](workflows-metier.md). Les droits d'accès sont dans [matrice-des-droits.md](../matrice-des-droits.md).

**Statut.** L'application en ligne est un démonstrateur de formation, sans client réel.

Quelques mots à connaître :

- **Clé primaire** : la colonne qui identifie une ligne de façon unique.
- **Clé étrangère** : une colonne qui pointe vers une ligne d'une autre table. La base refuse une valeur qui ne pointe vers rien.
- **Contrainte CHECK** : une règle écrite dans la table. La base refuse toute ligne qui ne la respecte pas, quel que soit le programme qui écrit.
- **Déclencheur** : un petit programme de la base qui se lance tout seul avant une écriture, pour remplir une date ou refuser l'opération.
- **RLS** : règles de lecture ligne par ligne. Ici, toutes les tables sont fermées par défaut.
- **Empreinte** : résultat d'un calcul à sens unique (HMAC-SHA-256) sur une adresse IP ou un email. Elle permet de compter sans garder l'adresse elle-même.

## Schéma conceptuel

Le schéma ne montre que les liens portés par une clé étrangère. Les tables techniques (en bas) n'ont aucun lien avec les autres.

```mermaid
erDiagram
  AUTH_USERS ||--o| MEMBRES : "a pour fiche"
  CATEGORIES ||--o{ DEMANDES : "classe"
  MEMBRES |o--o{ DEMANDES : "est responsable de"
  MEMBRES |o--o{ DEMANDES : "a saisi"
  DEMANDES ||--o{ HISTORIQUE : "a pour historique"
  DEMANDES ||--o{ NOTES : "a pour notes"
  MEMBRES ||--o{ NOTES : "a écrit"
  MEMBRES |o--o{ HISTORIQUE : "a fait"
  MEMBRES |o--o{ JOURNAL : "a fait"

  AUTH_USERS {
    uuid id PK "compte de connexion, table de Supabase"
  }
  MEMBRES {
    uuid id PK "même identifiant que le compte"
    text nom
    text email UK
    text role
    text etat
  }
  CATEGORIES {
    uuid id PK
    text nom UK
    boolean actif
    integer ordre
  }
  DEMANDES {
    uuid id PK
    text reference UK
    text jeton_confirmation UK
    uuid cle_envoi UK
    text canal
    text statut
    text priorite
    uuid categorie_id FK
    uuid responsable_id FK
    uuid saisie_par_id FK
  }
  HISTORIQUE {
    bigint id PK
    uuid demande_id FK
    uuid auteur_id FK
    text type
  }
  NOTES {
    bigint id PK
    uuid demande_id FK
    uuid auteur_id FK
    text texte
  }
  JOURNAL {
    bigint id PK
    text type
    jsonb details
    uuid auteur_id FK
  }
  PARAMETRES {
    boolean id PK "une seule ligne"
    text nom_affiche
    text email_contact
    integer duree_conservation_mois
  }
  COMPTEURS_REFERENCE {
    integer annee PK
    integer dernier_numero
  }
  EFFACEMENTS {
    text reference PK
    timestamptz efface_le
  }
  ENVOIS_FORMULAIRE {
    bigint id PK
    text empreinte_ip
    uuid cle_envoi UK
  }
  TENTATIVES_CONNEXION {
    bigint id PK
    text empreinte_email
    text empreinte_ip
    boolean reussie
  }
  DEMANDES_REINITIALISATION {
    bigint id PK
    text empreinte_email
    text empreinte_ip
  }
```

Lecture du schéma :

- Une demande a toujours une catégorie. Elle a zéro ou un responsable, et zéro ou un membre qui l'a saisie.
- Une ligne d'historique ou de journal a un auteur membre, ou aucun (le demandeur pour l'historique, le système pour le journal).
- `effacements` garde des références de demandes déjà supprimées : elle n'a donc pas de clé étrangère vers `demandes`.
- `AUTH_USERS` est la table des comptes de Supabase (`auth.users`). L'application n'y écrit pas directement : elle passe par le service de connexion de Supabase.

## Vue d'ensemble des tables

| Table | Contenu | Qui la lit | Qui l'écrit |
|---|---|---|---|
| `membres` | Comptes de l'équipe : nom, email, rôle, état | Membres actifs : `id`, `nom`, `etat` seulement. Administrateurs : tout, par `lister_comptes` | Fonctions SQL seulement |
| `categories` | Catégories proposées dans les formulaires | Membres actifs : `id`, `nom`, `actif`, `ordre` | Fonctions SQL seulement |
| `demandes` | Demandes des clients | Membres actifs, sauf trois colonnes (voir plus bas) | Fonctions SQL seulement |
| `historique` | Ce qui s'est passé sur chaque demande | Membres actifs | Fonction interne `prive.ecrire_historique` |
| `notes` | Notes internes de l'équipe | Membres actifs | `ajouter_note`, `classer_sans_suite` |
| `journal` | Événements d'administration et de sécurité | Administrateurs, par `lire_journal` | Fonction interne `prive.ecrire_journal` |
| `parametres` | Réglages généraux, une seule ligne | Par fonctions seulement | `modifier_parametres` |
| `compteurs_reference` | Dernier numéro de référence de chaque année | Personne | `deposer_demande`, `saisir_demande` |
| `effacements` | Références des demandes effacées | Personne | `effacer_demandeur`, `purger_expirees` |
| `envois_formulaire` | Envois acceptés du formulaire public (anti-spam) | Personne | `deposer_demande` |
| `tentatives_connexion` | Tentatives de connexion (blocage) | Personne | `commencer_connexion`, `terminer_connexion` |
| `demandes_reinitialisation` | Demandes « Mot de passe oublié » (limite) | Personne | `demander_reinitialisation` |
| `demandes_liste` (vue) | Demandes avec le nom de la catégorie et du responsable | Membres actifs | Lecture seule |

« Personne » veut dire : aucun rôle de l'application, pas même la clé de service du serveur. Seule la fonction SQL citée y touche.

## Dictionnaire

Dans les tableaux, « sans espaces autour » veut dire : la base refuse une valeur qui commence ou finit par un espace.

### `membres`

Comptes de l'équipe. C'est la seule source des rôles et des états : le rôle n'est jamais lu ailleurs.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | uuid | Oui | Clé primaire. Clé étrangère vers `auth.users(id)`, suppression en cascade | Même identifiant que le compte de connexion |
| `nom` | text | Oui | 1 à 150 caractères, sans espaces autour | Nom affiché dans l'équipe et dans les historiques |
| `email` | text | Oui | Unique. 3 à 254 caractères, en minuscules, sans espaces autour, contient un `@` | Adresse de connexion |
| `role` | text | Oui | `collaborateur` ou `administrateur` | Ce que le compte a le droit de faire |
| `etat` | text | Oui | `invite`, `actif` ou `desactive`. Défaut : `invite` | Où en est le compte (voir [workflows-metier.md](workflows-metier.md#états-dun-compte-de-léquipe)) |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de création |
| `mis_a_jour_le` | timestamptz | Oui | Écrite par le déclencheur `membres_dates` à chaque modification | Date de dernière modification |

### `categories`

Cinq catégories sont créées par la migration de départ : Demande d'information, Problème technique, Demande de rendez-vous, Question administrative, Autre.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | uuid | Oui | Clé primaire, tirée au hasard | Identifiant |
| `nom` | text | Oui | Unique. 1 à 80 caractères, sans espaces autour. Unique aussi sans tenir compte des majuscules, des accents, des tirets ni des apostrophes (index `categories_nom_normalise_key`) | Nom affiché |
| `actif` | boolean | Oui | Défaut : vrai | Une catégorie inactive n'est plus proposée. Les demandes qui l'utilisent la gardent |
| `ordre` | integer | Oui | Aucune | Position dans les listes. Une nouvelle catégorie prend la dernière position |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de création |

### `demandes`

Une ligne par demande d'un client, qu'elle vienne du formulaire public ou d'une saisie par l'équipe.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | uuid | Oui | Clé primaire, tirée au hasard | Identifiant interne |
| `reference` | text | Oui | Unique. Forme `NOVA-AAAA-NNNN` (voir [Référence](#référence-nova-aaaa-nnnn)) | Numéro donné au client |
| `jeton_confirmation` | text | Oui | Unique. 64 caractères hexadécimaux, tirés au hasard | Ouvre la page de confirmation pendant 24 heures. Jamais lisible par l'équipe |
| `cle_envoi` | uuid | Oui | Unique | Clé créée à l'affichage du formulaire. Un second envoi avec la même clé ne crée pas de doublon. Jamais lisible par l'équipe |
| `canal` | text | Oui | `formulaire`, `telephone` ou `email` | Par où la demande est arrivée |
| `nom` | text | Oui | 1 à 150 caractères, sans espaces autour | Nom du demandeur |
| `email` | text | Non | 3 à 254 caractères, en minuscules, sans espaces autour, contient un `@`. Obligatoire si le canal est `formulaire` | Email du demandeur |
| `telephone` | text | Non | 1 à 30 caractères, sans espaces autour | Téléphone du demandeur |
| `societe` | text | Non | 1 à 150 caractères, sans espaces autour | Société du demandeur |
| `objet` | text | Oui | 1 à 150 caractères, sans espaces autour | Titre de la demande |
| `description` | text | Oui | 1 à 5 000 caractères, pas seulement des espaces | Texte de la demande |
| `categorie_id` | uuid | Oui | Clé étrangère vers `categories(id)` | Catégorie |
| `statut` | text | Oui | `nouvelle`, `en_cours` ou `traitee`. Défaut : `nouvelle` | Où en est le traitement |
| `priorite` | text | Oui | `basse`, `normale` ou `haute`. Défaut : `normale` | Fixée par l'équipe, jamais par le demandeur |
| `responsable_id` | uuid | Non | Clé étrangère vers `membres(id)` | Membre qui traite la demande |
| `saisie_par_id` | uuid | Non | Clé étrangère vers `membres(id)` | Membre qui a saisi la demande (canal téléphone ou email). Vide pour le formulaire |
| `consentement_le` | timestamptz | Non | Obligatoire si le canal est `formulaire` | Date à laquelle le demandeur a coché la case d'information |
| `etat_email` | text | Oui | `en_attente`, `envoye`, `echec`, `non_envoye_demo` ou `sans_email`. Défaut : `en_attente` | Ce qu'est devenu l'email de confirmation |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de dépôt |
| `traitee_le` | timestamptz | Non | Écrite par le déclencheur `demandes_dates` | Date du dernier passage à « Traitée ». Sert à calculer l'expiration |
| `mis_a_jour_le` | timestamptz | Oui | Écrite par le déclencheur `demandes_dates` | Date de dernière modification |
| `recherche` | text | Oui | Colonne calculée par la base, jamais saisie | Référence, nom, société, email et objet, en minuscules et sans accents. Sert à la recherche. Lisible par personne : seule la fonction `ids_demandes_recherche` la lit |

Contrainte sur plusieurs colonnes, `demandes_formulaire_complet` : une demande du canal `formulaire` a toujours un email et une date de consentement.

Les membres actifs lisent toutes les colonnes sauf `jeton_confirmation`, `cle_envoi` et `recherche`.

### `historique`

Une ligne par événement sur une demande. On ajoute, on ne modifie jamais.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | bigint | Oui | Clé primaire, numéro attribué par la base | Identifiant. L'historique s'affiche dans cet ordre |
| `demande_id` | uuid | Oui | Clé étrangère vers `demandes(id)`, suppression en cascade | Demande concernée |
| `auteur_type` | text | Oui | `demandeur` ou `membre` | Qui a agi |
| `auteur_id` | uuid | Non | Clé étrangère vers `membres(id)`. Vide si l'auteur est le demandeur, rempli si c'est un membre | Membre qui a agi |
| `type` | text | Oui | `creation`, `prise_en_charge`, `attribution`, `liberation`, `changement_statut`, `classement_sans_suite`, `changement_priorite`, `changement_categorie`, `note_ajoutee`, `retour_nouvelle` | Nature de l'événement |
| `ancienne_valeur` | text | Non | Un code ou un identifiant, jamais un libellé | Valeur avant |
| `nouvelle_valeur` | text | Non | Un code ou un identifiant, jamais un libellé | Valeur après |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de l'événement |

Contrainte `historique_auteur_coherent` : `auteur_id` est vide pour un demandeur et rempli pour un membre.

Le texte d'une note n'est jamais recopié dans l'historique.

### `notes`

Notes internes de l'équipe sur une demande. On ajoute, on ne modifie ni ne supprime.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | bigint | Oui | Clé primaire, numéro attribué par la base | Identifiant |
| `demande_id` | uuid | Oui | Clé étrangère vers `demandes(id)`, suppression en cascade | Demande concernée |
| `auteur_id` | uuid | Oui | Clé étrangère vers `membres(id)` | Membre qui a écrit la note |
| `texte` | text | Oui | 1 à 2 000 caractères, sans espaces autour, au moins un caractère visible | Texte de la note |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de la note |

### `journal`

Événements d'administration et de sécurité. Il ne contient jamais le nom ni l'adresse d'un demandeur.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | bigint | Oui | Clé primaire, numéro attribué par la base | Identifiant |
| `type` | text | Oui | `compte`, `parametre`, `categorie`, `donnees`, `email` ou `connexion` | Famille de l'événement |
| `details` | jsonb | Oui | Un objet JSON. Défaut : objet vide | Détails en codes et identifiants. Le champ `evenement` dit ce qui s'est passé |
| `auteur_type` | text | Oui | `membre` ou `systeme` | Qui a agi |
| `auteur_id` | uuid | Non | Clé étrangère vers `membres(id)`. Vide pour le système, rempli pour un membre | Membre qui a agi |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de l'événement |

Contrainte `journal_auteur_coherent` : `auteur_id` est vide pour le système et rempli pour un membre.

Événements écrits aujourd'hui, par type :

| Type | Valeurs du champ `evenement` |
|---|---|
| `compte` | `compte_cree`, `compte_modifie`, `compte_desactive`, `compte_reactive`, `lien_mot_de_passe_genere`, `invitation_renvoyee`, `invitation_annulee` |
| `categorie` | `categorie_ajoutee`, `categorie_renommee`, `categorie_desactivee`, `categorie_reactivee` |
| `parametre` | `parametres_modifies` |
| `donnees` | `demandeur_efface`, `expirees_supprimees` |
| `email` | `echec_confirmation` |
| `connexion` | `connexion_bloquee` |

### `parametres`

Une seule ligne, créée par la migration de départ : « Nova Services », `contact@nova-services.example`, 24 mois.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | boolean | Oui | Clé primaire. Toujours vrai : la table ne peut contenir qu'une ligne | Garantit la ligne unique |
| `nom_affiche` | text | Oui | 1 à 150 caractères, sans espaces autour | Nom affiché sur le formulaire et dans les emails |
| `email_contact` | text | Oui | En minuscules, sans espaces autour, contient un `@` | Adresse de contact affichée au demandeur |
| `duree_conservation_mois` | integer | Oui | De 6 à 60 | Durée après laquelle une demande traitée est dite expirée |
| `mis_a_jour_le` | timestamptz | Oui | Défaut : maintenant. Écrite par `modifier_parametres` | Date du dernier changement |

### `compteurs_reference`

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `annee` | integer | Oui | Clé primaire. De 2000 à 9999 | Année civile, à l'heure de Paris |
| `dernier_numero` | integer | Oui | Au moins 1 | Dernier numéro de référence donné cette année-là |

### `effacements`

Registre des demandes supprimées, pour pouvoir les supprimer à nouveau après la restauration d'une sauvegarde. Il ne contient aucune donnée de la personne.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `reference` | text | Oui | Clé primaire. Forme `NOVA-AAAA-NNNN` | Référence de la demande supprimée |
| `efface_le` | timestamptz | Oui | Défaut : maintenant | Date de la suppression |

### `envois_formulaire`

Une ligne par demande acceptée du formulaire public. Sert à limiter les envois en masse.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | bigint | Oui | Clé primaire, numéro attribué par la base | Identifiant |
| `empreinte_ip` | text | Oui | 64 caractères hexadécimaux | Empreinte de l'adresse IP du visiteur. Jamais l'adresse elle-même |
| `cle_envoi` | uuid | Oui | Unique | Clé de l'envoi compté |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de l'envoi |

Les lignes de plus d'une heure sont effacées à chaque nouveau dépôt.

### `tentatives_connexion`

Une ligne par tentative de connexion. Sert au blocage après 5 échecs.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | bigint | Oui | Clé primaire, numéro attribué par la base | Identifiant |
| `empreinte_email` | text | Oui | 64 caractères hexadécimaux | Empreinte de l'email saisi |
| `empreinte_ip` | text | Oui | 64 caractères hexadécimaux | Empreinte de l'adresse IP |
| `reussie` | boolean | Non | Vide : réponse pas encore connue, comptée comme un échec. Faux : échec. Vrai : réussite | Résultat de la tentative |
| `bloque_email` | boolean | Oui | Défaut : faux | Ancienne marque de blocage. Encore remplie, plus utilisée (voir [Comment la structure évolue](#comment-la-structure-évolue)) |
| `bloque_ip` | boolean | Oui | Défaut : faux | Idem |
| `bloque_email_le` | timestamptz | Non | Aucune | Heure à laquelle cet échec a déclenché le blocage de l'email |
| `bloque_ip_le` | timestamptz | Non | Aucune | Heure à laquelle cet échec a déclenché le blocage de l'adresse IP |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de la tentative |

Les lignes de plus d'un jour sont effacées à chaque nouvelle tentative.

### `demandes_reinitialisation`

Une ligne par demande « Mot de passe oublié » acceptée. Sert à limiter ces demandes.

| Colonne | Type | Obligatoire | Valeurs permises ou contrainte | Rôle |
|---|---|---|---|---|
| `id` | bigint | Oui | Clé primaire, numéro attribué par la base | Identifiant |
| `empreinte_email` | text | Oui | 64 caractères hexadécimaux | Empreinte de l'email saisi |
| `empreinte_ip` | text | Oui | 64 caractères hexadécimaux | Empreinte de l'adresse IP |
| `cree_le` | timestamptz | Oui | Défaut : maintenant | Date de la demande |

Les lignes de plus d'un jour sont effacées à chaque nouvelle demande.

### Vue `demandes_liste`

Une vue est une lecture préparée : elle ne stocke rien. Celle-ci sert à la liste des demandes et au tableau de bord. Elle est lue avec les droits de la personne connectée : un compte invité ou désactivé n'y voit aucune ligne.

| Colonne | Vient de | Rôle |
|---|---|---|
| `id`, `reference`, `cree_le`, `nom`, `societe`, `email`, `objet` | `demandes` | Identité de la demande et du demandeur |
| `categorie_id` | `demandes` | Catégorie |
| `categorie_nom` | `categories.nom` | Nom de la catégorie, lu en direct |
| `canal`, `statut`, `priorite` | `demandes` | Codes fermés |
| `responsable_id` | `demandes` | Responsable |
| `responsable_nom` | `membres.nom` | Nom du responsable. Vide si la demande n'a pas de responsable |
| `etat_email`, `traitee_le` | `demandes` | État de l'email, date du dernier passage à « Traitée » |

La vue ne contient ni le téléphone, ni la description, ni la colonne `recherche`. La recherche par texte passe par la fonction `rechercher_demandes`, qui renvoie des lignes de cette vue.

## Règles d'intégrité

### Clés primaires et unicités

| Table | Clé primaire | Autres unicités |
|---|---|---|
| `membres` | `id` | `email` |
| `categories` | `id` | `nom` ; nom normalisé (sans majuscules, accents, tirets, apostrophes) |
| `demandes` | `id` | `reference` ; `jeton_confirmation` ; `cle_envoi` |
| `historique`, `notes`, `journal` | `id` | Aucune |
| `parametres` | `id` (toujours vrai, donc une seule ligne) | Aucune |
| `compteurs_reference` | `annee` | Aucune |
| `effacements` | `reference` | Aucune |
| `envois_formulaire` | `id` | `cle_envoi` |
| `tentatives_connexion`, `demandes_reinitialisation` | `id` | Aucune |

### Clés étrangères et suppression

| De | Vers | À la suppression de la ligne visée |
|---|---|---|
| `membres.id` | `auth.users.id` | **Cascade** : supprimer le compte de connexion supprime la fiche du membre |
| `demandes.categorie_id` | `categories.id` | Refusée tant qu'une demande l'utilise |
| `demandes.responsable_id` | `membres.id` | Refusée tant qu'une demande le cite |
| `demandes.saisie_par_id` | `membres.id` | Refusée tant qu'une demande le cite |
| `historique.demande_id` | `demandes.id` | **Cascade** : l'historique part avec la demande |
| `historique.auteur_id` | `membres.id` | Refusée tant qu'une ligne le cite |
| `notes.demande_id` | `demandes.id` | **Cascade** : les notes partent avec la demande |
| `notes.auteur_id` | `membres.id` | Refusée tant qu'une note le cite |
| `journal.auteur_id` | `membres.id` | Refusée tant qu'une ligne le cite |

Conséquences :

- Un membre qui a déjà agi (demande, note, historique, journal) ne peut plus être supprimé. On le désactive. La seule suppression de membre prévue est l'annulation d'une invitation pas encore acceptée.
- Une catégorie n'est jamais supprimée : aucune fonction ne le fait. On la désactive.
- Supprimer une demande supprime son historique et ses notes. C'est le seul moyen de les faire disparaître.

### Contraintes CHECK

Elles sont détaillées colonne par colonne dans le dictionnaire. En résumé :

- **Longueurs** : nom et objet 150 caractères, catégorie 80, téléphone 30, email 254, description 5 000, note 2 000.
- **Textes propres** : pas d'espace au début ni à la fin ; un texte obligatoire n'est jamais vide.
- **Emails** : toujours en minuscules. Deux adresses qui ne diffèrent que par les majuscules sont donc la même.
- **Empreintes** : exactement 64 caractères hexadécimaux. Une adresse IP ou un email en clair serait refusé.
- **Cohérence entre colonnes** : formulaire complet (`demandes`), auteur cohérent (`historique`, `journal`), ligne unique (`parametres`).

Les fonctions SQL revérifient ces règles avant d'écrire, pour renvoyer un message clair au lieu d'une erreur technique. Le formulaire les vérifie aussi côté serveur (schémas du dossier `lib/schemas/`). La contrainte de la table reste le dernier filet.

### Codes fermés

Un code fermé est une liste de valeurs fixée dans la base. Les valeurs sont stockées en minuscules, sans accent. Les libellés affichés (« En cours ») sont fabriqués par l'application.

| Donnée | Valeurs |
|---|---|
| Statut d'une demande | `nouvelle`, `en_cours`, `traitee` |
| Priorité | `basse`, `normale`, `haute` |
| Canal | `formulaire`, `telephone`, `email` |
| État de l'email de confirmation | `en_attente`, `envoye`, `echec`, `non_envoye_demo`, `sans_email` |
| Rôle d'un membre | `collaborateur`, `administrateur` |
| État d'un membre | `invite`, `actif`, `desactive` |
| Auteur d'une ligne d'historique | `demandeur`, `membre` |
| Type d'une ligne d'historique | `creation`, `prise_en_charge`, `attribution`, `liberation`, `changement_statut`, `classement_sans_suite`, `changement_priorite`, `changement_categorie`, `note_ajoutee`, `retour_nouvelle` |
| Auteur d'une ligne de journal | `membre`, `systeme` |
| Type d'une ligne de journal | `compte`, `parametre`, `categorie`, `donnees`, `email`, `connexion` |

`non_envoye_demo` veut dire : l'adresse n'est pas dans la liste des destinataires autorisés du démonstrateur, aucun email n'est parti. `sans_email` veut dire : la demande a été saisie sans adresse email.

### Déclencheurs

| Déclencheur | Table | Quand | Ce qu'il fait |
|---|---|---|---|
| `demandes_dates` | `demandes` | Avant chaque ajout ou modification | Écrit `mis_a_jour_le`. Écrit `traitee_le` quand le statut passe à `traitee`, et le garde sinon. Aucune fonction n'écrit ces dates elle-même |
| `membres_dates` | `membres` | Avant chaque modification | Écrit `mis_a_jour_le` |
| `historique_ajout_seulement` | `historique` | Avant chaque modification | Refuse toujours |
| `notes_ajout_seulement` | `notes` | Avant chaque modification ou suppression | Refuse, sauf la suppression en cascade avec la demande |
| `notes_vidage_refuse` | `notes` | Avant un vidage complet de la table | Refuse toujours |
| `journal_ajout_seulement` | `journal` | Avant chaque modification | Refuse toujours |
| `journal_effacement_refuse` | `journal` | Avant chaque suppression | Refuse, sauf si la transaction a posé le drapeau `nova.purge_journal` |
| `journal_vidage_refuse` | `journal` | Avant un vidage complet de la table | Idem |

### Tables en ajout seulement

`historique`, `notes` et `journal` ne se modifient pas. Trois protections s'additionnent :

1. Aucun rôle de l'application n'a le droit d'écrire dans ces tables, pas même la clé de service.
2. Une seule fonction interne écrit dans l'historique, une seule dans le journal.
3. Les déclencheurs ci-dessus refusent la modification, quel que soit le rôle.

Limites à connaître :

- Pour `historique`, la suppression d'une ligne isolée est empêchée par l'absence de droits, pas par un déclencheur. Le déclencheur ne refuse que la modification.
- Le drapeau `nova.purge_journal` est prévu pour un nettoyage du journal au-delà d'un an. Ce nettoyage (`purger_technique`) n'est pas en place : aucune fonction ne pose ce drapeau, et le journal n'est jamais purgé. Voir le [registre RGPD](../registre-rgpd.md#écarts-connus-à-corriger).
- Le propriétaire de la base peut techniquement désactiver un déclencheur. Voir les limites de [matrice-des-droits.md](../matrice-des-droits.md#accès-techniques-hors-application).

### Écriture par fonctions seulement

Aucune table ne s'écrit directement. Chaque changement passe par une fonction SQL qui fait tout d'un bloc : vérifier le droit, vérifier la règle, écrire, tracer. Si une étape échoue, rien n'est écrit. La liste des fonctions et de qui peut les appeler est dans [matrice-des-droits.md](../matrice-des-droits.md#matrice--actions-de-lapplication).

Quand deux personnes agissent en même temps sur la même ligne, la fonction verrouille la ligne avant de décider : la seconde attend, puis voit l'état laissé par la première.

### Garde-fous sur plusieurs lignes

Ces règles ne tiennent pas dans une contrainte de table. Elles sont dans les fonctions SQL.

| Règle | Où elle est vérifiée | Erreur |
|---|---|---|
| Il reste toujours au moins un administrateur actif | `modifier_membre`, `desactiver_membre` | `DERNIER_ADMIN` |
| Un administrateur ne désactive pas son compte et ne change pas son propre rôle | `modifier_membre`, `desactiver_membre` | `PROPRE_COMPTE` |
| Il reste toujours au moins une catégorie active | `desactiver_categorie` | `DERNIERE_CATEGORIE` |
| Une demande ne reçoit qu'une catégorie active | `deposer_demande`, `saisir_demande`, `changer_categorie` | `CATEGORIE_INVALIDE` |
| Une demande n'est attribuée qu'à un membre actif | `attribuer` | `MEMBRE_INVALIDE` |
| Une demande saisie par l'équipe a au moins un email ou un téléphone | `saisir_demande` | `COORDONNEES_REQUISES` |

### Référence NOVA-AAAA-NNNN

**Format.** `NOVA-`, puis l'année sur 4 chiffres, puis un tiret, puis un numéro sur 4 chiffres au moins. Exemple : `NOVA-2026-0042`. Au-delà de 9 999 demandes dans l'année, le numéro prend 5 chiffres. La contrainte de la table refuse toute autre forme.

**Fabrication.** La référence est fabriquée par la base, jamais par le navigateur ni par le serveur.

1. La fonction lit l'année en cours, à l'heure de Paris.
2. Elle ajoute 1 au compteur de cette année dans `compteurs_reference`. La première demande d'une année crée la ligne avec le numéro 1.
3. Cette opération verrouille la ligne du compteur jusqu'à la fin de l'enregistrement. Deux dépôts au même instant reçoivent donc deux numéros qui se suivent, jamais le même.
4. La demande est enregistrée avec cette référence.

Le dépôt public (`deposer_demande`) et la saisie par l'équipe (`saisir_demande`) utilisent le même compteur.

**À savoir.**

- Si l'enregistrement échoue, le compteur revient en arrière avec lui : pas de numéro perdu dans ce cas.
- Des trous dans la numérotation sont normaux : une demande effacée ne libère pas son numéro, et le jeu d'essai consomme de vrais numéros en développement.
- Un numéro n'est jamais redonné, tant que le compteur n'est pas remis en arrière. Après une restauration de sauvegarde, il faut le remettre à jour à la main : voir [restauration.md](../exploitation/restauration.md).

### Index

Un index accélère une recherche. Les principaux :

| Table | Index sur | Sert à |
|---|---|---|
| `demandes` | `cree_le` ; `email` ; `categorie_id` ; `responsable_id` ; `saisie_par_id` | Tri de la liste, effacement par email, filtres |
| `demandes` | `recherche` (index par morceaux de mots, extension `pg_trgm`) | Recherche d'un mot partiel |
| `historique` | `demande_id` et date ; `auteur_id` | Affichage du détail d'une demande |
| `notes` | `demande_id` et date | Idem |
| `journal` | date ; type et date | Lecture du journal par page et par type |
| Tables d'empreintes | empreinte et date ; date | Comptage rapide et effacement des lignes anciennes |

## Jeu d'essai

Les données de départ et les données d'essai sont deux choses différentes.

**Données de départ.** Créées par les migrations, donc présentes partout, production comprise : les cinq catégories et la ligne de `parametres`.

**Jeu d'essai.** Le fichier [`supabase/essai/demandes-essai.sql`](../../supabase/essai/demandes-essai.sql) crée environ 40 demandes fictives dont l'objet commence par `TEST-`. Il couvre tous les statuts, toutes les priorités, tous les canaux et tous les états d'email, des demandes traitées depuis plus de 2 ans (pour essayer l'expiration), trois demandes de la même adresse (pour essayer l'effacement), des noms proches comme « Dupont » et « Dupont-Aïdi » (pour essayer la recherche), et quelques notes internes.

| Commande | Ce qu'elle fait |
|---|---|
| `npm run admin:creer` | Crée le tout premier administrateur. Refuse s'il existe déjà un administrateur actif. Avec `-- --production`, vise la production |
| `npm run comptes:test` | Crée ou remet à neuf deux comptes de test, `TEST-Admin` et `TEST-Collaborateur`. Les mots de passe sont tirés au hasard et écrits seulement dans `.env.local` |
| `npm run donnees:remplir` | Remplace les demandes d'essai par celles du fichier |
| `npm run donnees:vider` | Supprime les demandes dont l'objet ou le nom commence par `TEST-`, avec leur historique et leurs notes |
| `npm run donnees:charge` | Crée 2 000 demandes fictives pour mesurer la vitesse de la liste. Avec `-- --vider`, les efface |
| `npm run mesure:liste` | Mesure le temps de lecture de la liste filtrée. Attendu : moins de 2 secondes |
| `npm run journal` | Affiche les 20 dernières lignes du journal |

Règles :

- Toutes ces commandes, sauf `admin:creer`, refusent de tourner ailleurs que sur la base de développement.
- La production ne reçoit jamais le jeu d'essai. Voir [protection-des-donnees.md](../protection-des-donnees.md#données-de-test).
- Le chargement automatique de données par l'outil Supabase est désactivé dans `supabase/config.toml` : le jeu d'essai ne se charge que par `npm run donnees:remplir`.
- Chaque remplissage consomme de vrais numéros de référence.

## Comment la structure évolue

La structure de la base ne change que par **migrations**. Une migration est un fichier SQL daté, rangé dans [`supabase/migrations/`](../../supabase/migrations/). Les fichiers sont appliqués dans l'ordre de leur nom. Il y en a 34 aujourd'hui.

| Règle | Détail |
|---|---|
| Jamais de changement à la main | Ni dans le tableau de bord de Supabase, ni par une commande isolée |
| Une migration appliquée ne se réécrit pas | Une correction est une nouvelle migration. Huit migrations sont des corrections d'une migration précédente (par exemple `…000013_tentatives_corrections.sql`) |
| La dernière définition compte | Une fonction est souvent redéfinie plus tard. Par exemple `deposer_demande` est définie quatre fois ; seule la dernière existe dans la base |
| On ajoute d'abord, on retire plus tard | Les colonnes `bloque_email` et `bloque_ip` de `tentatives_connexion` ne servent plus depuis la migration 13. Elles sont encore là. Leur retrait n'est pas fait |
| Développement d'abord | `npm run db:push` applique les migrations à la base de développement |
| Production ensuite | `npm run db:push -- --production`, juste après une sauvegarde |

La procédure complète est dans [maintenance.md](../exploitation/maintenance.md#migrations-de-la-base).

**Écarts entre ce document et le document d'architecture.** Le document d'architecture a été écrit avant la construction. Trois points ont changé depuis, et c'est la base qui fait foi :

- La colonne de recherche est dans la table `demandes`, pas dans la vue `demandes_liste`.
- Le nom normalisé d'une catégorie n'est pas une colonne : c'est un index d'unicité calculé.
- La table `demandes_reinitialisation` n'y figure pas : elle a été ajoutée avec le mot de passe oublié.
