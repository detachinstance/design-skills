# La cause

> À lire quand on voit le problème sans savoir d’où il vient.

## Le voir de ses yeux

Reproduire avant de modifier. Noter la taille d’écran, le navigateur, le contenu et les gestes exacts. Un bug qu’on ne sait pas provoquer est un bug qu’on ne saura pas déclarer réparé.

S’il n’apparaît pas, chercher ce qui diffère : contenu plus long, compte sans données, réseau lent, cache, zoom, police du système, deuxième visite.

## Remonter le fil

Partir de l’écran et reculer d’une étape à la fois :

1. **Ce qui est affiché** : le texte ou la valeur dans la page est-elle déjà fausse ?
2. **Ce qui a été calculé** : la règle CSS appliquée, la valeur passée au composant.
3. **Ce qui a été reçu** : la réponse du serveur, l’adresse, le stockage local.

S’arrêter à la première étape fausse dont l’entrée est juste. La réparation se fait là.

## Tester une idée à la fois

Formuler l’idée pour qu’elle puisse échouer : « si c’est la largeur du titre, un titre court supprime le débordement ». Essayer. Si l’idée est fausse, retirer l’essai avant le suivant.

Après deux corrections sans effet, arrêter de corriger. Revenir à la mesure : la cause est ailleurs, ou le navigateur montre une ancienne version.

## Les pansements

Ces gestes font souvent disparaître le symptôme et laissent la cause :

- un `setTimeout` pour « laisser le temps » ;
- un `!important`, ou un `z-index` à 9999 ;
- `overflow: hidden` pour cacher ce qui dépasse ;
- un `catch` vide ;
- une valeur de secours qui masque une donnée absente ;
- un deuxième état recopié depuis le premier.

Si l’un d’eux reste nécessaire, dire pourquoi dans le code.

## Chercher ses frères

Une fois la cause trouvée, chercher les autres endroits qui passent par le même code. Une fonction de prix fausse sur une page l’est aussi dans le panier et dans l’e-mail.
