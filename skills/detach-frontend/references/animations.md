# Animations

> À lire pour ajouter, régler, réparer ou retirer un mouvement.

## Une raison

Une animation montre d’où vient une chose, où elle va, ou qu’un geste a été reçu. Elle peut aussi porter le caractère d’une marque, à un endroit choisi. Si aucune de ces raisons ne tient, s’en passer.

Plus une action est fréquente, moins elle bouge. Une commande lancée au clavier cent fois par jour répond tout de suite.

## Des réglages de départ

À ajuster à l’œil, et à remplacer par ceux du projet s’ils existent.

| Mouvement | Durée |
| --- | --- |
| Appui, changement de couleur | 100 à 150 ms |
| Menu, bulle d’aide | 150 à 200 ms |
| Fenêtre, panneau | 200 à 300 ms |
| Grand déplacement sur l’écran | 300 à 500 ms |

- Une entrée ralentit en arrivant (`ease-out`). Un départ par `ease-in` semble en retard.
- La sortie est un peu plus courte que l’entrée.
- Une distance courte suffit : 4 à 12 px pour un menu.
- Un élément qui grandit part d’environ 0,95, pas de zéro, et depuis l’endroit du clic avec `transform-origin`.

## Rester fluide

- `transform` et `opacity` évitent en général de recalculer la page à chaque image. `width`, `height`, `top` et `margin` y obligent souvent.
- Écrire les propriétés dans `transition`, jamais `all`.
- `will-change` coûte de la mémoire. Le poser quand un défaut est mesuré, puis le retirer.
- Grouper les lectures de taille avant les écritures. Les alterner dans une boucle force un calcul à chaque tour.
- Arrêter une boucle `requestAnimationFrame` hors de l’écran. Calculer avec le temps écoulé, pas avec le nombre d’images : certains écrans en affichent 120 par seconde.

Mesurer dans l’outil Performance avec le processeur ralenti, pas sur l’impression d’une machine rapide.

## Supporter l’interruption

Les gens changent d’avis au milieu. Un menu refermé pendant son ouverture repart de sa position visible.

- Une `transition` CSS sait se retourner en route. Une `animation` avec `@keyframes` recommence du début.
- Ne pas bloquer les clics en attendant la fin.
- `transitionend` n’arrive pas si l’élément est caché ou la transition annulée. Ne pas en faire la seule façon de terminer une action.

## Entrer et sortir

Un élément retiré de la page disparaît d’un coup. Le garder le temps de sa sortie, puis le retirer vraiment.

Un élément à `opacity: 0` reçoit encore les clics et le focus. Le rendre `inert` pendant la sortie, puis `visibility: hidden` ou retiré.

Pour ouvrir une hauteur inconnue, `grid-template-rows` de `0fr` à `1fr` fonctionne avec un enfant en `overflow: hidden` et `min-height: 0`. Ce mouvement recalcule la page : le réserver à de petits blocs.

## Avec le défilement

- Lier la position au défilement, sans prendre la main sur la molette.
- Vérifier la montée autant que la descente, un défilement très rapide, une arrivée au milieu par un lien.
- Écrire les étapes comme une fonction de la position. Un déclenchement unique laisse la page dans un état faux au retour.
- Le contenu reste lisible si l’animation ne démarre jamais.

## Mouvement réduit

Avec `prefers-reduced-motion: reduce`, garder l’information et retirer glissements, zooms, parallaxe et boucles. Un fondu court est souvent acceptable. Vérifier que l’état final arrive bien quand l’animation est coupée.

Un mouvement automatique de plus de cinq secondes a besoin d’un moyen de l’arrêter.

## Essayer

Au ralenti dans l’inspecteur, dix fois de suite, interrompu à mi-chemin, mouvement réduit, onglet quitté puis retrouvé.
