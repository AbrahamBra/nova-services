# Veille stratégique : les outils de Nova Services face au marché

Relevé fait **le 14/12/2026**, sur les sites officiels des éditeurs, avec l'aide d'un assistant IA.

Au départ du projet, le 03/11/2026, il n'y a pas eu de comparatif : l'architecture a été proposée par l'IA et validée sur deux critères, des règles de sécurité au plus près des données et des offres gratuites. Cette veille vérifie ces choix après coup.

## Ce qu'elle conclut

| Brique | Utilisé | Comparé à | Conclusion |
|---|---|---|---|
| Base de données | Supabase | Firebase, Airtable | **Confirmé** : données dans l'UE, droits par ligne écrits en SQL, un standard |
| Automatisation | N8N | Make, Zapier | **Confirmé, de peu** : un point d'avance sur Make. La validation humaine avant une action de l'IA fait la différence |
| Application | Next.js, écrit avec l'IA | WeWeb, Bubble | Le sujet demandait du code assisté par l'IA. Sans cette contrainte, WeWeb serait mieux noté : l'équipe pourrait modifier les écrans sans développeur |
| Modèle d'IA | Claude Haiku | Mistral, OpenAI | **À revoir** : Mistral documente un point d'accès européen. Il reste à l'évaluer sur les 13 scénarios de l'agent avant d'en changer |

## Les critères

Chaque outil est noté de 1 (faible) à 3 (bon) : fonctionnalités, coût, intégrations, évolutivité, RGPD, autonomie sans code. Les deux derniers comptent double. Total sur 24.

## Le relevé

| Outil | Note | Place dans Nova Services | Prix relevé | Hébergement et RGPD | Source |
|---|---|---|---|---|---|
| WeWeb | 20 | Comparé | Offre gratuite ; Essential 20 $/mois, facturé à l'année, plus l'hébergement de chaque application, à partir de 13 $/mois | Région Europe au choix à l'installation, non modifiable ensuite | [site de l'éditeur](https://pricing.weweb.io/) |
| Bubble | 15 | Comparé | Starter 32 $/mois, facturé à l'année | Hébergement partagé aux États-Unis ; choix de la région réservé à Enterprise | [site de l'éditeur](https://manual.bubble.io/help-guides/optimizing-an-application/hosting-and-scaling/how-bubble-hosting-works.md) |
| Next.js, code généré avec l'IA | 18 | **Utilisé**, demandé par le sujet | Gratuit hors hébergement | Dépend de l'hébergeur choisi | expérience du projet |
| Supabase | 21 | **Utilisé**, confirmé | Offre gratuite (500 Mo) ; Pro 25 $/mois | Régions de l'UE au choix : Irlande, Francfort, Paris… | [site de l'éditeur](https://supabase.com/docs/guides/database/postgres/row-level-security) |
| Airtable | 16 | Comparé | Gratuit jusqu'à 1 000 lignes par base ; Team 20 $/mois par personne, facturé à l'année | Données en Europe : offre Enterprise Scale seulement | [site de l'éditeur](https://support.airtable.com/docs/data-residency-at-airtable) |
| Firebase (Firestore) | 18 | Comparé | Offre gratuite, puis paiement à l'usage | Régions de l'UE au choix | [site de l'éditeur](https://firebase.google.com/docs/firestore/security/get-started) |
| n8n | 21 | **Utilisé**, confirmé de peu | Gratuit si on l'héberge soi-même ; Starter 20 €/mois, facturé à l'année | Offre hébergée : données à Francfort | [site de l'éditeur](https://docs.n8n.io/build/integrate-ai/ai-examples/human-in-the-loop-for-tools.md) |
| Make | 20 | Comparé | Gratuit : 1 000 crédits/mois ; Core 11 $/mois | Zone européenne au choix, mais certaines fonctions d'IA passent par les États-Unis | [site de l'éditeur](https://help.make.com/ai-providers-and-data-zones-in-make.md) |
| Zapier | 16 | Comparé | Gratuit : 100 tâches/mois ; Pro 19,99 $/mois, facturé à l'année | Données stockées aux États-Unis | [site de l'éditeur](https://zapier.com/security-compliance) |
| Mistral | 23 | Comparé | Modèle le moins cher : 0,10 $ par million de jetons, en entrée comme en sortie | Point d'accès européen, 10 % plus cher | [site de l'éditeur](https://docs.mistral.ai/inference/regional-inference) |
| OpenAI | 21 | Comparé | Modèle le moins cher : 0,10 $ en entrée et 0,50 $ en sortie, par million de jetons | Traitement régional annoncé, 10 % plus cher ; liste des régions non trouvée | [site de l'éditeur](https://developers.openai.com/api/docs/pricing) |
| Claude (Anthropic) | 20 | **Utilisé**, à revoir | Haiku : 0,10 $ en entrée et 0,50 $ en sortie, par million de jetons | Pas de traitement limité à l'Europe | [site de l'éditeur](https://platform.claude.com/docs/en/manage-claude/data-residency) |

## Les limites

- Les prix et l'hébergement sont des faits, avec leur source. **Les notes sont un jugement** : d'autres poids donneraient un autre classement.
- Seuls Supabase, N8N, Next.js et Claude ont été réellement utilisés. Les autres sont jugés sur leur documentation.
- « Non trouvé » veut dire : absent des pages lues, pas forcément absent de l'outil.

## La suite

Refaire ce relevé tous les six mois et avant chaque passage à une offre payante. Avant un premier client réel : essayer Mistral sur les 13 scénarios de l'agent.
