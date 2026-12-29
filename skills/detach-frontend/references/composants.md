# Composants et organisation du code

> À lire pour un module, un composant, un hook, une fonction, un type, la place d’un style ou le nettoyage d’un ancien code.

## Chercher la cause dans cet ordre

1. Le projet a-t-il déjà un composant, une fonction, un token ou un style qui a ce sens et fonctionne ?
2. La page utilise-t-elle le mauvais composant ?
3. Le parent impose-t-il une mauvaise taille, un mauvais alignement, une mauvaise position ?
4. Le style ou l’état par défaut du composant est-il faux ?
5. Les variantes existantes suffisent-elles ?
6. Y a-t-il un rôle stable et répété qui mérite un élément partagé ?
7. Quels usages et quel ancien code faut-il traiter en même temps ?

Ne rien créer avant d’avoir passé les quatre premiers points.

## Qui fait quoi

- **Tokens** : couleurs, tailles, espacements, rayons, ombres et mouvements communs au produit.
- **Composants partagés** : leur aspect, leurs réactions et tous leurs états. Une page ne les redessine pas.
- **Composants métier** : l’assemblage d’un objet du produit, par exemple une carte de session ou un formulaire de liste d’attente. Leurs particularités n’entrent pas dans les composants de base.
- **Fonctions** : formater, valider, convertir. Même entrée, même résultat.
- **Accès aux données et actions métier** : requêtes, enregistrements, navigation. Jamais cachés dans un composant d’affichage.
- **Page** : lire la route et les données, placer les zones, assembler.

Deux structures semblables n’ont pas forcément le même rôle. Partager quand le rôle, les entrées, les sorties et le comportement sont les mêmes et le resteront.

## Ranger par sujet

- Regrouper par objet ou fonction du produit, pas par type de fichier.
- Garder près d’un module ce qui ne sert qu’à lui, tests compris. Déplacer vers le partagé quand plusieurs modules l’utilisent vraiment.
- Un hook combine état et effets. Un calcul sans effet est une fonction ordinaire.
- Le type métier vit dans le module qui possède la donnée, les props près du composant, les types d’API près de l’API.
- Le partagé ne dépend pas d’un module métier. Entre modules, passer par l’entrée publique.
- Dans un dossier désordonné, ne pas recopier l’erreur : trouver la bonne place pour ce qu’on touche, mettre à jour les références, supprimer l’ancien fichier.

## Une seule source

Réponse du serveur, cache, état global, brouillon et vue calculée ont chacun un rôle. Ne pas garder deux copies modifiables de la même donnée. Calculer ce qui peut l’être. Un brouillon local se justifie pour une saisie non enregistrée, avec un début, un enregistrement et un abandon clairs.

## Vieux code

- Son âge, son nombre d’usages ou sa place dans un dossier commun ne prouvent pas qu’il est juste.
- S’il oblige à empiler des correctifs, des états doubles ou des options métier, cesser de l’utiliser dans du nouveau code.
- Réparer ou remplacer l’élément partagé fautif dans le périmètre autorisé, traiter ses usages, puis supprimer l’ancien : branches, adaptateurs, types, états, options.
- Garder une compatibilité seulement si quelqu’un en dépend, avec la condition de sa suppression.
- Si tout ne peut pas être migré, écrire ce qui reste et où. Deux versions ne cohabitent pas sans échéance.

## Permis

- Utiliser les points d’extension publics (`className`, slot, taille, variable CSS) dans l’usage prévu. Leur existence n’autorise pas à redéfinir l’intérieur du composant.
- Nommer les propriétés par leur sens : `variant`, `size`, `state`, `loading`, `destructive`.
- Exprimer un état par une propriété officielle ou `data-state`.
- Laisser le parent gérer grille, espacement entre zones et adaptation à l’écran.

## Interdit

- Masquer par un style local l’erreur d’un composant partagé ou d’un parent.
- Corriger une instance avec `!important`, ou atteindre l’intérieur d’un composant avec un sélecteur de page.
- Contourner les tokens par des valeurs arbitraires.
- Nommer une variante d’après une page, un client ou une couleur.
- Copier un composant pour changer un détail, ou une fonction pour changer son nom.
- Fabriquer un composant universel rempli de booléens métier.
- Réorganiser l’intérieur d’une fenêtre modale en contournant son interface.
- Accumuler les styles métier dans une feuille globale sans limite.

## Créer une variante

Il faut les cinq conditions : la différence a un sens durable ; plusieurs usages existent ou c’est un état commun ; le nom dit pourquoi ; le comportement par défaut reste bon pour la plupart ; la variante se vérifie au niveau du composant.

## Tailles et styles

- Le parent répartit la place. Le composant garantit sa propre stabilité. Une largeur choisie pour coller à une capture cache un défaut de mise en page.
- Chaque style appartient à la base, à un composant ou à un module. Quand une structure disparaît, supprimer aussi ses sélecteurs, états, règles d’écran et fichiers.
- La cohérence couvre couleurs, tailles, espaces, densité, ordre des actions, place des états, sens des icônes et réactions.

## Après la modification

Repartir de la liste des usages trouvée au début. La compléter si les références ont bougé. Essayer un cas représentatif de chaque façon d’utiliser le composant, sans répéter le même geste partout. Contrôler en revanche toutes les migrations et toutes les références mortes.
