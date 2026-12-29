# Mise en page

> À lire quand quelque chose déborde, se chevauche, se coupe ou change mal de taille.

## Trouver ce qui dépasse

Une barre horizontale au bas de la page vient souvent d’un seul élément. Le chercher dans la console :

```js
const large = document.documentElement.clientWidth
;[...document.querySelectorAll('body *')].filter((e) => {
  const r = e.getBoundingClientRect()
  return r.width > 0 && (r.right > large + 1 || r.left < -1)
})
```

La liste contient aussi les éléments placés hors écran exprès. Corriger le premier parent qui a tort, pas chaque enfant.

## Les causes fréquentes

- **Un enfant de `flex` ou de `grid` refuse de rétrécir.** Sa largeur minimale est celle de son contenu. Lui donner `min-width: 0`, ou écrire la colonne `minmax(0, 1fr)`.
- **Un mot très long** : adresse web, e-mail, référence. Utiliser `overflow-wrap: anywhere` sur ce texte.
- **`100vw`** compte la barre de défilement sur certains systèmes. `100%` suffit presque toujours.
- **`100vh`** dépasse sur téléphone quand la barre du navigateur est visible. Voir `100dvh` ou `100svh`.
- **Une hauteur fixe** autour d’un texte. Préférer `min-height` et des marges internes.
- **Une image sans limite.** Vérifier la remise à zéro du projet : une règle comme `max-width: 100%` sur `canvas` peut aussi écraser un dessin prévu plus grand.

## S’adapter au contenu

Choisir l’endroit où la mise en page change en réduisant la fenêtre jusqu’à ce qu’elle devienne mauvaise. Le nom d’un appareil n’est pas une raison.

Un composant utilisé dans une page et dans une colonne étroite dépend de la place qu’on lui donne : les requêtes de conteneur (`@container`) décrivent mieux ce cas que la largeur de l’écran.

Prévoir le titre de deux mots et celui de quinze, une carte sans image, une liste d’un seul élément.

## Les couches

Un `z-index` se compare à l’intérieur d’un même contexte d’empilement. `transform`, `filter`, `opacity` sous 1 ou `isolation: isolate` en créent un nouveau. Un élément à 9999 peut donc rester sous un voisin à 2.

Remonter les parents pour trouver ce contexte avant d’augmenter un nombre. Un parent avec `transform` change aussi le repère d’un enfant en `position: fixed`.

Une barre collée en haut ne doit pas couvrir la cible d’un lien interne : régler `scroll-margin-top`.

## Garder l’accord avec le reste

Reprendre les variables et les composants du projet avant d’écrire une valeur. Si une valeur manque, la prendre dans la maquette, pas au hasard.

Quand une correction d’espacement demande une exception de plus, regarder d’où vient l’espace : une marge du parent et une marge de l’enfant s’ajoutent souvent.

## Essayer

320 px de large, la taille courante d’un téléphone, un grand écran, le texte agrandi à 200 %, le contenu le plus long.
