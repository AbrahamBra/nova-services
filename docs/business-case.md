# Business case, objectifs et roadmap

Pourquoi ce projet vaut le coût, comment on saura qu'il réussit, et ce qui vient ensuite. Le besoin lui-même est décrit dans le [PRD](../_bmad-output/planning-artifacts/prds/prd-coursenia-2026-11-03/prd.md).

> Nova Services est une entreprise fictive. **Aucun chiffre d'activité réel n'existe.** Les chiffres marqués « hypothèse » servent à montrer le calcul ; ils sont à remplacer par des mesures pendant le pilote.

## Le problème

Chaque semaine, les clients et prospects de Nova Services envoient des demandes par email et par téléphone. Elles sont recopiées à la main dans plusieurs fichiers. Trois conséquences :

- des **oublis** : une demande reste sans réponse ;
- des **doublons** : la même demande est traitée deux fois ;
- **aucune vue d'ensemble** : personne ne sait ce qui attend.

## La réponse

| Brique | Ce qu'elle apporte | État |
|---|---|---|
| Application de gestion des demandes | Un seul endroit pour toutes les demandes, avec responsable, statut et historique | En ligne depuis le 06/11/2026 |
| Workflow N8N | Classe une nouvelle demande, l'enregistre, prévient le bon service | Fonctionne sur le PC d'Abraham |
| Agent IA Nova | Répond aux questions courantes à partir des ressources de l'entreprise et transmet une demande de rappel après validation humaine | Fonctionne sur le PC d'Abraham |

## Coûts

### Aujourd'hui (démonstration)

| Poste | Coût | Source |
|---|---|---|
| Hébergement, base de données, emails, suivi des erreurs, sauvegardes | **0 €** par mois (offres gratuites) | [Architecture, §8](../_bmad-output/planning-artifacts/architecture/architecture-coursenia-2026-11-03/architecture.md) |
| Agent IA | Environ **0,0005 $ par message**, mesuré sur 13 messages | [Plan de tests de l'agent](../n8n/agent/plan-de-tests.md) |
| Construction | Le temps de formation d'Abraham, avec l'assistance de l'IA | Non chiffré |

### En vraie production

| Poste | Coût | Pourquoi |
|---|---|---|
| Nom de domaine | Environ 10 € par an | Sans lui, les emails n'arrivent qu'à l'adresse d'Abraham |
| Supabase Pro | Environ 25 $ par mois | Si la base dépasse 500 Mo, ou pour ne plus dépendre de la tâche de réveil |
| Netlify payant | Non chiffré | Pour ne plus risquer la coupure du site, et pour héberger en Europe |
| Hébergement de N8N | Non chiffré | Aujourd'hui N8N ne tourne que sur un PC |
| Agent IA | Environ 0,50 $ pour 1 000 messages | Coût mesuré, multiplié |
| Maintenance | Non chiffrée | Mises à jour, surveillance, support de niveau 2 |

Le coût technique reste faible. Le vrai coût d'une mise en production est **humain** : un responsable technique et un suppléant.

## Bénéfices attendus

| Bénéfice | Comment le mesurer | Indicateur |
|---|---|---|
| Plus d'oubli | Aucune demande « Nouvelle » sans responsable depuis plus de 2 jours ouvrés | SM-6 |
| Dépôt simple pour le client | Dépôt complet en moins de 2 minutes | SM-1 |
| Demande retrouvée vite | Moins de 30 secondes pour retrouver une demande | SM-3 |
| Moins de recopie | Temps gagné par demande | À mesurer pendant le pilote |
| Réponses immédiates aux questions courantes | Part des questions auxquelles l'agent répond sans conseiller | À mesurer : onglet « Journal agent » |

**Exemple de calcul, avec des hypothèses.** Si Nova Services reçoit 200 demandes par semaine (hypothèse) et que l'application évite 2 minutes de recopie par demande (hypothèse), le gain est de 400 minutes, soit **un peu moins de 7 heures par semaine**. Ces deux chiffres ne sont pas mesurés.

## Risques

| Risque | Gravité | Réponse |
|---|---|---|
| L'équipe continue d'utiliser ses anciens fichiers | Élevée | Pilote avec quelques personnes, saisie interne des appels et des emails, tableau de bord visible à l'ouverture |
| Une seule personne technique | Élevée | Procédures écrites ; suppléant à désigner ([continuite.md](exploitation/continuite.md)) |
| Les offres gratuites coupent le service | Moyenne | Limites documentées ; offres payantes en vraie production |
| Les emails ne partent pas (mode démonstration) | Moyenne | Affiché dans l'application ; un nom de domaine règle le problème |
| Un mot de passe volé suffit pour entrer (pas de double authentification) | Moyenne | Blocage après 5 échecs ; double authentification dans la roadmap |
| L'agent IA invente une réponse | Moyenne | Réponses limitées aux extraits trouvés, source citée, aveu d'ignorance testé |
| Des données partent hors de l'Union européenne | Moyenne | Listé dans le [registre RGPD](registre-rgpd.md) ; à encadrer avant ouverture |

## Objectifs et résultats clés (OKR)

Les résultats clés reprennent les indicateurs SM-1 à SM-6 du PRD.

### Objectif 1 — Plus aucune demande oubliée

| Résultat clé | Cible | État au 07/12/2026 |
|---|---|---|
| Demandes « Nouvelle » sans responsable depuis plus de 2 jours ouvrés (SM-6) | 0 pendant le pilote | À mesurer : pilote pas encore fait |
| Demandes déposées qui apparaissent dans la liste avec leur référence (SM-2) | 100 % | À mesurer : pilote pas encore fait |

### Objectif 2 — Un outil simple pour le client et pour l'équipe

| Résultat clé | Cible | État au 07/12/2026 |
|---|---|---|
| Temps pour déposer une demande (SM-1) | Moins de 2 minutes pour 2 testeurs sur 3 | À mesurer : tests utilisateurs pas encore faits |
| Temps pour retrouver une demande parmi 50 (SM-3) | Moins de 30 secondes | À mesurer : tests utilisateurs pas encore faits |

### Objectif 3 — Un service sûr et qu'on sait remettre en marche

| Résultat clé | Cible | État au 07/12/2026 |
|---|---|---|
| Accès interdits qui réussissent (SM-4) | 0 | ✅ Atteint : les tests de sécurité passent à chaque fusion |
| Retour arrière et restauration joués pour de vrai (SM-5) | Les deux | Retour arrière : ✅ fait le 06/11. Restauration : ✅ dans une base de test le 10/11, ❌ pas encore en production |
| Sauvegardes quotidiennes réussies | 100 % | ✅ 25 sur 25 du 11/11 au 06/12 |

### Objectif 4 — Un agent IA qui répond juste ou qui passe la main

| Résultat clé | Cible | État au 07/12/2026 |
|---|---|---|
| Scénarios de test réussis | 100 % | ✅ 13 sur 13 |
| Réponses inventées sur les scénarios « réponse absente », « hors périmètre » et « manipulation » | 0 | ✅ 0 |
| Coût par message | Moins de 0,001 $ | ✅ Environ 0,0005 $ |
| Action déclenchée sans validation humaine | 0 | ✅ 0 : validation Telegram obligatoire |

## Roadmap

### Fait

| Jalon | Date | Contenu |
|---|---|---|
| Cadrage | 03/11/2026 | PRD, UX, architecture, epics et stories |
| **v1.0.0** | 06/11/2026 | Première mise en ligne : dépôt, liste, détail, traitement des demandes |
| **v1.0.1** | 06/11/2026 | Tableau de bord, invitation des membres ; essai réel de retour arrière |
| Administration | 10/11/2026 | Fin de la gestion des comptes, journal, catégories, paramètres, effacement et suppression des données ; restauration de test réussie |
| Automatisation | 14/11/2026 | Workflow N8N de traitement des nouvelles demandes |
| Agent IA | 07/12/2026 | Agent Nova dans N8N, 13 scénarios réussis |

### À venir, par ordre de priorité

| Étape | Contenu | Condition pour dire « fait » |
|---|---|---|
| 1. Pilote | Tests avec 3 utilisateurs ; mesure de SM-1, SM-2, SM-3 et SM-6 | Compte rendu écrit, ajustements décidés |
| 2. Continuité prouvée | Restauration réelle en production ; exercice de panne simulée ; suppléant désigné | Deux procès-verbaux datés |
| 3. Conformité | Nettoyage nocturne `purger_technique` ; accords de traitement des données vérifiés | Les durées du registre RGPD sont appliquées automatiquement |
| 4. Sécurité renforcée | Double authentification pour les administrateurs | Un administrateur ne peut plus entrer avec son seul mot de passe |
| 5. Vraie production | Nom de domaine, emails réels, hébergement européen | Un vrai client reçoit son email de confirmation |
| 6. Agent en ligne | N8N hébergé, webhook protégé, information RGPD de l'agent | L'agent est joignable par un lien public |
| 7. Plus tard | Suggestion de catégorie par l'IA dans l'application (FR-23), email au demandeur quand sa demande est traitée, pièces jointes | — |
