# Menus et surcouches

> À lire pour une liste déroulante, un menu, un calendrier, une infobulle ou tout élément attaché à un déclencheur. Choisir entre menu, panneau, modale et page relève du parcours, pas de cette règle.

## Qui gère

Le composant partagé gère position, collisions, superposition, taille maximale et fermeture. La page donne le déclencheur et le contenu, sans décalage ni taille réglés pour elle.

Regarder d’abord ce que le projet et la plateforme offrent : `<dialog>`, `popover` ou la bibliothèque présente.

## Position

- Rester près du déclencheur. S’il manque de place, passer de l’autre côté ou se décaler.
- Garder une marge avec le bord. Ne jamais créer de défilement horizontal.
- Dans une zone qui coupe son contenu, rendre la surcouche hors de cette zone.
- Recalculer quand la page, la zone ou la fenêtre bouge.
- Fermer quand le déclencheur disparaît ou perd son contexte.
- Suivre l’échelle de superposition commune. Pas de `z-index: 9999` local.

## Taille

- Une liste déroulante garde un rapport clair avec la largeur du déclencheur, sans dépasser la fenêtre.
- Un nom long se tronque en gardant ce qui le distingue. Il n’élargit pas la surcouche.
- Au-delà de la hauteur disponible, seul l’intérieur défile.
- Un menu court prend la largeur de son contenu.
- Si le contenu ne tient plus clairement, le signaler et revoir le parcours.

## Interaction

- Choix unique : fermer après le choix. Choix multiple : fermer sur « Terminer » ou au clic extérieur.
- Un clic à l’intérieur ne déclenche pas la carte ou la ligne située dessous.
- Un élément désactivé ne réagit pas comme s’il était cliquable.
- Une infobulle ne couvre pas l’action principale.

## Vérifier

- Aux quatre bords de la fenêtre, dans un tableau et dans une modale.
- Avec un nom très long, après défilement et après zoom.
- Après fermeture : pas de voile, de défilement bloqué ni de zone invisible qui capte les clics.
