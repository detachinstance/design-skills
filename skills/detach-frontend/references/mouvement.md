# Mouvement et fluidité

> À lire quand la tâche change une façon de bouger : animation, transition, ouverture, glisser, effet au défilement, saccades. Pas pour un simple changement d’état ou de données.

Décider d’animer, du rythme et de la sensation relève du design. Ici, on exécute ce choix proprement.

## Partir du projet

1. Reprendre ses durées, ses courbes et ses composants animés.
2. Utiliser les entrées, sorties et gestes de la bibliothèque déjà présente.
3. Ne pas installer un second système d’animation pour un effet.
4. Survol, appui, apparition et petit déplacement : une transition CSS suffit.

Si une valeur manque, en faire une variable et signaler qu’elle attend une validation.

## Choisir la technique

| Cas | Technique | Pourquoi |
| --- | --- | --- |
| Survol, appui, interrupteur | transition CSS | repart de la position actuelle si on change d’avis |
| Entrée unique, séquence | `@keyframes` ou composant du projet | début et fin nets |
| Glisser, geste, physique | bibliothèque du projet | vitesse, limites, annulation, nettoyage |
| Apparition à l’écran | `IntersectionObserver` | pas d’écoute permanente |
| Progression liée au défilement | solution du projet ou native | évite de lire et d’écrire la page à chaque événement |

## Choisir la propriété

- Pour un mouvement continu : `transform` et `opacity`.
- Couleur, bordure et ombre : petites surfaces, durée courte.
- `width`, `height`, `top` et `left` recalculent la page. Pour déplier un petit bloc, utiliser le composant du projet ou une mesure unique.
- Nommer les propriétés animées. Jamais `transition: all`.
- `blur`, `backdrop-filter` et grandes ombres : réduire la surface, le rayon ou le nombre de couches avant d’essayer `will-change`.

## Mouvement réduit

Si le projet gère `prefers-reduced-motion`, tout nouveau déplacement visible le suit : fondu équivalent ou état final immédiat. Sinon, le signaler sans bâtir un système complet pour cette tâche.

## En JavaScript

- Dans une image : toutes les lectures, puis toutes les écritures.
- Une boucle `requestAnimationFrame` a un départ, un arrêt et un nettoyage. Elle s’arrête quand l’élément n’est plus visible.
- Si les gestes se succèdent, viser le dernier. Ne pas mettre les animations en file.
- `will-change` : après avoir constaté un problème, puis retiré. Jamais `will-change: all`.
- L’état décide, l’animation montre. La fin d’une animation n’est pas la seule preuve qu’une action a réussi.

## Défilement et mise en page

- Pas de mise à jour de l’état React à chaque `scroll`.
- L’animation ne change ni la position de défilement, ni la cible du clic.
- Réserver la place des médias avant leur arrivée.
- Retirer un élément sorti. Un voile transparent peut encore bloquer les clics.

## Vérifier

Toujours : propriétés nommées, pas de saut de mise en page, réaction immédiate, retour possible en cours de route.

Selon le cas :

- gestes rapides : l’état final est le dernier demandé ;
- entrée et sortie : rien ne reste après annulation ou démontage ;
- ouverture : le défilement n’a pas bougé ;
- états métier : l’état est vrai avant que l’animation le montre.

Enregistrer les performances si l’utilisateur signale une saccade, ou si l’effet combine défilement, JavaScript à chaque image, mesures, grands flous ou plusieurs systèmes. Chercher l’étape longue et la ligne en cause. Sans enregistrement, ne pas annoncer que la fluidité est réglée.
