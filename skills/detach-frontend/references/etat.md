# État

> À lire quand une information change au fil des actions, vit à plusieurs endroits ou se perd.

## Où vit l’information ?

| Nature | Place |
| --- | --- |
| Se calcule à partir d’une autre | Nulle part : la calculer |
| Page, filtre, tri, onglet, recherche | L’adresse |
| Vient du serveur | Le cache de requêtes du projet |
| Saisie en cours, menu ouvert | Le composant le plus proche |
| Utile à deux composants voisins | Leur parent commun |
| Session, langue, thème | Un contexte ou un magasin global |
| Choix à retrouver au prochain passage | Le stockage du navigateur, ou le compte |

Commencer le plus bas possible et remonter quand un besoin réel l’exige.

## Une seule source

Le même nombre gardé à deux endroits finira par différer. Conserver l’identifiant de la formation choisie, pas une copie de la formation : la copie garde l’ancien prix.

Un formulaire de modification est une exception. Il part d’une copie, exprès. Décider alors ce qui arrive si l’original change pendant la saisie.

## Rendre l’impossible impossible

Trois booléens permettent « envoyé, en erreur et en cours ». Une seule valeur ne le permet pas :

```ts
type Envoi =
  | { etape: 'repos' }
  | { etape: 'en-cours' }
  | { etape: 'recu'; numero: string }
  | { etape: 'refuse'; raison: string }
  | { etape: 'sans-reponse' }
```

Le numéro n’existe que si l’envoi est reçu. Le code qui affiche ne peut pas l’oublier.

Quand plusieurs actions changent plusieurs champs ensemble, écrire les passages permis dans une seule fonction. En React, `useReducer` convient à cela.

## La valeur d’avant

Une fonction garde les valeurs du moment où elle a été créée. Après une attente, elles ont pu changer.

- Pour calculer depuis la valeur précédente, passer une fonction : `setNombre((n) => n + 1)`.
- Après un `await`, vérifier que la réponse concerne encore ce qui est affiché. Voir [Attente](attente.md).
- Ne pas modifier un tableau ou un objet en place : l’écran peut ignorer le changement. `sort()` modifie le tableau, `toSorted()` en rend un autre.

## L’adresse

- Lire l’état depuis l’adresse au lieu de la recopier dans un état local.
- Ajouter une entrée d’historique pour ce que la personne voit comme un changement de page. Remplacer l’entrée pour une frappe dans la recherche.
- Accepter une valeur absente, ancienne ou fausse sans casser.
- Ne jamais y mettre d’e-mail, de jeton ni de donnée personnelle : l’adresse finit dans l’historique et les journaux.

Essayer le bouton Retour après chaque étape.

## Le stockage du navigateur

- Il peut être plein, bloqué ou effacé : entourer lecture et écriture d’un `try`.
- Il contient la version d’hier. Valider ce qu’on lit, et numéroter le format s’il peut changer.
- Il n’existe pas côté serveur. Le lire pendant le premier rendu crée un écart entre le HTML reçu et l’écran.
- Ne pas y garder un secret : tout script de la page peut le lire.
- Deux onglets ouverts partagent `localStorage`. L’événement `storage` prévient les autres onglets, pas celui qui écrit.

## Le serveur et le navigateur

Avec un rendu serveur, le premier affichage doit être identique des deux côtés. Date du jour, hasard, fuseau, largeur d’écran et stockage donnent des résultats différents. Envoyer la valeur depuis le serveur, ou l’afficher après le montage dans une place déjà réservée.

## Essayer

Retour, Suivant, rechargement au milieu d’une étape, deux onglets, lien ouvert par quelqu’un d’autre, deux clics avant la réponse.
