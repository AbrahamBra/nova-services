# Workflows métier : états, événements, règles, exceptions et délais

Comment une demande et un compte passent d'un état à l'autre, qui a le droit de déclencher chaque passage, quelle règle est vérifiée et quelle trace reste. Ce document décrit ce que font réellement les fonctions de la base, dans leur dernière version. Les tables et leurs colonnes sont dans [dictionnaire-de-donnees.md](dictionnaire-de-donnees.md). Les droits sont dans [matrice-des-droits.md](../matrice-des-droits.md).

**Statut.** L'application en ligne est un démonstrateur de formation, sans client réel.

Trois principes valent pour tous les workflows :

- **Un passage, une fonction.** Chaque changement d'état est fait par une fonction SQL (un programme rangé dans la base). Elle vérifie le droit, vérifie la règle, écrit le changement et écrit la trace, d'un seul bloc. Si une étape échoue, rien n'est écrit.
- **Le droit est relu à chaque action.** Le rôle et l'état de la personne sont relus dans la table `membres` à chaque appel. Un compte désactivé est refusé dès son action suivante, même s'il est encore connecté.
- **Deux actions en même temps.** La fonction verrouille la ligne avant de décider. La seconde action attend, puis voit l'état laissé par la première.

Deux traces existent :

- l'**historique** d'une demande, lisible par tous les membres actifs ;
- le **journal**, lisible par les administrateurs, pour les comptes, les catégories, les paramètres, les effacements et la sécurité.

## États d'une demande

Une demande a trois statuts : Nouvelle (`nouvelle`), En cours (`en_cours`), Traitée (`traitee`). Elle naît toujours Nouvelle.

```mermaid
stateDiagram-v2
  state "Nouvelle" as nouvelle
  state "En cours" as en_cours
  state "Traitée" as traitee

  [*] --> nouvelle : T1 dépôt public, T2 saisie par l'équipe
  nouvelle --> en_cours : T3 prise en charge
  nouvelle --> en_cours : T4 attribution
  en_cours --> en_cours : T4 réattribution
  en_cours --> traitee : T5 marquer traitée
  traitee --> en_cours : T6 rouvrir, responsable encore actif
  traitee --> nouvelle : T7 rouvrir, plus de responsable actif
  nouvelle --> traitee : T8 classer sans suite
  en_cours --> nouvelle : T9 libérer
  en_cours --> nouvelle : T10 désactivation du responsable
  traitee --> [*] : T12 suppression des demandes expirées
  nouvelle --> [*] : T11 effacement
  en_cours --> [*] : T11 effacement
  traitee --> [*] : T11 effacement
```

Tout passage qui n'est pas dans ce schéma est refusé avec l'erreur `PASSAGE_INTERDIT`. Par exemple, on ne passe pas directement de Nouvelle à En cours par un simple changement de statut : il faut une prise en charge ou une attribution, pour que la demande ait toujours un responsable quand elle est En cours.

### Les passages, un par un

| N° | Passage | Événement et fonction | Qui peut le faire | Règle vérifiée | Trace dans l'historique |
|---|---|---|---|---|---|
| T1 | Création → Nouvelle | Un visiteur envoie le formulaire public. `deposer_demande` | Le serveur, pour le visiteur | Consentement coché, champs valides, catégorie active, pas plus de 5 envois en 10 minutes depuis la même connexion | `creation`, auteur « demandeur », valeur `formulaire` |
| T2 | Création → Nouvelle | Un membre saisit une demande reçue par téléphone ou par email. `saisir_demande` | Tout membre actif | Canal `telephone` ou `email`, champs valides, au moins un email ou un téléphone, catégorie active | `creation`, auteur le membre, valeur le canal |
| T3 | Nouvelle → En cours | « Prendre en charge ». `prendre_en_charge` | Tout membre actif | La demande est Nouvelle et sans responsable. Le membre devient responsable | `prise_en_charge`, `nouvelle` → `en_cours`. Une seule ligne |
| T4 | Nouvelle ou En cours → En cours | « Attribuer ». `attribuer` | Administrateur actif | La demande n'est pas Traitée. La personne choisie est un membre actif. Elle devient responsable | `attribution`, ancien responsable (ou vide) → nouveau responsable. Une seule ligne |
| T5 | En cours → Traitée | Changement de statut. `changer_statut` | Tout membre actif | La demande est En cours. Le responsable ne change pas. La date `traitee_le` est écrite par la base | `changement_statut`, `en_cours` → `traitee` |
| T6 | Traitée → En cours | « Rouvrir ». `changer_statut` | Tout membre actif | La demande est Traitée et son responsable est encore un membre actif. Il reste responsable | `changement_statut`, `traitee` → `en_cours` |
| T7 | Traitée → Nouvelle | « Rouvrir ». `changer_statut` | Tout membre actif | La demande est Traitée, et elle n'a pas de responsable ou il n'est plus actif. Elle revient sans responsable | `changement_statut`, `traitee` → `nouvelle` |
| T8 | Nouvelle → Traitée | « Classer sans suite » (spam, doublon). `classer_sans_suite` | Tout membre actif | La demande est Nouvelle. Une note de 1 à 2 000 caractères est obligatoire. La demande reste sans responsable | `classement_sans_suite`, `nouvelle` → `traitee`. Une seule ligne. La note est rangée dans les notes internes |
| T9 | En cours → Nouvelle | « Libérer ». `liberer` | Le responsable de la demande, ou un administrateur actif | La demande est En cours. Elle revient sans responsable | `liberation`, ancienne valeur : l'ancien responsable |
| T10 | En cours → Nouvelle | Un administrateur désactive le compte du responsable. `desactiver_membre` | Administrateur actif | Toutes les demandes En cours de ce membre reviennent en Nouvelle, sans responsable | `retour_nouvelle`, `en_cours` → `nouvelle`, au nom de l'administrateur, sur chaque demande. Le journal note le nombre de demandes remises |
| T11 | Tout statut → supprimée | Effacement des données d'une personne. `effacer_demandeur` | Administrateur actif | Voir [Effacement des données d'une personne](#effacement-des-données-dune-personne) | Aucune : l'historique et les notes sont supprimés avec la demande. Le journal note le nombre de demandes effacées |
| T12 | Traitée → supprimée | « Supprimer les demandes expirées ». `purger_expirees` | Administrateur actif | La demande est Traitée depuis plus longtemps que la durée de conservation réglée (6 à 60 mois, 24 par défaut). Le nombre de demandes doit être celui affiché à l'écran | Aucune, pour la même raison. Le journal note le nombre et la durée |

### Actions qui ne changent pas le statut

| Action et fonction | Qui | Règle | Trace dans l'historique |
|---|---|---|---|
| Ajouter une note interne. `ajouter_note` | Tout membre actif | Quel que soit le statut. 1 à 2 000 caractères, au moins un caractère visible | `note_ajoutee`, sans le texte de la note |
| Changer la priorité. `changer_priorite` | Tout membre actif | Quel que soit le statut. `basse`, `normale` ou `haute` | `changement_priorite`, ancienne → nouvelle |
| Changer la catégorie. `changer_categorie` | Tout membre actif | Quel que soit le statut. Une catégorie active seulement | `changement_categorie`, ancien identifiant → nouvel identifiant |

### Cas particuliers

- **Double clic ou onglet ancien.** Refaire une action déjà faite ne crée pas de seconde trace : reprendre une demande dont on est déjà responsable, attribuer à la personne déjà responsable, choisir la priorité ou la catégorie déjà en place. La fonction répond « réussi » et n'écrit rien.
- **Deux prises en charge en même temps.** La seconde personne reçoit « Déjà prise en charge par [nom]. » (erreur `DEJA_PRISE`).
- **Demande Traitée d'un compte désactivé.** Elle garde son ancien responsable tant qu'elle reste Traitée. C'est à la réouverture qu'elle revient en Nouvelle (T7).
- **Catégorie désactivée.** Une demande garde sa catégorie même si celle-ci est désactivée ensuite. Aucune demande n'est modifiée par la désactivation.
- **Expiration.** Une demande Nouvelle ou En cours n'expire jamais. Une demande rouverte puis traitée à nouveau repart de sa dernière date de traitement.

### L'email de confirmation

La demande porte aussi l'état de son email de confirmation. Ce n'est pas un statut de traitement.

| État | Quand |
|---|---|
| `en_attente` | À la création, quand la demande a une adresse email |
| `sans_email` | À la création, quand la demande est saisie sans adresse email |
| `envoye` | L'email est parti |
| `echec` | L'envoi a échoué. Une ligne `email` est écrite au journal, avec la référence et un code d'erreur, jamais l'adresse |
| `non_envoye_demo` | L'adresse n'est pas dans la liste autorisée du démonstrateur. Aucun email n'est parti |

Le passage se fait une seule fois, depuis `en_attente`, par la fonction `noter_resultat_email`. Un échec d'email ne fait jamais échouer le dépôt.

## États d'un compte de l'équipe

Un compte a trois états : invité (`invite`), actif (`actif`), désactivé (`desactive`). Seul un compte actif peut lire ou agir.

```mermaid
stateDiagram-v2
  state "Invité" as invite
  state "Actif" as actif
  state "Désactivé" as desactive

  [*] --> invite : C1 invitation par un administrateur
  [*] --> actif : C2 création par script
  invite --> invite : C3 renvoi de l'invitation
  invite --> actif : C4 premier mot de passe
  invite --> [*] : C5 annulation de l'invitation
  actif --> actif : C6 modification du nom ou du rôle
  actif --> desactive : C7 désactivation
  desactive --> actif : C8 réactivation
```

| N° | Passage | Événement et fonction | Qui peut le faire | Règle vérifiée | Trace dans le journal |
|---|---|---|---|---|---|
| C1 | Création → Invité | « Inviter un membre ». `verifier_email_libre`, puis création du compte de connexion, puis `creer_membre` | Administrateur actif | L'adresse n'est utilisée par aucun compte. Nom, email et rôle valides. Si la dernière étape échoue, le compte de connexion créé est supprimé | `compte_cree`, au nom de l'administrateur |
| C2 | Création → Actif | `npm run admin:creer` (premier administrateur) ou `npm run comptes:test` (comptes de test). `creer_membre` | Le responsable technique, depuis son poste | Le script du premier administrateur refuse s'il existe déjà un administrateur actif | Aucune |
| C3 | Invité → Invité | « Renvoyer l'invitation ». `noter_renvoi_invitation`, puis nouveau lien | Administrateur actif | Le compte est encore invité. L'ancien lien ne marche plus | `invitation_renvoyee` |
| C4 | Invité → Actif | La personne invitée ouvre son lien et choisit son mot de passe. `activer_mon_compte` | Le compte invité lui-même | Le compte est invité. Un compte désactivé ne peut jamais se réactiver lui-même | Aucune |
| C5 | Invité → supprimé | « Annuler l'invitation ». `annuler_invitation`, puis suppression du compte de connexion | Administrateur actif | Le compte est encore invité. C'est la seule suppression de compte permise | `invitation_annulee` |
| C6 | Sans changement d'état | « Modifier ». `modifier_membre` | Administrateur actif | Pas son propre rôle. Il doit rester un administrateur actif | `compte_modifie`, avec l'ancien et le nouveau nom, l'ancien et le nouveau rôle |
| C7 | Actif → Désactivé | « Désactiver ». `desactiver_membre`, puis blocage du compte de connexion | Administrateur actif | Pas son propre compte. Le compte visé est actif. Il doit rester un administrateur actif. Ses demandes En cours reviennent en Nouvelle (T10) | `compte_desactive`, avec le nombre de demandes remises |
| C8 | Désactivé → Actif | « Réactiver ». Déblocage du compte de connexion, puis `reactiver_membre` | Administrateur actif | Le compte visé est désactivé | `compte_reactive` |

À savoir :

- **Un compte désactivé n'est jamais supprimé.** Son nom reste dans les historiques. Aucune durée de conservation n'est fixée pour ces comptes : voir le [registre RGPD](../registre-rgpd.md#écarts-connus-à-corriger).
- **Modifier (C6) ne regarde pas l'état du compte visé.** Un administrateur peut corriger le nom ou le rôle d'un compte invité ou désactivé.
- **Mot de passe oublié.** Un membre actif demande un lien depuis la page de connexion, ou un administrateur en génère un (`noter_lien_mot_de_passe`, trace `lien_mot_de_passe_genere`). L'état du compte ne change pas. Un compte invité ou désactivé ne reçoit jamais de lien.
- **L'activation (C4) et la création par script (C2) ne laissent pas de ligne au journal.** Les connexions réussies non plus.

## États d'une catégorie

Une catégorie est active ou inactive. Elle n'est jamais supprimée.

| Passage | Fonction | Qui | Règle vérifiée | Trace dans le journal |
|---|---|---|---|---|
| Création → Active | `ajouter_categorie` | Administrateur actif | Nom de 1 à 80 caractères, pas déjà pris (majuscules, accents, tirets et apostrophes ignorés) | `categorie_ajoutee` |
| Active → Active | `renommer_categorie` | Administrateur actif | Même règle de nom. Le nouveau nom s'affiche partout, anciennes demandes comprises | `categorie_renommee` |
| Active → Inactive | `desactiver_categorie` | Administrateur actif | Il doit rester au moins une catégorie active | `categorie_desactivee` |
| Inactive → Active | `activer_categorie` | Administrateur actif | La catégorie est inactive | `categorie_reactivee` |

## Dépôt public d'une demande

```mermaid
sequenceDiagram
  autonumber
  actor V as Visiteur
  participant S as Serveur
  participant B as Base
  participant E as Service d'email

  V->>S: Envoie le formulaire
  S->>S: Champ piège vide ?
  alt Champ piège rempli
    S-->>V: Message neutre, rien n'est enregistré
  end
  S->>S: Contrôle des champs
  alt Un champ est invalide
    S-->>V: Message sous chaque champ, saisie gardée
  end
  S->>S: Calcule l'empreinte de l'adresse IP
  S->>B: deposer_demande
  B->>B: Même clé d'envoi déjà enregistrée ?
  alt Oui, second envoi
    B-->>S: La demande déjà créée
  else Non
    B->>B: Consentement, champs, catégorie active
    B->>B: Plus de 5 envois en 10 minutes ?
    alt Limite atteinte
      B-->>S: Erreur TROP_D_ENVOIS
      S-->>V: Bandeau, saisie gardée
    else Sous la limite
      B->>B: Numéro suivant, référence NOVA-AAAA-NNNN
      B->>B: Enregistre la demande, statut Nouvelle
      B->>B: Écrit la ligne d'historique
      B->>B: Compte l'envoi, efface les empreintes de plus d'une heure
      B-->>S: Référence, jeton, données de l'email
    end
  end
  opt Demande nouvelle, ou email encore en attente
    S->>E: Email de confirmation
    E-->>S: Envoyé, échec, ou non envoyé
    S->>B: noter_resultat_email
  end
  S-->>V: Page de confirmation avec la référence
```

Les contrôles, dans l'ordre :

| Contrôle | Où | Si le contrôle échoue |
|---|---|---|
| Champ piège : un champ caché que seul un robot remplit | Serveur | Message neutre « Votre demande n'a pas pu être envoyée ». Rien n'est enregistré |
| Champs : présence, longueur, forme de l'email | Serveur, puis base | Message sous le champ. La saisie reste dans le formulaire |
| Consentement coché | Serveur, puis base | « Cochez cette case pour envoyer votre demande. » |
| Catégorie active | Base | « Choisissez une catégorie dans la liste. » |
| Pas plus de 5 envois acceptés en 10 minutes depuis la même adresse IP | Base | « Trop d'envois depuis votre connexion. » La saisie reste dans le formulaire |

Règles à connaître :

- **Pas de doublon.** Le formulaire porte une clé créée à son affichage. Un second envoi avec la même clé (double clic, rechargement) renvoie la demande déjà créée, sans nouvelle référence et sans compter un nouvel envoi.
- **L'adresse IP n'est jamais gardée.** La base ne reçoit que son empreinte. Les empreintes de plus d'une heure sont effacées à chaque dépôt.
- **L'email ne bloque rien.** Si l'envoi échoue, la demande est enregistrée quand même, et la page de confirmation s'affiche. Le résultat est noté sur la demande.
- **Mode démonstration.** Sans domaine d'envoi, l'email ne part que vers les adresses d'une liste autorisée. Pour les autres, l'état est `non_envoye_demo`.
- **Page de confirmation.** Elle est ouverte par un jeton tiré au hasard, valable 24 heures. Elle affiche la référence et le contact de Nova Services, jamais les données du demandeur.
- **Le visiteur ne fixe rien d'autre que sa saisie.** Statut, priorité, responsable et référence sont fixés par la base.

La saisie par l'équipe (`saisir_demande`) suit le même chemin, avec trois différences : la personne doit être un membre actif, il n'y a ni consentement ni limite d'envois, et l'email est facultatif s'il y a un téléphone.

## Connexion et blocage après échecs

```mermaid
sequenceDiagram
  autonumber
  actor M as Membre
  participant S as Serveur
  participant B as Base
  participant A as Service de connexion

  M->>S: Email et mot de passe
  S->>S: Contrôle des champs, calcul des empreintes
  S->>B: commencer_connexion
  alt Blocage en cours, ou 5 échecs déjà comptés
    B-->>S: Erreur CONNEXION_BLOQUEE
    S-->>M: Trop de tentatives. Réessayez dans 15 minutes.
  else Tentative acceptée
    B->>B: Enregistre la tentative, comptée comme un échec pour l'instant
    B-->>S: Numéro de la tentative
    S->>A: Vérifie le mot de passe
    alt Mot de passe refusé
      S->>B: terminer_connexion, échec
      B->>B: 5e échec de suite ? Alors blocage de 15 minutes et ligne au journal
      S-->>M: Email ou mot de passe incorrect.
    else Panne du service de connexion
      S->>B: terminer_connexion, la tentative est supprimée
      S-->>M: Le serveur ne répond pas.
    else Mot de passe accepté
      S->>B: mon_profil
      alt Le compte n'est pas un membre actif
        S->>A: Ferme la session
        S->>B: terminer_connexion, échec
        S-->>M: Email ou mot de passe incorrect.
      else Membre actif
        S->>B: terminer_connexion, réussite
        S-->>M: Ouvre l'espace équipe
      end
    end
  end
```

Règles à connaître :

- **Seuil.** 5 échecs de suite en 15 minutes, comptés séparément pour l'email et pour l'adresse IP.
- **Durée.** Le blocage dure 15 minutes à partir de l'échec qui l'a déclenché. Il se lève tout seul. Aucun écran ne permet à un administrateur de le lever plus tôt.
- **Au 5e échec**, le message devient tout de suite « Trop de tentatives. Réessayez dans 15 minutes. »
- **Un seul message pour tous les refus.** Mauvais mot de passe, email inconnu, compte invité ou désactivé : toujours « Email ou mot de passe incorrect. ». Le message ne dit jamais si l'adresse existe.
- **Une réussite remet le compteur de l'email à zéro.** Pour l'adresse IP, une réussite n'efface que les échecs faits avec le même email : essayer plusieurs emails depuis la même connexion reste compté.
- **Une panne ne bloque personne.** Si le service de connexion est en panne, la tentative est supprimée et ne compte pas.
- **Trace.** Chaque blocage écrit une ligne `connexion` au journal : `connexion_bloquee`, avec ce qui est bloqué (email, adresse IP ou les deux) et la durée. Jamais l'email ni l'adresse IP.
- **Rien en clair.** La base ne garde que des empreintes. Les tentatives de plus d'un jour sont effacées à chaque nouvelle tentative.

Le lien « Mot de passe oublié » a sa propre limite : une demande par adresse toutes les 60 secondes, 5 par adresse en 24 heures, 5 par adresse IP en 15 minutes. Au-delà, rien n'est envoyé. L'écran affiche le même message dans tous les cas.

## Effacement des données d'une personne

Une personne peut demander l'effacement de ses données. Un administrateur le fait depuis Administration → « Données personnelles ».

```mermaid
sequenceDiagram
  autonumber
  actor Ad as Administrateur
  participant S as Serveur
  participant B as Base

  Ad->>S: Saisit l'email de la personne
  S->>S: Vérifie le rôle administrateur
  S->>B: chercher_demandes_demandeur
  B-->>S: Demandes dont l'email est exactement celui-ci
  S-->>Ad: Liste à vérifier
  Ad->>S: Confirme l'effacement de cette liste
  S->>S: Vérifie à nouveau le rôle administrateur
  S->>B: effacer_demandeur avec l'email et la liste vue
  B->>B: Vérifie le rôle, verrouille les demandes de cet email
  B->>B: La liste est-elle encore la même ?
  alt La liste a changé
    B-->>S: Erreur DEMANDES_CHANGEES, rien n'est effacé
    S-->>Ad: Vérifiez la liste avant d'effacer
  else Liste identique
    B->>B: Inscrit les références au registre des effacements
    B->>B: Supprime les demandes, leur historique et leurs notes
    B->>B: Écrit une ligne au journal avec le nombre seulement
    B-->>S: Nombre de demandes effacées
    S-->>Ad: Confirmation
  end
```

Règles à connaître :

- **Tout ou rien.** L'effacement porte sur toutes les demandes de l'email, dans une seule opération. Si une demande de cette personne est arrivée entre la recherche et la confirmation, rien n'est effacé et l'administrateur revoit la liste.
- **Définitif.** L'historique et les notes partent avec la demande. Il n'y a pas de corbeille.
- **Le journal ne cite pas la personne.** Il garde l'événement `demandeur_efface`, le nombre de demandes et le nom de l'administrateur. Ni l'email, ni le nom, ni les références.
- **Le registre des effacements** garde seulement les références et la date. Il sert après la restauration d'une sauvegarde : la fonction `rejouer_effacements` supprime à nouveau ces demandes. Voir [restauration.md](../exploitation/restauration.md).
- **Limite : recherche par email exact.** Une demande saisie avec un téléphone seul n'est pas retrouvée par cet écran. Voir le [registre RGPD](../registre-rgpd.md#écarts-connus-à-corriger).
- **Limite : les sauvegardes.** Les sauvegardes faites avant l'effacement contiennent encore les données, jusqu'à leur suppression automatique au bout de 30 jours.

La suppression des demandes expirées (`purger_expirees`) suit le même schéma : la base compare le nombre de demandes expirées au nombre affiché à l'écran, et refuse s'il a changé (`EXPIREES_CHANGEES`). Elle est lancée à la main par un administrateur. Aucune suppression automatique n'est en place.

## Exceptions

Une exception est un refus prévu. La fonction SQL renvoie un code, et l'application affiche le message qui lui correspond. Les messages sont dans [`lib/erreurs.ts`](../../lib/erreurs.ts). Un test automatique vérifie que chaque code levé par la base a bien son message.

La base lève 23 codes. Ils sont regroupés ici par famille.

### Droits

| Code | Message affiché | Levé quand |
|---|---|---|
| `DROIT_INSUFFISANT` | Vous n'avez pas le droit de faire cette action. | La personne n'est pas un membre actif, ou pas un administrateur actif pour une action d'administration. Un collaborateur libère une demande dont il n'est pas responsable. Un compte désactivé tente de s'activer |

### Données saisies

| Code | Message affiché | Levé quand |
|---|---|---|
| `DONNEES_INVALIDES` | Certaines informations ne sont pas valides. Vérifiez le formulaire. | Un champ est vide, trop long ou mal formé. Une valeur est hors de sa liste (priorité, rôle, canal, type de journal). Un identifiant de compte ou de catégorie est inconnu. Il n'y a aucune demande expirée à supprimer |
| `CATEGORIE_INVALIDE` | Choisissez une catégorie dans la liste. | La catégorie est inconnue ou inactive (dépôt, saisie, changement de catégorie) |
| `CONSENTEMENT_REQUIS` | Cochez cette case pour envoyer votre demande. | Dépôt public sans la case d'information cochée |
| `COORDONNEES_REQUISES` | Indiquez au moins un email ou un téléphone. | Saisie par l'équipe sans email ni téléphone |

### Dépôt public

| Code | Message affiché | Levé quand |
|---|---|---|
| `TROP_D_ENVOIS` | Trop d'envois depuis votre connexion. Réessayez dans quelques minutes. | Déjà 5 envois acceptés en 10 minutes depuis la même adresse IP |

### Traitement d'une demande

| Code | Message affiché | Levé quand |
|---|---|---|
| `DEMANDE_INTROUVABLE` | Demande introuvable. Elle a peut-être été effacée. | L'identifiant de la demande n'existe pas ou plus |
| `DEJA_PRISE` | Déjà prise en charge par [nom]. À défaut du nom : Déjà prise en charge par un autre membre de l'équipe. | Prise en charge d'une demande déjà En cours pour un autre membre |
| `PASSAGE_INTERDIT` | Ce changement de statut n'est pas autorisé. | Le passage demandé n'est pas dans le schéma des états : prendre en charge ou attribuer une demande Traitée, classer sans suite une demande qui n'est pas Nouvelle, libérer une demande qui n'est pas En cours, tout autre changement de statut |
| `MEMBRE_INVALIDE` | Ce membre n'est pas actif. | Attribution à un compte inconnu, invité ou désactivé |

### Connexion

| Code | Message affiché | Levé quand |
|---|---|---|
| `CONNEXION_BLOQUEE` | Trop de tentatives. Réessayez dans 15 minutes. | 5 échecs de suite en 15 minutes pour le même email ou la même adresse IP, ou blocage encore en cours |

### Comptes

| Code | Message affiché | Levé quand |
|---|---|---|
| `EMAIL_DEJA_UTILISE` | Cette adresse email est déjà utilisée par un autre membre. | Invitation avec une adresse déjà prise |
| `COMPTE_DESACTIVE` | Cette adresse appartient à un compte désactivé. | Invitation avec l'adresse d'un compte désactivé. L'écran propose de le réactiver |
| `MEMBRE_EXISTANT` | Ce compte est déjà membre de l'équipe. | Création d'une fiche de membre qui existe déjà |
| `PROPRE_COMPTE` | Vous ne pouvez ni désactiver votre propre compte ni changer votre propre rôle. | Un administrateur agit sur son propre compte |
| `DERNIER_ADMIN` | Il doit rester au moins un administrateur actif. | Désactiver ou rétrograder le dernier administrateur actif |
| `ETAT_COMPTE_INVALIDE` | Cette action n'est pas possible pour l'état actuel de ce compte. | Désactiver un compte qui n'est pas actif, réactiver un compte qui n'est pas désactivé, renvoyer ou annuler une invitation déjà acceptée, générer un lien de mot de passe pour un compte qui n'est pas actif |

### Catégories

| Code | Message affiché | Levé quand |
|---|---|---|
| `NOM_CATEGORIE_PRIS` | Ce nom est déjà pris. Si la catégorie existante est désactivée : Une catégorie désactivée porte déjà ce nom : réactivez-la. | Ajout ou renommage avec un nom déjà utilisé |
| `DERNIERE_CATEGORIE` | Il doit rester au moins une catégorie active. | Désactivation de la dernière catégorie active |
| `ETAT_CATEGORIE_INVALIDE` | Cette action n'est pas possible pour l'état actuel de cette catégorie. | Désactiver une catégorie déjà inactive, ou réactiver une catégorie déjà active |

### Données personnelles

| Code | Message affiché | Levé quand |
|---|---|---|
| `DEMANDES_CHANGEES` | La liste a changé depuis votre recherche. Vérifiez-la avant d'effacer. | Les demandes de cet email ne sont plus celles vues à l'écran. Rien n'est effacé |
| `EXPIREES_CHANGEES` | Le nombre de demandes expirées a changé. Vérifiez-le avant de supprimer. | Le nombre de demandes expirées n'est plus celui affiché. Rien n'est supprimé |

### Email de confirmation

| Code | Message affiché | Levé quand |
|---|---|---|
| `EMAIL_DEJA_NOTE` | Le résultat de l'email de confirmation est déjà noté. | Le résultat de l'email a déjà été noté. Ce message n'est jamais montré au demandeur : le refus est seulement tracé côté serveur |

### Refus décidés par l'application, sans passer par la base

| Code | Message affiché | Quand |
|---|---|---|
| `CONNEXION_REFUSEE` | Email ou mot de passe incorrect. | Mauvais mot de passe, email inconnu, compte invité ou désactivé |
| `ENVOI_IMPOSSIBLE` | Votre demande n'a pas pu être envoyée. Réessayez plus tard. | Champ piège rempli |
| `ACCES_REFUSE` | Vous n'avez pas accès à cette page. | Action d'administration tentée par un compte qui n'est pas administrateur |
| `LIEN_INVALIDE` | Ce lien n'est plus valable. Contactez votre administrateur. | Lien d'invitation invalide, expiré ou déjà utilisé |
| `LIEN_REINITIALISATION_INVALIDE` | Ce lien n'est plus valable. | Lien de mot de passe invalide, expiré, déjà utilisé ou remplacé |
| `ADRESSE_SITE_MANQUANTE` | L'adresse du site n'est pas configurée (NEXT_PUBLIC_SITE_URL) : aucune invitation n'a été créée. | Réglage manquant sur le serveur. Aucun lien faux n'est fabriqué |
| `ERREUR_INATTENDUE` | Le serveur ne répond pas. Vos informations sont conservées : réessayez dans un instant. | Toute erreur qui n'est pas prévue : panne, réponse illisible, refus d'un déclencheur de la base. Elle est signalée à l'outil de suivi des erreurs (Sentry), sans donnée personnelle |

## Seuils et durées appliqués par la base

Ces valeurs sont écrites dans les fonctions SQL. Ce ne sont pas des engagements de délai : ce sont des règles automatiques.

| Règle | Valeur | Où |
|---|---|---|
| Envois du formulaire public | 5 en 10 minutes par adresse IP | `deposer_demande` |
| Empreintes d'adresse IP du formulaire | Effacées après 1 heure, au dépôt suivant | `deposer_demande` |
| Page de confirmation | Lisible 24 heures après le dépôt | `lire_confirmation` |
| Blocage de connexion | 5 échecs de suite en 15 minutes, blocage de 15 minutes | `commencer_connexion`, `terminer_connexion` |
| Tentatives de connexion | Effacées après 1 jour, à la tentative suivante | `commencer_connexion` |
| Mot de passe oublié | 1 demande par adresse en 60 secondes, 5 en 24 heures, 5 par adresse IP en 15 minutes | `demander_reinitialisation` |
| Expiration d'une demande | Traitée depuis plus de 6 à 60 mois selon le réglage, 24 par défaut | `compter_expirees`, `purger_expirees` |

Limite : les empreintes et les tentatives ne sont effacées qu'au passage d'un nouveau dépôt ou d'une nouvelle connexion. Le nettoyage de nuit prévu (`purger_technique`) n'est pas en place, et le journal n'est jamais purgé. Voir [maintenance.md](../exploitation/maintenance.md#nettoyage-nocturne-purger_technique).

## Délais (SLA)

Un SLA est un délai sur lequel on s'engage. Deux sources en fixent dans ce projet : la fiche de support et le PRD (le document des besoins).

### Délais du support interne

Source : [support.md](../support.md). Ces délais concernent l'aide apportée à l'équipe quand elle a un problème avec l'application. Ce sont des délais de première réponse, comptés en heures et jours ouvrés (du lundi au vendredi, hors jours fériés, aux heures de bureau).

| Niveau | Qui répond | Type de problème | Délai de première réponse |
|---|---|---|---|
| 1 | L'administrateur | Tous : question d'usage, mot de passe oublié, compte à créer, compte bloqué, compte à désactiver | Sous 1 jour ouvré |
| 2 | Le responsable technique | Panne ou faille : application qui ne s'ouvre plus, perte de données, accès interdit réussi, fuite d'un secret | Sous 2 heures ouvrées |
| 2 | Le responsable technique | Erreur sans blocage : message « Le serveur ne répond pas » sur une page, email non parti, tâche automatique en échec | Sous 2 jours ouvrés |

Il n'y a pas d'astreinte. Le soir, le week-end et les jours fériés, aucun délai n'est garanti.

### Délai de prise en charge d'une demande

Source : indicateur SM-6 du [PRD](../../_bmad-output/planning-artifacts/prds/prd-coursenia-2026-11-03/prd.md), section 10.

| Indicateur | Cible | Mesure prévue par le PRD |
|---|---|---|
| SM-6 : plus d'oubli | Aucune demande Nouvelle ne reste sans responsable plus de 2 jours ouvrés pendant le pilote | Compteur du tableau de bord relevé chaque jour du pilote |

C'est le seul délai écrit qui porte sur le traitement des demandes des clients. Aucun délai de réponse au client, ni de résolution, n'est fixé dans le PRD ni dans la documentation.

### Ce que l'application mesure, et ce qu'elle ne mesure pas

| Point | État |
|---|---|
| Nombre de demandes Nouvelle sans responsable | En place : carte « À prendre en charge » du tableau de bord, et compteur dans le menu. Lu à chaque chargement de page |
| Date de dépôt de chaque demande | En place : colonne `cree_le`, affichée dans la liste |
| Âge d'une demande sans responsable | Non mesuré. L'application ne calcule pas depuis combien de temps une demande attend |
| Jours ouvrés | Non gérés. L'application ne connaît ni les week-ends ni les jours fériés |
| Alerte quand le délai de 2 jours ouvrés est dépassé | Pas en place. Aucun email, aucune notification, aucune couleur d'alerte |
| Suivi des délais du support | Pas en place. Les demandes de support passent par email, téléphone ou de vive voix, hors de l'application |
| Relevé de SM-6 | Non fait. Le pilote n'a pas eu lieu : l'application n'a pas d'équipe réelle |

En clair : le délai de 2 jours ouvrés est un objectif à relever à la main sur le tableau de bord. L'application donne le nombre de demandes en attente, pas leur retard.
