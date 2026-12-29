# Tests

> À lire pour choisir, écrire, réparer ou retirer un test d’interface.

## Ce qui mérite un test

Se demander : si cela casse vendredi soir, qui le verra et quand ? Tester d’abord ce qui ferait du tort sans bruit : un prix, une date, un droit d’accès, un envoi, une donnée effacée.

| À vérifier | Moyen le plus simple |
| --- | --- |
| Un calcul, un format, une règle à plusieurs cas | Une fonction testée seule |
| Un composant qui réagit | Un test dans une page simulée |
| Focus, défilement, taille, navigation | Un vrai navigateur |
| Un parcours vital, comme s’inscrire | Un test de bout en bout, en petit nombre |
| Alignement, couleur, mouvement | Une capture comparée, ou un regard |

Une page simulée ne calcule pas la mise en page : `getBoundingClientRect()` y renvoie des zéros. Un test de position doit tourner dans un navigateur.

## Écrire du côté de la personne

- Nommer le test par la promesse : « garde la saisie quand le serveur ne répond pas ».
- Chercher par rôle et nom visible : `getByRole('button', { name: 'Envoyer' })`. Si l’élément est introuvable ainsi, un lecteur d’écran a peut-être le même problème.
- Vérifier ce qui change à l’écran, pas l’état interne ni le nombre de rendus.
- Mettre une seule raison d’échouer par test.

## Le bug d’abord

Pour une réparation, reproduire le bug dans un test et le voir échouer pour la bonne raison. Réparer. Le voir passer. Un test écrit après coup, jamais vu rouge, peut être toujours vert.

En cas de doute, casser le code exprès pendant une minute : le test doit le remarquer.

## Des tests stables

- Attendre un signe visible, jamais une durée.
- Fixer l’heure, le fuseau, la langue et le hasard.
- Donner à chaque test ses données et nettoyer derrière lui. L’ordre ne doit rien changer.
- Remplacer le réseau à la frontière, avec une réponse qui ressemble à la vraie, erreurs comprises. Remplacer ses propres fonctions fait tester le décor.
- Un test qui échoue une fois sur dix a une cause. Relancer jusqu’au vert la cache, et elle est parfois dans le produit.

## Les captures comparées

- Les limiter à quelques composants stables et importants.
- Fixer police, taille, données et animations.
- Regarder la différence avant d’accepter une nouvelle référence. Tout mettre à jour d’un coup valide aussi les défauts.

Pour un grand texte généré, préférer deux vérifications précises à une copie complète que personne ne relit.

## Quand un test gêne

Comprendre ce qu’il protège, puis choisir :

- la promesse a changé : modifier le test et dire pourquoi ;
- il décrit l’intérieur du code : le réécrire du côté de la personne ;
- un autre couvre le même risque : le retirer ;
- il a raison : réparer le code.

Ne jamais l’affaiblir seulement pour obtenir du vert.

## Rendre compte

Lancer d’abord les tests proches du changement, puis ceux que le projet demande. Dire lesquels ont tourné et leur résultat. Un test non lancé ou déjà rouge avant le changement se signale.
