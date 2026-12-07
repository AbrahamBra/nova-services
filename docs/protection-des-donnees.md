# Protection des données personnelles

## Ce qui est gardé, pourquoi et combien de temps

| Données | Pourquoi | Durée de conservation | Appliquée automatiquement ? |
|---|---|---|---|
| Demandeurs : nom, email, téléphone, société, contenu de la demande | Traiter la demande | Durée réglée (2 ans par défaut) après le dernier passage à Traitée, puis purge | Non : un administrateur lance la suppression à la main, depuis Administration → « Données personnelles » (bouton « Supprimer les demandes expirées »). Une demande jamais passée à Traitée n'expire pas. |
| Membres de l'équipe : nom, email, rôle | Connexion et traçabilité | Tant que le compte existe ; le nom reste dans les historiques | — |
| Adresse IP des visiteurs (gardée sous forme d'empreinte) | Anti-spam | 1 heure | En partie : les empreintes de plus d'une heure sont effacées à chaque nouveau dépôt. Sans dépôt, elles restent. |
| Tentatives de connexion (empreintes) | Bloquer les essais répétés de mots de passe | 1 jour | En partie : les tentatives de plus d'un jour sont effacées à chaque nouvelle connexion. |
| Journal | Sécurité et suivi | 1 an | Non : aucune suppression aujourd'hui. Le nettoyage nocturne `purger_technique` n'est pas construit. |
| Sauvegardes | Restauration | 30 jours | Oui : GitHub les supprime au bout de 30 jours. |

## Rien d'autre

Rien d'autre n'est collecté : pas de suivi publicitaire, pas d'outil de mesure d'audience. Les adresses IP des visiteurs et les emails des tentatives de connexion ne sont pas gardés tels quels : ils sont transformés en une **empreinte HMAC**, un code calculé avec un secret du serveur, qu'on ne peut pas retransformer en adresse.

## Information des demandeurs

- **Formulaire public** : une phrase sous le formulaire dit à quoi servent les données et combien de temps elles sont gardées ; le demandeur coche une case qui atteste qu'il a lu cette information. Ce n'est pas un consentement : la base légale est dans le [registre](registre-rgpd.md).
- **Demande reçue par téléphone ou email** : le membre de l'équipe qui la saisit informe la personne oralement ou par écrit.

## Droit à l'effacement

Une personne peut demander que ses données soient effacées. L'administrateur retrouve ses demandes par son email et les efface définitivement, avec leur historique et leurs notes. Cela se fait dans Administration → « Données personnelles » : l'administrateur saisit l'email exact de la personne, vérifie la liste des demandes trouvées, puis clique sur « Effacer les demandes ». Limite : une demande saisie avec un téléphone seul n'est pas retrouvée par cet écran. Les écarts connus sont listés dans le [registre RGPD](registre-rgpd.md#écarts-connus-à-corriger).

Les sauvegardes qui contiennent encore ces données disparaissent d'elles-mêmes au bout de 30 jours. Si une sauvegarde plus ancienne que l'effacement est restaurée, l'effacement est refait avec la fonction `rejouer_effacements()` (voir [restauration.md](exploitation/restauration.md)) : elle s'appuie sur le registre `effacements`, qui ne garde que la référence de la demande effacée et la date, aucune donnée de la personne.

## Données de test

Pendant le développement, on n'utilise que des données **fictives**, préfixées « TEST- ». La production n'en reçoit jamais : elle est créée vide, seules les migrations y sont appliquées (jamais `supabase/seed.sql` ni `supabase/essai/`), et les scripts de données d'essai et de comptes de test la refusent. Les tests automatiques refusent de tourner sur la base de production.

## Qui traite les données, et où

| Service | Ce qu'il voit ou garde | Où |
|---|---|---|
| Supabase | La base de données : toutes les données du tableau ci-dessus. | Irlande (région `eu-west-1`, Union européenne), développement comme production. |
| Netlify | Héberge le site ; voit passer les adresses IP des visiteurs et le contenu des formulaires envoyés (il ne garde pas les demandes : elles vont dans Supabase). | Les fonctions du serveur tournent par défaut dans une région des **États-Unis**, non modifiable sur l'offre gratuite : le contenu des formulaires y transite. Société américaine : transfert hors UE encadré par son accord de traitement des données (clauses contractuelles types de la Commission européenne), **non vérifié**. Le site de production n'utilise que la base de production ; les prévisualisations n'utilisent que la base de développement, aux données fictives. |
| Resend | Envoie les emails : voit les adresses email des demandeurs et le texte de l'email de confirmation. | **Pas utilisé en production pour l'instant** (aucune clé saisie : aucun email ne part, la demande reste enregistrée). Utilisé en développement, avec des données fictives. Société américaine : avant de l'activer en production, vérifier son accord de traitement des données (clauses contractuelles types), **non vérifié**. |
| GitHub | Garde les sauvegardes, **chiffrées** et illisibles sans la phrase secrète, pendant 30 jours. Le stockage peut être hors de l'UE. | Société américaine : transfert encadré par son accord de traitement des données (clauses contractuelles types), **non vérifié**. GitHub ne voit que des fichiers chiffrés. |
| Sentry | Suivi des erreurs, réglé pour n'envoyer aucune donnée personnelle (objectif tenu par le code, pas une garantie absolue) : ni utilisateur, ni corps de formulaire, ni cookie, ni en-tête, ni paramètre d'adresse ; emails et téléphones masqués dans les messages ; pas d'enregistrement de session. | Organisation créée en **région UE** (envois vers `ingest.de.sentry.io`, Allemagne) ; enregistrement des adresses IP désactivé pour l'organisation (*Prevent Storing of IP Addresses*). |

## Emails en mode démonstration

Le projet n'a pas de nom de domaine payant. Le service d'envoi d'emails (Resend) n'écrit donc **qu'à l'adresse du responsable technique** (variable `EMAILS_AUTORISES`). Pour toute autre adresse, la demande est bien enregistrée, mais l'email ne part pas et le détail de la demande l'indique. C'est un choix assumé pour la formation (budget 0 €).

Passage en vraie production : vérifier un nom de domaine chez Resend (environ 10 € par an), sans changer le code.
