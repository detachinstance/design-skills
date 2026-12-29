# Composants

> À lire pour créer, découper, étendre ou réunir des composants. Les exemples sont en React ; les règles valent ailleurs.

## Faut-il un composant ?

Extraire un morceau quand au moins une de ces phrases est vraie :

- il porte un nom que l’équipe emploie déjà : « carte de formation », « sélecteur de date » ;
- il a son propre état ou son propre cycle de vie ;
- il change pour d’autres raisons que son parent ;
- il est utilisé ailleurs, aujourd’hui.

« Le fichier est long » ne suffit pas. Une page qui se lit de haut en bas est plus facile à corriger que huit fichiers à ouvrir pour suivre un clic.

Deux morceaux qui se ressemblent ne sont pas forcément le même composant. Se demander : si l’un change, l’autre doit-il changer aussi ? Sinon, garder les deux.

## Où le ranger

- À côté de son seul utilisateur, tant qu’il n’en a qu’un.
- Dans le dossier commun de la fonctionnalité au deuxième.
- Dans la bibliothèque partagée quand il ne connaît plus rien du métier : un bouton, pas « bouton d’inscription ».

Un composant partagé n’importe pas de code propre à une page.

## Ce qu’il reçoit

- Demander peu, et ce dont il a vraiment besoin : `titre` et `date` plutôt que tout l’objet du serveur, s’il n’affiche que cela.
- Nommer une variante par son rôle : `variante="danger"`, pas `rouge`.
- Remplacer les options qui s’excluent par une seule. `petit`, `grand` et `moyen` en trois booléens autorisent huit mélanges, dont quatre absurdes.
- Accepter du contenu (`children`) avant d’ajouter `texteGauche`, `icone`, `iconeApres`.
- Laisser passer les attributs natifs utiles : `id`, `aria-*`, `disabled`, `type`.
- Donner une valeur par défaut sûre. Pour un bouton, `type="button"` évite d’envoyer un formulaire par accident.

Quand les options se multiplient, le composant fait sans doute deux métiers.

## Qui décide de sa valeur

Un champ est piloté par son parent, avec `value` et `onChange`, ou se gère seul, avec une valeur de départ. Choisir, et le dire dans son nom : `valeur` ou `valeurInitiale`.

Changer de mode en route crée des bugs difficiles à lire. En React, une `value` qui passe de `undefined` à un texte déclenche justement cet avertissement.

## Les effets

Un effet sert à se synchroniser avec l’extérieur : réseau, minuterie, écoute du navigateur, bibliothèque sans React. Pour le reste, il y a plus simple :

| Tentation | Mieux |
| --- | --- |
| Calculer un total dans un effet | Le calculer pendant le rendu |
| Réagir à un clic dans un effet | Le faire dans le gestionnaire du clic |
| Remettre l’état à zéro quand l’identifiant change | Donner `key={id}` au composant |
| Prévenir le parent après un changement | Appeler sa fonction au moment du changement |

Chaque effet qui commence quelque chose rend de quoi l’arrêter :

```jsx
useEffect(() => {
  const fermer = (e) => { if (e.key === 'Escape') onFermer() }
  document.addEventListener('keydown', fermer)
  return () => document.removeEventListener('keydown', fermer)
}, [onFermer])
```

Ne pas faire taire l’avertissement sur les dépendances. Il signale souvent une valeur ancienne que l’effet garde en mémoire.

## Les listes

`key` identifie une donnée, pas une position. Avec l’index, supprimer la première ligne laisse la saisie de la première dans la deuxième. Une clé tirée au hasard recrée tout à chaque rendu.

## Étendre l’existant

Dans l’ordre : utiliser le composant tel quel, lui passer du contenu, lui ajouter une variante utile à d’autres, et seulement ensuite en créer un nouveau.

Avant de modifier un composant partagé, chercher ses utilisations et ouvrir les plus différentes. Une marge ajoutée pour un écran déplace tous les autres : l’espace autour d’un composant appartient à celui qui le place.

## Signes d’alerte

- Le parent atteint l’intérieur de l’enfant avec un sélecteur CSS.
- Une valeur traverse quatre niveaux qui ne s’en servent pas.
- Le composant teste sur quelle page il se trouve.
- Un nom contient « et », « nouveau », « v2 » ou « final ».
