# Tests utilisateurs : feuille de l'observateur

Une feuille par testeur. Le protocole complet est dans [tests-utilisateurs.md](tests-utilisateurs.md). Les notes de cette feuille se recopient ensuite dans ses tableaux.

## Avant la séance (10 minutes, une seule fois)

- [ ] Remplir la base de développement : `npm run donnees:remplir`. Vérifier que la demande de « Samira Dupont-Aïdi » est dans la liste, et qu'il y a environ 50 demandes.
- [ ] Vérifier que le compte de test « collaborateur » se connecte.
- [ ] Ouvrir l'adresse de test sur le PC et sur un téléphone : `https://deploy-preview-32--nova-services-abraham.netlify.app`. Cette adresse utilise la base de développement, jamais la production. Netlify la protège : elle répond « 401 » tant qu'on ne s'est pas identifié. L'observateur la déverrouille lui-même sur le téléphone et sur le PC avant de les confier au testeur, sans jamais donner son mot de passe. Si le téléphone ne peut pas être déverrouillé, le scénario 1 se joue sur le PC, fenêtre réduite à la largeur d'un téléphone, et cet écart est noté dans le compte rendu.
- [ ] Ne rien pousser sur GitHub pendant les séances : les tests automatiques utilisent la même base et peuvent en changer le contenu.
- [ ] Préparer un chronomètre.

## Ce qu'on dit au testeur en arrivant

« Merci de m'aider. Je teste une application, pas vous : si quelque chose est difficile, c'est l'application qui est en cause. Je vais vous lire quatre consignes. Dites à voix haute ce que vous pensez en le faisant. Je ne vous aiderai pas, même si vous me le demandez : c'est la règle du test. Utilisez un nom et un email inventés. »

## Feuille de notes

**Testeur** : T… · **Date** : … · **Profil** (à l'aise ou non avec l'informatique, métier) : …

### Scénario 1 — Déposer une demande, sur le téléphone

Consigne à lire : « Vous êtes client de Nova Services. Votre imprimante ne fonctionne plus depuis ce matin. Signalez-le avec cette page, sur votre téléphone. »

| À noter | Réponse |
|---|---|
| Temps, de l'ouverture de la page à l'écran de confirmation | … min … s |
| Référence lue à voix haute par le testeur | NOVA-… |
| Hésitations, erreurs, phrases dites | … |

### Scénario 2 — Retrouver sa demande, sur l'ordinateur

Consigne : « Vous êtes maintenant un membre de l'équipe Nova. Connectez-vous et retrouvez la demande que vous venez de déposer. » Donner l'email et le mot de passe du compte de test sur un papier.

| À noter | Réponse |
|---|---|
| Demande retrouvée ? | Oui / Non |
| Hésitations, erreurs, phrases dites | … |

### Scénario 3 — Retrouver une demande parmi 50

Consigne : « Une cliente, Mme Dupont-Aïdi, vous appelle pour savoir où en est sa demande. Retrouvez-la. »

| À noter | Réponse |
|---|---|
| Temps, de la fin de la consigne au détail de la demande ouvert | … s |
| Moyen utilisé (recherche, filtre, défilement) | … |
| Hésitations, erreurs, phrases dites | … |

### Scénario 4 — Traiter sa demande

Consigne : « Revenez à la demande que vous avez déposée, celle de l'imprimante. Prenez-la en charge, mettez-la en priorité haute, ajoutez une note, puis marquez-la comme traitée. »

| À noter | Réponse |
|---|---|
| Résultat | Réussi sans aide / Réussi avec hésitation / Abandonné |
| Étape qui a posé problème | … |

### Trois questions à la fin

Puis, si le testeur a encore dix minutes : lui demander dix questions qu'un client poserait à l'assistant de Nova Services. Les noter mot pour mot, sur une feuille à part.

| Question | Réponse, avec les mots du testeur |
|---|---|
| Qu'est-ce qui vous a gêné ? | … |
| Qu'est-ce qui vous a semblé clair ? | … |
| Si vous pouviez changer une seule chose, laquelle ? | … |

## Après la dernière séance

- [ ] Recopier les temps et les résultats dans [tests-utilisateurs.md](tests-utilisateurs.md), avec la date.
- [ ] Classer chaque observation : bloquant, gênant ou détail.
- [ ] Choisir 2 ou 3 ajustements, et écrire pour chacun ce qui change, ou pourquoi rien ne change.
- [ ] Vider la base de développement des demandes de test si besoin : `npm run donnees:vider`, puis `npm run donnees:remplir`.

## Message pour trouver des testeurs

« Bonjour, je termine une formation et je dois faire tester une petite application par une à trois personnes avant mon jury. Cela prend 20 minutes, en personne ou en visio, avec un téléphone et un ordinateur. Il n'y a rien à préparer et rien à savoir : je vous lis quatre consignes et je regarde où l'application vous gêne. Seriez-vous disponible cette semaine ? »
