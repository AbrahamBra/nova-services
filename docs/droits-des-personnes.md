# Répondre à une personne qui exerce ses droits

Fiche d'une page pour l'administrateur. Elle couvre l'accès, la rectification, l'opposition, la limitation et l'effacement (RGPD, articles 15 à 21). Le cadre général est dans le [registre RGPD](registre-rgpd.md#information-et-droits-des-personnes).

**État au 09/12/2026.** Cette fiche est écrite, pas encore utilisée : aucune demande de ce type n'a été reçue, l'application n'ayant pas de client réel. Seul l'effacement a un écran dédié ; les autres droits se traitent à la main, avec les écrans existants.

## Les trois règles

1. **Un mois pour répondre**, à partir de la réception de la demande (article 12.3). Noter la date de réception le jour même.
2. **Vérifier que la personne est bien celle qu'elle dit être**, sans demander plus que nécessaire : une réponse envoyée à l'adresse email déjà enregistrée dans la demande suffit. Ne jamais demander de pièce d'identité par email.
3. **Ne rien écrire de personnel dans ce dépôt**, qui est public. Le suivi se note dans la demande elle-même (note interne) ou hors du dépôt.

## Que faire, droit par droit

| La personne demande | Ce que fait l'administrateur | Où dans l'application |
|---|---|---|
| **À savoir ce qu'on a sur elle** (accès, article 15) | Chercher son email dans la liste. Ouvrir chaque demande. Lui envoyer : les données de chaque demande (nom, email, téléphone, société, objet, description, dates, statut), la finalité, la durée de conservation et la liste des sous-traitants du registre. Ne pas envoyer les notes internes qui parlent d'autres personnes | Liste des demandes, champ « Rechercher », puis détail de chaque demande |
| **À corriger une donnée** (rectification, article 16) | L'application ne permet pas de modifier les coordonnées d'une demande déposée. Ajouter une note interne avec la donnée corrigée et la date, et utiliser cette donnée pour la suite. Le dire à la personne | Détail de la demande, « Notes internes » |
| **À ce qu'on arrête d'utiliser ses données** (opposition, article 21) | Si la demande est encore en cours : la classer sans suite, avec une note. Puis proposer l'effacement | Détail de la demande, « Classer sans suite » |
| **À geler ses données le temps d'un désaccord** (limitation, article 18) | Ajouter une note « Limitation demandée le … : ne plus traiter ». Ne plus modifier la demande. Ne pas la supprimer, même si elle expire, tant que le désaccord dure | Détail de la demande, « Notes internes » |
| **À être effacée** (article 17) | Saisir son email dans l'écran d'effacement et confirmer. L'effacement emporte les demandes, les notes et l'historique | « Données personnelles », « Droit à l'effacement » |

## Après chaque demande

- Répondre à la personne, par écrit, avec ce qui a été fait et la date.
- Si la réponse est un refus, dire pourquoi et rappeler qu'elle peut saisir la CNIL.
- Pour un effacement : penser à ce que l'écran ne couvre pas. La feuille Google, Telegram et les exécutions N8N se nettoient à la main ([registre, traitement 6](registre-rgpd.md#traitement-6--automatisation-n8n-et-agent-ia-nova-démonstration)).

## Limites connues

- **Rectification** : une note interne n'est pas une vraie correction. La donnée d'origine reste affichée. Une fonction de modification des coordonnées serait la bonne réponse.
- **Limitation** : rien dans l'application n'empêche de modifier ou de supprimer une demande « gelée ». La règle repose sur la note et sur l'attention de l'équipe.
- **Recherche par email exact** : une demande saisie avec un téléphone seul n'est pas trouvée par l'écran d'effacement. Chercher aussi par nom et par téléphone dans la liste.
- **Suivi des délais** : aucun rappel automatique du délai d'un mois.
