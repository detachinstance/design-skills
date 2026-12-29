# Styles

> À lire pour passer d’une maquette au code, toucher aux couleurs, aux tailles et aux textes, ou comprendre une règle CSS qui ne s’applique pas.

## Lire avant d’écrire

Trouver comment le projet s’habille : variables CSS, classes utilitaires, modules, bibliothèque. Prendre cette voie, même si on en préfère une autre. Relever les valeurs déjà nommées : couleurs, espaces, rayons, tailles, durées.

Une valeur écrite à la main n’est pas toujours une faute. Elle le devient quand un nom existe déjà, ou quand elle apparaît pour la deuxième fois.

## Nommer

Nommer par l’usage : `--texte-discret`, `--fond-alerte`. Un nom comme `--gris-3` oblige à deviner, et devient faux en thème sombre.

Deux étages suffisent souvent : les valeurs brutes, puis les rôles qui les emploient. Un composant ne connaît que les rôles.

## Une règle qui ne prend pas

Ouvrir l’inspecteur et regarder ce qui gagne, dans cet ordre :

1. la règle est-elle chargée, et le sélecteur trouve-t-il l’élément ?
2. la propriété a-t-elle un sens ici ? `width` ne fait rien sur un élément `inline`, `align-items` rien hors de `flex` ou `grid` ;
3. une autre couche `@layer` passe-t-elle avant ? Une règle hors couche l’emporte sur toutes celles en couche ;
4. un sélecteur plus précis, ou un style en ligne ;
5. à précision égale, l’ordre des règles.

Une variable inconnue rend la déclaration invalide sans message. `color: var(--titre)` reprend alors la couleur héritée. Lire la valeur calculée.

Corriger le conflit au lieu de monter d’un cran. `:where()` permet d’écrire une base facile à remplacer.

## Suivre une maquette

- Relever les écarts avant de coder : police, graisse, interligne, espaces, alignements, états montrés.
- Chercher ce qu’elle ne montre pas : texte long, erreur, vide, téléphone, focus. Proposer la suite logique, et signaler ce choix.
- Une dimension posée par l’outil de dessin n’est pas une consigne. Un bouton mesuré à 143 px a sans doute une marge interne et un texte, pas une largeur.
- Comparer à la même taille, avec le même contenu, l’une sur l’autre si possible.

Quand la maquette et le système du projet se contredisent, demander lequel suivre si l’écart se voit.

## Les textes

- Donner à `line-height` un nombre sans unité : il suit la taille de chaque enfant.
- Resserrer l’interligne des grands titres, pas celui des paragraphes.
- Limiter la longueur des lignes, vers 60 à 75 caractères.
- Équilibrer un titre avec `text-wrap: balance`. Vérifier le résultat quand il change de ligne.
- Couper avec `text-overflow: ellipsis` seulement si le texte entier reste accessible, et si les débuts suffisent à distinguer les lignes.
- Demander une graisse que la police contient. Sinon, le navigateur l’imite et le texte bave.
- Utiliser `font-variant-numeric: tabular-nums` pour des chiffres en colonne ou qui changent.

## Les couleurs

- Contraste d’au moins 4,5 pour 1 pour le texte courant, 3 pour 1 pour un grand titre ou le bord d’un champ.
- Le mesurer sur le vrai fond, y compris au survol et sur une image.
- Ne pas dire une information par la couleur seule : ajouter un mot, une icône ou un trait.
- En thème sombre, revoir ombres, images et bordures. Poser `color-scheme` pour que champs et barres de défilement suivent.

## Rien ne doit sauter

Un contrôle garde sa taille d’un état à l’autre :

- réserver la bordure dès le repos, transparente s’il le faut ;
- éviter de passer en gras au survol ou à la sélection : la largeur change ;
- garder la largeur du bouton quand « Envoyer » devient « Envoi… ».

## Espacer

Préférer `gap` sur le parent. Les marges qui se cumulent ou fusionnent rendent les écarts difficiles à prévoir.

Rapprocher ce qui va ensemble : l’espace entre un titre et son texte reste plus petit que celui qui le sépare de la section d’avant.
