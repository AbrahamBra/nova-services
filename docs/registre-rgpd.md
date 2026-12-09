# Registre des traitements de données personnelles

Version synthétique du registre demandé par l'article 30 du RGPD. Le détail technique est dans [protection-des-donnees.md](protection-des-donnees.md). Dernière mise à jour : 09/12/2026.

## Statut de l'application

**L'application en ligne est un démonstrateur de formation.** Aucun client réel n'y est dirigé. Sa base contient seulement quelques demandes de contrôle, saisies pendant les essais de mise en ligne et de retour arrière.

Le formulaire est pourtant public. Les écarts listés [plus bas](#écarts-connus-à-corriger) sont donc à lever **avant le premier dépôt d'un vrai client** : c'est la condition d'entrée du pilote réel dans la [roadmap](business-case.md#roadmap).

## Responsable et obligations générales

| Rubrique | Contenu |
|---|---|
| Responsable du traitement | Nova Services (entreprise fictive de la formation) |
| Contact | L'adresse de contact réglée dans les paramètres de l'application, affichée sous le formulaire |
| Délégué à la protection des données | Aucun. L'article 37 l'impose à une autorité publique, ou pour un suivi régulier et systématique à grande échelle, ou pour des données sensibles à grande échelle. Aucun de ces cas ne s'applique |
| Analyse d'impact (article 35) | Non requise pour les traitements 1 à 5 : pas de données sensibles, pas de grande échelle, pas de surveillance. À réévaluer avant d'ouvrir l'agent IA au public |
| Décision automatisée (article 22) | Aucune. La classification par l'IA ne produit aucun effet sur la personne, et toute transmission de l'agent est validée par un humain |
| Cookies | Seulement le cookie de session de l'espace équipe, strictement nécessaire : pas de bandeau requis |

## Traitement 1 — Gestion des demandes des clients et prospects

| Rubrique | Contenu |
|---|---|
| Finalité | Recevoir une demande, la traiter et en garder la trace |
| Personnes concernées | Clients et prospects de Nova Services |
| Données | Nom, email, téléphone (facultatif), société, objet et description de la demande |
| Base légale | **Article 6.1.b** : mesures précontractuelles prises à la demande de la personne (prospect), ou exécution du contrat (client), quel que soit le canal. Pour une question sans lien avec un contrat : **article 6.1.f**, intérêt légitime de Nova Services à répondre à qui la sollicite ; la personne peut s'y opposer (article 21) |
| Pourquoi pas le consentement | C'est la personne qui demande un service. Un consentement exigé pour envoyer le formulaire ne serait pas libre (article 7.4). La case du formulaire vaut prise de connaissance de l'information, pas consentement |
| Destinataires | Les membres actifs de l'équipe Nova |
| Durée | 2 ans par défaut après le dernier passage à « Traitée » (réglable de 6 à 60 mois), puis suppression. Repère : la CNIL admet 3 ans après le dernier contact pour un prospect |
| Comment la durée est appliquée | Un administrateur lance la suppression depuis l'écran « Données personnelles ». Ce n'est **pas automatique** |
| Données sensibles | Le champ libre « description » peut en recevoir. Aucune mention ne demande aujourd'hui de ne pas en écrire |

## Traitement 2 — Comptes de l'équipe

| Rubrique | Contenu |
|---|---|
| Finalité | Connexion à l'espace équipe et traçabilité des actions |
| Personnes concernées | Membres de l'équipe Nova |
| Données | Nom, email, rôle, état du compte ; mot de passe, gardé sous forme d'empreinte (hachage) par Supabase, impossible à relire |
| Base légale | **Article 6.1.f** : intérêt légitime de l'employeur à sécuriser l'outil de travail et à savoir qui a fait quoi |
| Information | Les membres doivent être informés de cette traçabilité avant d'utiliser l'outil. La note est écrite depuis le 09/12/2026 ([note-information-equipe.md](note-information-equipe.md)) ; elle n'est pas encore jointe à l'invitation |
| Destinataires | Les administrateurs ; les autres membres ne voient que le nom et l'état |
| Durée | Tant que le compte existe. Un compte désactivé n'est jamais supprimé, et le nom reste dans les historiques : aucune durée n'est fixée |

## Traitement 3 — Sécurité et journal

| Rubrique | Contenu |
|---|---|
| Finalité | Bloquer les envois en masse et les essais répétés de mots de passe ; garder une trace des actions d'administration |
| Personnes concernées | Visiteurs du formulaire, membres de l'équipe |
| Données | Empreintes de l'adresse IP et de l'email, pour le formulaire, la connexion et le mot de passe oublié. Ce sont des données pseudonymisées, donc encore personnelles. Journal : actions d'administration, connexions bloquées, emails non envoyés ; il contient le nom des membres et parfois la référence d'une demande, jamais le nom ni l'email d'un demandeur |
| Base légale | **Article 6.1.f** : sécurité du service, demandée aussi par l'article 32 |
| Destinataires | Les administrateurs (journal) |
| Durée prévue | Empreintes d'IP du formulaire : 1 heure. Tentatives de connexion et demandes de mot de passe oublié : 1 jour. Journal : 1 an |
| Comment la durée est appliquée | Empreintes et tentatives : effacées à chaque nouveau dépôt ou nouvelle connexion. Sans activité, une ligne peut donc rester plus longtemps. Journal : **aucune suppression aujourd'hui** |

## Traitement 4 — Sauvegardes

| Rubrique | Contenu |
|---|---|
| Finalité | Pouvoir restaurer la base après une perte de données |
| Données | Copie complète de la base : traitements 1 à 3 |
| Base légale | **Article 6.1.f** et obligation de sécurité (article 32) |
| Destinataires | Le responsable technique, seul détenteur de la phrase de déchiffrement |
| Durée | 30 jours, appliquée automatiquement par GitHub |
| Effacement | Une demande effacée disparaît des sauvegardes en 30 jours. Si une sauvegarde plus ancienne est restaurée, l'effacement est refait avec `rejouer_effacements`, après avoir réinjecté à la main le registre des effacements à jour ([restauration.md](exploitation/restauration.md)) |
| Point d'attention | Le dépôt est public : le fichier chiffré est téléchargeable par tout compte GitHub. Seule la phrase le protège |

## Traitement 5 — Suivi des erreurs

| Rubrique | Contenu |
|---|---|
| Finalité | Détecter et corriger les erreurs de l'application |
| Données | Aucune donnée personnelle n'est voulue. Le code supprime l'utilisateur, le contenu des formulaires, les cookies et les adresses IP, et masque les emails et les téléphones dans les messages d'erreur. C'est un objectif tenu par le code, pas une garantie absolue |
| Destinataires | Le responsable technique |

## Traitement 6 — Automatisation N8N et agent IA Nova (démonstration)

Ce traitement tourne **sur le PC du responsable technique seulement**, avec des données fictives. Il n'est pas ouvert au public. Les lignes ci-dessous décrivent ce qu'il faut régler avant de l'ouvrir.

| Rubrique | Contenu |
|---|---|
| Finalité | Classer une nouvelle demande, l'enregistrer dans une feuille de suivi, prévenir le service concerné ; répondre aux questions courantes et transmettre une demande de rappel |
| Personnes concernées | Clients et prospects qui écrivent à l'agent ou envoient une demande |
| Données | Nom, email, message ; pour l'agent : toute la conversation, qui peut contenir des données personnelles |
| Base légale | La même que le traitement 1 : articles 6.1.b et 6.1.f |
| Transparence | La personne doit savoir qu'elle parle à une IA (règlement européen sur l'IA, article 50). Corrigé le 07/12/2026 : l'accueil, le titre et les instructions annoncent une intelligence artificielle ; 3 réponses conformes sur 3 au test ([garde-fous](../n8n/agent/garde-fous.md)) |
| Minimisation | Le workflow des demandes n'envoie au modèle que le message, ni le nom ni l'email. L'agent ne demande jamais de mot de passe ni de coordonnées bancaires |
| Durée | Exécutions N8N : 14 jours, appliquée automatiquement. Feuille Google et messages Telegram : **aucune durée fixée** |
| Effacement | L'écran d'effacement de l'application ne couvre ni la feuille Google, ni Telegram, ni les exécutions N8N : à faire à la main |

## Sous-traitants et transferts hors Union européenne

| Société | Rôle | Données | Lieu | Accord de traitement et garantie de transfert |
|---|---|---|---|---|
| Supabase (États-Unis, hébergé chez AWS) | Base de données et comptes | Traitements 1 à 3 | Irlande | Accord publié, intégré aux conditions d'utilisation ; clauses contractuelles types. Lu en partie |
| Netlify (États-Unis) | Hébergement du site et du serveur | Contenu des formulaires, email et mot de passe à la connexion, adresses IP : en transit, sans stockage | États-Unis sur l'offre gratuite | Accord intégré aux conditions générales ; garantie de transfert non trouvée sur la page lue |
| GitHub (États-Unis) | Sauvegardes chiffrées ; détient l'adresse de la base de production | Traitement 4 | Peut être hors UE | Accord publié ; cadre UE–États-Unis de protection des données et clauses contractuelles types. Lu en partie ; application à un compte gratuit non établie |
| Sentry | Suivi des erreurs | Traitement 5 | Allemagne | Accord publié, **à accepter par une action du client : pas encore fait** ; cadre UE–États-Unis, clauses types en secours |
| Resend (États-Unis) | Emails de confirmation et de mot de passe oublié | Adresse email et texte de l'email | — | **Pas activé en production** : aucun email ne part |
| Anthropic (États-Unis) | Modèle Claude de N8N | Message de la demande ; conversation avec l'agent | États-Unis | Non vérifié ; traitement 6 non ouvert |
| Google (États-Unis) | Feuille de suivi de N8N | Demandes classées ; journal complet des conversations de l'agent | — | Non vérifié ; traitement 6 non ouvert |
| Telegram (hors UE) | Validation et alertes de l'agent | Nom, email, objet de la demande ; texte des messages dans les alertes | Hors UE | Aucune garantie identifiée : **flux à remplacer ou à réduire à la seule référence avant ouverture** |

Relevé du 09/12/2026 sur les pages officielles des quatre sociétés en service (supabase.com/legal/dpa, netlify.com/gdpr-ccpa, la déclaration de confidentialité et l'accord de protection des données de GitHub, sentry.io/legal/dpa). Ce relevé dit que l'accord existe et quelle garantie la société annonce. Il ne vaut pas relecture complète : deux accords n'ont été lus qu'en partie, et aucune page lue ne dit si l'offre gratuite est couverte.

« Non vérifié » veut dire : l'accord de traitement des données (article 28) et la garantie de transfert (décision d'adéquation ou clauses contractuelles types, articles 45 et 46) n'ont pas été relus pour ce projet.

## Information et droits des personnes

**Information donnée aujourd'hui.** Sous le formulaire : à quoi servent les données, combien de temps elles sont gardées, et une adresse pour demander leur effacement. Pour une demande reçue par téléphone ou email : information orale, sans trace.

**Ce qui manque par rapport à l'article 13** : l'identité du responsable, la base légale, les destinataires et sous-traitants, le transfert hors UE, les droits autres que l'effacement, et le droit de réclamation auprès de la CNIL.

| Droit | Comment il est traité aujourd'hui |
|---|---|
| Effacement (article 17) | ✅ Écran « Données personnelles » : l'administrateur retrouve les demandes par l'email exact de la personne et les efface, avec notes et historique |
| Accès (article 15), rectification (16), opposition (21), limitation (18) | Pas d'écran dédié. À traiter à la main par l'administrateur, sous 1 mois (article 12.3), en suivant la fiche [droits-des-personnes.md](droits-des-personnes.md), écrite le 09/12/2026 et pas encore utilisée |

## Mesures de sécurité communes

- Accès par rôle, vérifié dans la base : [matrice-des-droits.md](matrice-des-droits.md).
- Aucun secret dans le dépôt, recherche automatique à chaque fusion : [securite.md](securite.md).
- Base de données en Irlande, sauvegardes chiffrées, HTTPS partout.
- La production ne reçoit ni le jeu d'essai ni les comptes de test. Les tests automatiques refusent de tourner sur elle.
- Historique et journal en ajout seulement.

## Écarts connus, à corriger

Tous sont à lever avant le premier dépôt d'un vrai client. Au 09/12/2026 : 16 écarts listés, 2 corrigés, 14 encore ouverts, dont 2 avancés en partie.

| Écart | Conséquence | Correction prévue |
|---|---|---|
| Le journal n'est jamais purgé | Gardé au-delà de l'année annoncée | Construire le nettoyage nocturne `purger_technique` |
| Empreintes et tentatives effacées seulement au passage | Durée non garantie sans activité | Même nettoyage nocturne |
| La suppression des demandes expirées est manuelle | Un oubli de l'administrateur prolonge la conservation | Rappel avec la revue des droits ; automatisation ensuite |
| Une demande jamais passée à « Traitée » n'expire pas | Demandes « Nouvelle » ou « En cours » gardées sans limite | Étendre la suppression aux demandes sans activité depuis la durée réglée |
| L'effacement cherche par email exact | Une demande saisie avec un téléphone seul est introuvable par cet écran | Ajouter la recherche par téléphone |
| Information de l'article 13 incomplète | Les personnes ne connaissent pas tous leurs droits | Page « Données personnelles » liée sous le formulaire |
| Accords de traitement et garanties de transfert non vérifiés | Sous-traitance et transferts non encadrés | **En partie le 09/12/2026** : existence de l'accord et garantie annoncée relevées pour les quatre sociétés en service (tableau des sous-traitants). Reste à lire les accords en entier, à accepter celui de Sentry et à vérifier qu'ils couvrent les offres gratuites |
| Le serveur Netlify tourne aux États-Unis | Formulaires et mots de passe y transitent | Offre avec région européenne, ou autre hébergeur |
| Aucune durée pour les comptes désactivés | Conservation sans limite | Fixer une durée, par exemple 1 an après le départ |
| Aucune durée pour la feuille Google et Telegram | Conservation sans limite | À fixer avant d'ouvrir l'agent |
| Telegram reçoit des données de clients | Transfert sans garantie | Valider dans l'application, ou n'envoyer que la référence |
| Demandes de contrôle restées en production | Données d'essai dans la base | Les effacer par l'écran d'effacement |
| L'agent ne disait pas qu'il est une IA | La personne pouvait croire qu'elle écrivait à un humain (règlement sur l'IA, article 50) | **Corrigé le 07/12/2026** : accueil, titre et instructions publiés dans N8N ; 3 réponses conformes sur 3 au test |
| Aucune mention sur les données sensibles | Le champ libre peut en recevoir | Une phrase sous le champ « description » |
| Aucune note d'information pour les membres | Ils ne savent pas que leurs actions sont tracées | **Écrite le 09/12/2026** : [note-information-equipe.md](note-information-equipe.md). Reste à la joindre à l'email d'invitation |
| Aucune procédure pour l'accès, la rectification, l'opposition et la limitation | Demande traitée à la main, sans mode d'emploi | **Corrigé le 09/12/2026** : [droits-des-personnes.md](droits-des-personnes.md). La fiche n'a pas encore servi |

## Registre des violations de données

La procédure est dans [securite.md](securite.md#violation-de-données-personnelles). Chaque violation est notée ici, même si la CNIL n'est pas prévenue. On n'écrit jamais de donnée personnelle dans ce tableau : le dépôt est public.

| Date | Faits | Données concernées | Conséquences | Mesures prises | CNIL prévenue ? |
|---|---|---|---|---|---|
| — | Aucune violation enregistrée au 07/12/2026 | | | | |
