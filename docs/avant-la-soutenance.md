# Avant la soutenance : ce qui reste à faire, pas à pas

Six actions que seul le porteur du projet peut faire. Elles sont classées par gain attendu. Les quatre premières changent l'état d'un livrable ; les deux dernières évitent une mauvaise surprise le jour même.

Après chaque action, le document à mettre à jour est indiqué. Une action faite mais non écrite ne compte pas pour le jury.

| N° | Action | Durée | Livrable concerné |
|---|---|---|---|
| 1 | Tests utilisateurs : trois personnes visées, une au minimum | 2 à 3 h | Bloc 1 : compte rendu de tests |
| 2 | Double authentification des comptes techniques | 15 à 30 min | Bloc 4 : sécurité d'accès |
| 3 | Agent : réimporter, rejouer, chronométrer (fait en partie le 07/12) | 1 h | Bloc 7 : évaluation et garde-fous |
| 4 | Restauration réelle et exercice de panne | Une demi-journée | Bloc 4 : continuité testée |
| 5 | Ménage en production | 30 min | Blocs 3 et 4 |
| 6 | Répétition et plan de secours | 2 h | Présentation |

## 1. Trois tests utilisateurs

Le protocole complet est dans [tests-utilisateurs.md](tests-utilisateurs.md). La feuille à remplir pendant chaque séance, avec le message pour trouver des testeurs, est dans [tests-utilisateurs-feuille.md](tests-utilisateurs-feuille.md).

- [ ] Trouver 3 personnes qui n'ont pas participé au projet (une au minimum, si trois ne sont pas possibles). 20 minutes chacune.
- [ ] Préparer l'environnement de développement : `npm run donnees:remplir`, un compte « collaborateur » de test, la demande de « M. Dupont-Aïdi » présente dans la liste.
- [ ] Dérouler les 4 scénarios. Lire la consigne, puis se taire. Chronométrer les scénarios 1 et 3.
- [ ] Poser les trois questions de fin.
- [ ] Remplir les tableaux « Résultats », « Observations » et « Ajustements décidés ». Écrire la date des séances et retirer la phrase « les tests ne sont pas encore faits ».
- [ ] Choisir 2 ou 3 ajustements. Pour chacun : ce qui change, ou pourquoi rien ne change.

À mettre à jour ensuite : la ligne ❌ de [dossier-jury.md](dossier-jury.md), et la carte « Limite » de la diapositive « Des parcours aux écrans ».

## 2. Double authentification des comptes techniques

- [ ] Sur chacun des comptes listés dans [matrice-des-droits.md](matrice-des-droits.md#mfa-des-comptes-techniques), ouvrir les réglages de sécurité et activer la double authentification si elle ne l'est pas.
- [ ] Ranger les codes de secours ailleurs que sur le PC.
- [ ] Remplir le tableau : « Activée », la méthode (application, clé, SMS) et la date. Laisser « Non disponible » si le service ne la propose pas sur l'offre utilisée.

Ne jamais écrire un code ni un secret dans le dépôt : il est public.

## 3. Agent : réimporter, rejouer, chronométrer

Fait le 07/12/2026 : l'annonce « je suis une IA » est publiée dans N8N, les 11 scénarios du script ont été joués trois fois, les temps sont dans le [rapport d'évaluation](../n8n/agent/rapport-evaluation.md#latence).

- [x] Publier dans N8N l'accueil, le titre et les instructions qui annoncent une IA.
- [x] Lancer `node n8n/agent/tester-agent.mjs` trois fois et noter médiane et 95e centile.
- [ ] Refaire les captures d'écran de l'onglet *Executions* : N8N efface les exécutions après 14 jours.
- [ ] Demander à une autre personne d'écrire 10 questions qu'un client poserait, sans lui montrer la base de connaissances. Les jouer, noter les réponses fausses ou inventées.
- [ ] Relever dans la console du fournisseur du modèle le coût réel de la journée, et y fixer un plafond mensuel.
- [ ] **La veille de la soutenance** : dans N8N, *Credentials* → *Google Sheets account* → *Switch account*, et refaire l'autorisation Google. Elle peut expirer sans prévenir ; le bandeau vert « Account connected » ne prouve rien. Puis lancer `node n8n/agent/tester-agent.mjs 1` et vérifier qu'aucune alerte d'erreur n'arrive.
- [ ] Pour la démonstration : ouvrir Telegram **sur le PC**. Le bouton « Approuver » ne fonctionne pas depuis un téléphone.

À mettre à jour ensuite : la section « Limites » du [rapport d'évaluation](../n8n/agent/rapport-evaluation.md) et le [plan de tests de l'agent](../n8n/agent/plan-de-tests.md).

Si une réponse est fausse, l'écrire telle quelle. Un 12 sur 13 expliqué vaut mieux qu'un 13 sur 13 non rejoué.

## 4. Restauration réelle et exercice de panne

**Restauration réelle.** La procédure est dans [restauration.md](exploitation/restauration.md#vraie-restauration-en-production).

- [ ] Vérifier d'abord que l'offre gratuite de l'hébergeur de la base autorise un projet de plus.
- [ ] Lancer un chronomètre au début. Noter l'heure de chaque étape.
- [ ] Dérouler la procédure dans un **nouveau** projet, sans toucher à la production actuelle. Ne pas y rebrancher le site public : le but est de mesurer, pas de basculer.
- [ ] Vérifier : nombre de demandes, de notes, d'historiques et de comptes ; rejeu des effacements ; compteur des références.
- [ ] Supprimer le projet d'essai à la fin.
- [ ] Écrire le procès-verbal dans [restauration.md](exploitation/restauration.md#restauration-réelle-en-production) : date, sauvegarde utilisée, durée de chaque étape, durée totale, écarts avec la procédure.

**Exercice de panne.** La fiche est dans [indisponibilite.md](exploitation/indisponibilite.md#exercice-de-panne-simulée).

- [ ] Donner la fiche à une autre personne, sans explication. Annoncer : « l'application ne répond plus ».
- [ ] Observer : trouve-t-elle quoi faire, qui prévenir, comment noter les demandes ? Noter chaque hésitation.
- [ ] Corriger la fiche là où elle a bloqué.
- [ ] Si cette personne accepte, la nommer suppléante et lui confier une copie scellée de la phrase des sauvegardes.

À mettre à jour ensuite : le tableau « Ce qui a été testé » et les objectifs de reprise de [continuite.md](exploitation/continuite.md), puis la diapositive « Ce qui est prouvé par un essai ». Le temps mesuré remplace « 1 jour ouvré (non mesuré) ».

La tâche « Restauration de test », prévue chaque mois, a été relancée le 07/12/2026 : réussie après une correction ([procès-verbal](exploitation/restauration.md#restauration-de-test-du-07122026--échec-puis-réussite)).

## 5. Ménage en production

- [ ] Effacer les demandes de contrôle restées en production, par l'écran d'effacement (écart noté dans le [registre RGPD](registre-rgpd.md#écarts-connus-à-corriger)).
- [ ] Provoquer l'erreur de test depuis la production (page `/equipe/admin/test-erreur`, voir [deploiement.md](exploitation/deploiement.md)) et vérifier qu'elle arrive dans l'outil de suivi des erreurs. Noter la date et le délai dans [tableau-de-bord.md](exploitation/tableau-de-bord.md).
- [ ] Regarder dans l'hébergeur du site que les dernières constructions marquées `[skip netlify]` sont bien « Skipped », et relever le compteur de crédits.
- [ ] Ouvrir sur GitHub les documents de `docs/conception/` et vérifier que chaque diagramme s'affiche.

## 6. Répétition et plan de secours

- [x] Durée confirmée le 09/12/2026 : 30 minutes d'oral, puis 30 minutes de questions.
- [ ] Répéter la présentation entière avec un chronomètre, en suivant le [déroulé minuté](deroule-soutenance.md) : 25 min 30 prévues sur 30, démonstrations comprises. Répéter à voix haute les quatre idées des [fiches de révision](fiches-de-revision.md).
- [ ] Répéter les trois démonstrations dans l'ordre : l'application, le workflow N8N, l'agent.
- [ ] **Enregistrer une vidéo de chaque démonstration.** N8N tourne sur un PC : si le réseau, Docker ou un service extérieur lâche pendant la soutenance, la vidéo remplace la démonstration.
- [ ] Préparer avant d'entrer : N8N lancé, les onglets ouverts, une demande déjà déposée, le compte de démonstration connecté.
- [ ] Relire [exemples-usage-ia.md](exemples-usage-ia.md) : c'est la réponse à « comment maîtrisez-vous un code écrit par une IA ? ».
- [ ] Préparer une réponse courte aux dix questions ci-dessous, et relire [questions-jury.md](questions-jury.md) : dix questions plus dures, avec une réponse rédigée.
- [ ] Ouvrir le site public deux minutes avant la démonstration. Mesuré le 07/12/2026 : la première page met environ 7 secondes après une période sans visite, puis moins d'une seconde.

### Dix questions à préparer

| Question probable | Où est la réponse |
|---|---|
| Sur quoi repose votre conception, sans tests utilisateurs ? | [tests-utilisateurs.md](tests-utilisateurs.md), une fois rempli |
| Le référentiel demande SSO et MFA. Qu'avez-vous ? | [matrice-des-droits.md](matrice-des-droits.md) |
| Combien de temps pour remonter la production, et qui le fait sans vous ? | [continuite.md](exploitation/continuite.md) |
| Application, N8N, agent : un produit ou trois exercices ? | [specifications-integration.md](conception/specifications-integration.md) ; [roadmap](business-case.md#roadmap) |
| 13 scénarios écrits par vous : que valent-ils ? | [rapport-evaluation.md](../n8n/agent/rapport-evaluation.md), section « Limites » |
| Votre agent est-il conforme ? | [garde-fous.md](../n8n/agent/garde-fous.md) |
| Maîtrisez-vous un code écrit par une IA ? | [exemples-usage-ia.md](exemples-usage-ia.md) |
| Quelle version tourne en production ? | [compte-rendu-mise-en-production.md](exploitation/compte-rendu-mise-en-production.md) |
| Votre business case perd de l'argent à 50 demandes par semaine | [business-case.md](business-case.md) |
| Pourquoi ce site est-il en ligne avec 14 écarts RGPD encore ouverts sur 16 ? | [registre-rgpd.md](registre-rgpd.md), statut de démonstrateur |
