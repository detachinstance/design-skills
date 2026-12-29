# Attente

> À lire quand une page montre des données qu’elle doit aller chercher.

## Dire la vérité à chaque instant

« Aucune formation » est une affirmation. Ne l’écrire qu’après une réponse qui le confirme. Avant, la page ne sait pas encore.

| Situation | À l’écran |
| --- | --- |
| Première demande en cours | La place du contenu, ou un mot |
| Réponse vide | Ce qui manque, et quoi faire |
| Recherche sans résultat | Les mots cherchés, et comment élargir |
| Échec, rien à montrer | Le problème et un bouton pour recommencer |
| Échec, d’anciennes données sont là | Les données, signalées comme anciennes |
| Actualisation | Le contenu reste, avec un signe discret |

Une seule variable qui nomme la situation vaut mieux que `chargement`, `erreur` et `vide` séparés : trois booléens autorisent « en erreur et en chargement ».

## La réponse en retard

Deux demandes partent. La première revient en dernier et remplace la bonne. Cela arrive avec une recherche au clavier, un compteur, un changement rapide d’onglet.

```js
let derniere = 0

async function afficherPlaces(id) {
  const numero = ++derniere
  const places = await lirePlaces(id)
  if (numero !== derniere) return
  montrer(places)
}
```

Annuler l’ancienne demande avec `AbortController` économise aussi du réseau. Le contrôle ci-dessus reste utile pour tout ce qui ne s’annule pas. Si le projet utilise déjà une bibliothèque de requêtes, prendre son mécanisme.

## Une donnée, un propriétaire

Le même nombre conservé à deux endroits finira par différer. Garder la source, calculer le reste : un total se calcule depuis les lignes, un filtre depuis l’adresse.

Ce que la personne voudrait retrouver après un rechargement ou envoyer à quelqu’un a sa place dans l’adresse : page, filtre, onglet, recherche.

## Montrer avant la confirmation

Afficher tout de suite un « j’aime » est agréable, et facile à annuler. Pour un paiement, une inscription ou une suppression, attendre la réponse.

Quand on affiche d’avance, garder l’ancienne valeur, la remettre en cas de refus et le dire.

## Le temps

- Sous un dixième de seconde environ, ne rien montrer : un indicateur qui clignote donne une impression de panne.
- Réserver la place finale, pour que la page ne saute pas à l’arrivée du contenu.
- Arrêter les minuteries, écoutes et demandes quand l’écran disparaît.

## Essayer

Ralentir le réseau, inverser l’ordre de deux réponses, renvoyer une liste vide, puis une erreur après un premier succès.
