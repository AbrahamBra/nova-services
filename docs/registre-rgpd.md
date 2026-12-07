# Registre des traitements de données personnelles

Version synthétique du registre demandé par l'article 30 du RGPD. Il liste chaque traitement, sa raison, sa base légale, les destinataires et les durées. Le détail technique est dans [protection-des-donnees.md](protection-des-donnees.md).

- **Responsable du traitement** : Nova Services (entreprise fictive de la formation).
- **Contact** : l'email de contact réglé dans les paramètres de l'application.
- **Délégué à la protection des données** : aucun. Une entreprise de cette taille, avec ces traitements, n'y est pas obligée.

> **Les bases légales ci-dessous sont une proposition.** Elles sont à valider par Abraham, et par un juriste avant une vraie mise en production.

## Traitement 1 — Gestion des demandes des clients et prospects

| Rubrique | Contenu |
|---|---|
| Finalité | Recevoir une demande, la traiter et en garder la trace |
| Personnes concernées | Clients et prospects de Nova Services |
| Données | Nom, email, téléphone (facultatif), société, objet et description de la demande, date du consentement |
| Base légale | **Consentement** (article 6.1.a) pour le formulaire public : la personne coche une case, et la date est gardée. **Intérêt légitime** (article 6.1.f) pour une demande reçue par téléphone ou email et saisie par l'équipe : la personne en est informée oralement ou par écrit |
| Destinataires | Les membres actifs de l'équipe Nova |
| Sous-traitants | Supabase (base de données, Irlande) ; Netlify (hébergement du site, transit par les États-Unis) ; Resend (email de confirmation, pas activé en production aujourd'hui) |
| Transfert hors UE | Netlify et Resend, sociétés américaines : clauses contractuelles types, **à confirmer par Abraham** |
| Durée | 2 ans par défaut après le dernier passage à « Traitée » (réglable de 6 à 60 mois), puis suppression |
| Comment la durée est appliquée | Un administrateur lance la suppression des demandes expirées depuis l'écran « Données personnelles ». Ce n'est **pas automatique** |
| Droits des personnes | Effacement : l'administrateur retrouve les demandes par l'email de la personne et les efface, avec notes et historique |

## Traitement 2 — Comptes de l'équipe

| Rubrique | Contenu |
|---|---|
| Finalité | Connexion à l'espace équipe et traçabilité des actions |
| Personnes concernées | Membres de l'équipe Nova |
| Données | Nom, email, rôle, état du compte ; mot de passe, gardé sous forme chiffrée par Supabase et jamais lisible |
| Base légale | **Intérêt légitime** de l'employeur (article 6.1.f) : sécuriser l'outil de travail et savoir qui a fait quoi |
| Destinataires | Les administrateurs ; les autres membres ne voient que le nom et l'état |
| Sous-traitants | Supabase (Irlande) |
| Durée | Tant que le compte existe. Le nom reste dans les historiques après la désactivation |

## Traitement 3 — Sécurité et journal

| Rubrique | Contenu |
|---|---|
| Finalité | Bloquer les envois en masse et les essais répétés de mots de passe ; garder une trace des actions d'administration |
| Personnes concernées | Visiteurs du formulaire, membres de l'équipe |
| Données | Empreinte de l'adresse IP et de l'email (codes qu'on ne peut pas retransformer en adresse) ; journal des actions d'administration, sans donnée des demandeurs |
| Base légale | **Intérêt légitime** (article 6.1.f) : sécurité du service, demandée aussi par l'article 32 |
| Destinataires | Les administrateurs (journal) |
| Durée prévue | Empreintes d'IP : 1 heure. Tentatives de connexion : 1 jour. Journal : 1 an |
| Comment la durée est appliquée | **Pas encore appliquée automatiquement** : le nettoyage nocturne (`purger_technique`) n'est pas construit. Voir les écarts plus bas |

## Traitement 4 — Sauvegardes

| Rubrique | Contenu |
|---|---|
| Finalité | Pouvoir restaurer la base après une perte de données |
| Données | Copie complète de la base : traitements 1 à 3 |
| Base légale | **Intérêt légitime** (article 6.1.f) et obligation de sécurité (article 32) |
| Sous-traitants | GitHub, qui ne garde que des fichiers chiffrés |
| Transfert hors UE | Possible (GitHub, société américaine) : fichiers illisibles sans la phrase secrète ; clauses contractuelles types, **à confirmer par Abraham** |
| Durée | 30 jours, appliquée automatiquement par GitHub |
| Effacement | Une demande effacée disparaît des sauvegardes en 30 jours. Si une sauvegarde plus ancienne est restaurée, l'effacement est refait (`rejouer_effacements`) |

## Traitement 5 — Suivi des erreurs

| Rubrique | Contenu |
|---|---|
| Finalité | Détecter et corriger les erreurs de l'application |
| Données | **Aucune donnée personnelle** : le code retire noms, emails, téléphones, textes de formulaire et adresses IP avant l'envoi |
| Sous-traitants | Sentry, région Union européenne (Allemagne) |

## Traitement 6 — Automatisation N8N et agent IA Nova (démonstration)

Ce traitement tourne **sur le PC d'Abraham seulement**, avec des données fictives. Il n'est pas ouvert au public. Les lignes ci-dessous décrivent ce qu'il faudrait déclarer avant de l'ouvrir.

| Rubrique | Contenu |
|---|---|
| Finalité | Classer une nouvelle demande, l'enregistrer, prévenir le service concerné ; répondre aux questions courantes et transmettre une demande de rappel |
| Personnes concernées | Clients et prospects qui écrivent à l'agent ou envoient une demande |
| Données | Nom, email, message ; pour l'agent : le contenu de la conversation |
| Base légale | À fixer avant ouverture. Proposition : consentement, recueilli avant la première question de l'agent |
| Sous-traitants | Anthropic (modèle Claude) ; Google (feuille de suivi) ; Resend (email au service) ; Telegram (validation par l'équipe : nom, email et objet de la demande) |
| Transfert hors UE | Oui pour les quatre : **à encadrer et à mentionner dans l'information des personnes avant toute ouverture** |
| Minimisation | Le workflow des demandes n'envoie au modèle que le message, ni le nom ni l'email. L'agent ne demande jamais de mot de passe ni de coordonnées bancaires |
| Durée | Exécutions N8N : 14 jours, appliquée automatiquement. Feuille Google : pas de durée fixée, **à décider** |

## Mesures de sécurité communes

- Accès par rôle, vérifié dans la base : [matrice-des-droits.md](matrice-des-droits.md).
- Aucun secret dans le dépôt, recherche automatique à chaque fusion : [securite.md](securite.md).
- Base de données en Irlande, sauvegardes chiffrées, HTTPS partout.
- Données de test uniquement fictives ; la production n'en reçoit jamais.
- Journal des actions d'administration, en ajout seulement.

## Écarts connus, à corriger

| Écart | Conséquence | Correction prévue |
|---|---|---|
| Le nettoyage nocturne `purger_technique` n'existe pas | Les empreintes d'IP, les tentatives de connexion et le journal sont gardés plus longtemps qu'annoncé | Le construire et le brancher sur la tâche nocturne ([roadmap](business-case.md#roadmap)) |
| La suppression des demandes expirées est manuelle | Si l'administrateur oublie, des demandes sont gardées au-delà de la durée réglée | Rappel tous les 3 mois, avec la revue des droits ; automatisation plus tard |
| Les accords de traitement des données de Netlify, Resend et GitHub ne sont pas vérifiés | Transferts hors UE non confirmés | À vérifier par Abraham avant une vraie mise en production |
| Les fonctions du serveur Netlify tournent aux États-Unis sur l'offre gratuite | Le contenu des formulaires y transite | Offre payante avec région européenne, ou autre hébergeur, en vraie production |
| Aucune durée de conservation pour la feuille Google de N8N | Données gardées sans limite | À décider avant ouverture |

## Registre des violations de données

La procédure à suivre est dans [securite.md](securite.md#violation-de-données-personnelles). Chaque violation est notée ici, même si la CNIL n'est pas prévenue. On n'écrit jamais de donnée personnelle dans ce tableau : le dépôt est public.

| Date | Faits | Données concernées | Conséquences | Mesures prises | CNIL prévenue ? |
|---|---|---|---|---|---|
| — | Aucune violation notée à ce jour (à confirmer par Abraham) | | | | |
