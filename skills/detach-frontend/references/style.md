# Style

> À lire pour appliquer une maquette, des règles ou des tokens, et pour corriger des composants inégaux, un texte coupé, une icône décalée ou un contrôle qui saute.

Cette règle porte sur la façon d’écrire un aspect déjà décidé. Hiérarchie, couleurs, polices et direction viennent de la maquette, des règles du projet ou de l’utilisateur. À défaut, suivre l’écran voisin.

## D’où vient une valeur

1. La maquette ou la demande.
2. Les tokens, le thème et les variantes du projet.
3. Un composant voisin déjà conforme.

S’il manque un rôle, ajouter seulement celui-là. **Chercher le nom exact d’un token avant de l’écrire** : `var(--orange)` qui n’existe pas ne produit aucune erreur, il annule simplement la déclaration.

Sans rendu à l’écran, corriger seulement ce que le code prouve : valeur arbitraire, état traité de deux façons, `transition: all`, style interne écrasé.

## Laisser le navigateur placer

Une position réglée au pixel casse avec une autre police, un écran à 125 % ou un texte français plus long que l’anglais.

- **Centrer** avec Flex ou Grid et `gap`. Pas de `height` égal à `line-height`, pas de marge choisie à l’œil.
- **Texte et contrôles** : largeur donnée par le contenu, `min-width`, `min-height`. Une ligne qui contient du texte n’a pas de `height` fixe. Réserver les tailles fixes aux icônes, avatars, médias et contrôles géométriques.
- **Dans une ligne Flex, décider qui cède** :
  - texte long variable : `flex: 1; min-width: 0`, plus une règle de débordement ;
  - icône, interrupteur, bouton principal : `flex-shrink: 0` ;
  - trop de contenu : `flex-wrap: wrap` ou deux lignes.
- **Prévoir la graisse** : un onglet qui passe en gras s’élargit. Réserver la place.
- **Texte dessiné** (`<canvas>`, SVG) : mesurer avec `measureText()` dans la police réelle.

## Écrire

- Utiliser le token qui a le bon sens, même si un autre a aujourd’hui la même couleur.
- Un même rapport, un même espacement. Le parent gère l’espace entre zones, le composant son intérieur. Ne pas additionner `gap` et `margin`.
- Suivre les rôles de texte du projet, pas le nom de la balise. Chiffres à comparer en colonne : `font-variant-numeric: tabular-nums`.
- Tronquer seulement un contenu variable, avec un moyen de le lire en entier. Un bouton, un onglet ou un lien de menu ne finit jamais par « … ».
- Survol, appui, focus, désactivé et en cours vivent dans le composant partagé et ne changent pas sa taille.
- Une icône prend `currentColor`. Si elle est décentrée, corriger son `viewBox` ou son conteneur, pas chaque usage.

## Pièges sans message d’erreur

- Un élément ne lit pas ses propres unités de conteneur : `cqw` s’applique à un **enfant** de l’élément qui porte `container-type`. Sinon, la valeur se cale sur la fenêtre et un `clamp()` reste bloqué à son maximum.
- Un `z-index` ne sort pas de son contexte d’empilement. Relever l’ancêtre, pas l’enfant.
- Une réinitialisation `canvas { max-width: 100% }` rogne un canvas censé déborder.
- Une surface sans fond est transparente : c’est visible au dos d’une carte retournée ou sous un menu.

## Où corriger

| Problème | Corriger | Éviter |
| --- | --- | --- |
| Texte décentré ou coupé en hauteur | Flex ou Grid, `gap`, `min-height` | `height`, `line-height` ou marge d’ajustement |
| Texte qui pousse ou déborde | `min-width: 0`, `flex-shrink: 0`, retour à la ligne | largeur fixe, points de suspension sur une action |
| Composants inégaux | token, défaut ou variante partagés | un correctif par instance |
| Trop serré ou trop lâche | `gap` du parent, padding du composant | marge, `gap` et bloc vide cumulés |
| Contrôle qui saute | place réservée pour icône, chargement et graisse | padding ou bordure qui change avec l’état |
| Icônes décalées | le fichier ou le conteneur commun | un `translate` différent à chaque usage |

## Vérifier

- Avec les vrais contenus, l’état par défaut et les états modifiés.
- Avec le texte le plus long et le plus petit écran, si la largeur est en jeu.
- Après un changement de token ou de variante, contrôler que les autres états se distinguent encore.
- Pour repérer débordements, textes coupés et éléments qui se chevauchent, lancer depuis le projet, en remplaçant `<skill>` par le dossier de ce skill :

```sh
node <skill>/scripts/check_layout.mjs --url http://127.0.0.1:3000 --viewport 1280x800,390x844 --stress
```

`--stress` agrandit le texte de 15 %. Il faut Playwright ; sinon, coller `scripts/audit_layout.js` dans la console du navigateur. Le script signale des points à regarder : un `PASS` ne dit pas que l’écran est beau, ni même juste.
