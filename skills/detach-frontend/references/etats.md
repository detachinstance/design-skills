# États et chargement

> À lire pour des états contradictoires, un chargement, une actualisation, un vide, une erreur, un traitement, une confirmation asynchrone ou une tâche longue. L’appartenance des données et la portée des actions relèvent de [Données et portée](donnees.md).

## Vocabulaire

Le code et le compte rendu gardent ces noms. Seuls les libellés sont traduits.

| État | Sens |
| --- | --- |
| `loading` | premier chargement, rien à conserver à l’écran |
| `refreshing` | un contenu est affiché, un nouveau résultat arrive |
| `ready` | contenu utilisable |
| `empty` | l’ensemble ne contient rien |
| `filtered-empty` | la recherche ou le filtre ne trouve rien |
| `queued` | tâche acceptée, en attente |
| `processing` | action en cours |
| `error` | échec, à expliquer ou à réparer |

## Quoi montrer, et où

| Zone | Chargement | Vide | Erreur | En cours |
| --- | --- | --- | --- | --- |
| Démarrage, route | composant global de la marque | sans objet | reprise globale | sans objet |
| Page, liste | squelette fidèle, en haut | raison et une action | explication et « Réessayer » | sur l’objet concerné |
| Panneau, modale | squelette local, taille stable | vide local | nouvel essai local | texte, progression si utile |
| Bouton d’envoi | état `loading` partagé | sans objet | message à côté | double envoi bloqué |
| Tâche longue | pas de roue sans fin | sans objet | raison et reprise | « En attente », « En cours » |

## Un seul état à la fois

- Quand plusieurs booléens décrivent les étapes d’un même parcours, les remplacer par un champ d’état. Deux opérations indépendantes gardent chacune le leur.
- Si une étape porte ses propres données, une union discriminée convient. Vérifier que la transition est permise : un second envoi est ignoré pendant le premier.
- Ce qui se calcule, comme « le bouton est désactivé », ne se stocke pas.

## À ne pas faire

- Grande roue, voile sans contenu ou chargement posé au centre comme un état vide.
- Chargement et vide affichés ensemble, ou « en cours » avec « aucun résultat ».
- Squelette générique sans rapport avec la page, étiré sur toute la hauteur ou flottant au milieu.
- Animation de chargement réinventée dans chaque page.
- Plusieurs signaux pour la même requête : icône, squelette, barre et texte.
- Page entière vidée pour une requête locale.
- Modale fermée dès l’envoi, qui laisse l’utilisateur deviner la suite.

## Chargement global

Réservé au démarrage et au changement de route. Un seul composant partagé, à une place stable. Il ne sert ni aux listes ni aux boutons, et une page ne le redessine pas.

## Squelettes

La primitive partagée gère couleur, rayon et animation. Le composant chargé fournit la structure : lui seul connaît sa forme.

Un bon squelette :

- apparaît là où viendra le contenu, à partir du haut ;
- laisse en place ce qui est déjà connu : titre, filtres, en-têtes, cadre ;
- reprend lignes, cartes et proportions réelles pour éviter un saut ;
- garde une hauteur donnée par ses lignes ;
- n’ajoute aucun défilement. Pour un tableau large, il montre les colonnes visibles.

## Actualiser

Quand un contenu existe, le garder et montrer `refreshing` sur le contrôle ou la liste. Liste et total changent ensemble, à l’arrivée de la réponse. Pour une seule ressource, ne mettre à jour qu’elle.

## Boutons

Le composant partagé garde sa largeur, laisse l’action reconnaissable, bloque le double envoi et porte un signal discret. Pas d’animation ni de largeur ajoutée à la main dans la page.

## Confirmer une action asynchrone

Vaut pour supprimer, retirer, annuler, publier, enregistrer.

1. À l’envoi, la modale reste ouverte avec l’objet et les conséquences. Le bouton passe en `loading`.
2. Si la requête ne peut pas être annulée, désactiver aussi « Annuler », la croix, le clic à l’extérieur et `Échap`.
3. Fermer quand la requête a réussi **et** que l’écran d’origine montre le résultat.
4. En cas d’échec, garder la modale et l’objet, réactiver le bouton, placer l’erreur à côté.
5. Fermer avant la fin seulement si l’action devient une tâche longue, déjà visible sur l’objet en `queued` ou `processing`.

Exemple : pour annuler une inscription, la modale se ferme quand la place est de nouveau libre dans la liste, pas au clic.

## Tâches longues

`queued → processing → ready | error`

La liste montre un état court. Le détail donne l’explication, la progression, l’erreur et la reprise. L’utilisateur peut partir et retrouver l’avancement.
