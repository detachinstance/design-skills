# Le changement

> À lire pour décider où ranger le code, quoi tester, ou relire le travail de quelqu’un.

## Avant d’ajouter

Chercher dans le projet un composant, une fonction ou une variable qui fait déjà ce travail. Regarder comment les écrans voisins sont construits. Deux façons de faire le même bouton coûtent plus cher qu’un bouton imparfait.

Si un composant partagé doit changer, ouvrir d’abord les écrans qui l’emploient.

## Où couper

Séparer un morceau quand il a un nom clair et une raison propre de changer. Une longue page lisible de haut en bas vaut mieux que huit fichiers à ouvrir pour comprendre un clic.

Avant d’ajouter une option à un composant, compter celles qui existent. Quand elles se contredisent, il y a sans doute deux composants.

Attendre un deuxième vrai besoin avant de rendre un code général.

## Remplacer pour de bon

Quand une nouvelle version prend la place d’une ancienne, retirer l’ancienne : code, styles, textes, images, réglages. Chercher son nom dans tout le projet pour s’en assurer.

Si les deux doivent vivre ensemble un moment, écrire ce qui permettra de retirer la première.

## Quoi tester

Tester ce qui ferait du tort en cassant sans bruit : un prix, une date, un droit d’accès, un envoi, une règle à plusieurs cas.

- Décrire le résultat pour la personne, pas les fonctions appelées à l’intérieur.
- Trouver les éléments par leur nom visible ou leur rôle. Une classe CSS change pour de mauvaises raisons.
- Pour un bug, écrire le test, le voir échouer, puis réparer. Un test qui n’a jamais échoué ne prouve pas grand-chose.
- Fixer l’heure, le fuseau et le hasard.
- Attendre un signe visible, pas une durée.

L’alignement, une couleur ou un mouvement se jugent mieux sur une capture ou à l’œil.

Quand un test gêne, comprendre ce qu’il protège avant de le modifier ou de le supprimer.

## Relire

Lire le but du changement, puis suivre une action du clic jusqu’à l’écran final. Chercher surtout les cas oubliés : la réponse vide, le refus, le retour arrière.

Pour chaque problème, donner :

- le fichier et la ligne ;
- la situation précise où cela casse ;
- la conséquence pour la personne ;
- une réparation courte.

Commencer par le plus grave. Séparer un défaut certain d’un doute, et une préférence des deux. Si rien ne casse, le dire.
