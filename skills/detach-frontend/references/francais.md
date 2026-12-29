# Interface en français

> À lire quand la tâche touche des textes, dates, prix, nombres, listes triées, recherches ou saisies en français.

Le ton et le choix des mots suivent les règles du produit. Cette page traite de ce qui casse dans le code.

## Longueur

Le français prend souvent plus de place que l’anglais. Vérifier les boutons, onglets, en-têtes de tableau et messages d’erreur avec le vrai texte. Élargir ou passer à la ligne avant d’abréger.

## Typographie

- Espace insécable avant `:` et à l’intérieur des guillemets « ». Espace fine insécable avant `;`, `!` et `?`. Si la police rend mal l’espace fine, utiliser partout l’insécable ordinaire.
- Espace insécable entre un nombre et ce qu’il compte : « 3 jours », « 20 places », « 45 € ». Dans « 3 h 30 », les deux espaces sont insécables.
- Une période s’écrit avec un tiret demi-cadratin : « 1973–2022 ».
- Rendre ces espaces visibles dans le code : `\u00a0` et `\u202f` en JavaScript, JSON ou Python, `&nbsp;` et `&#8239;` en HTML, ou une fonction commune. Une espace spéciale invisible se perd au premier copier-coller.
- Apostrophe courbe `’` dans les textes affichés, si le produit suit cette règle. Ne pas toucher aux identifiants, aux clés ni aux données saisies.
- Majuscule au premier mot seulement : « Voir les formations », pas « Voir Les Formations ».
- Garder les accents des capitales. Vérifier que `É` n’est pas rogné par un `line-height` serré avec `overflow: hidden`.
- Poser `lang="fr"` sur la page, ou sur le passage. La césure et la lecture vocale en dépendent.

## Nombres, prix et dates

En JavaScript, utiliser `Intl`, sans assembler les chaînes à la main. Dans un autre langage, garder la fonction du projet si elle donne le même résultat.

```js
new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(1234.5)
// 1 234,50 €

new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' }).format(date)
// 4 mars 2027
```

- `Intl` place `U+202F` entre les milliers et `U+00A0` avant `€` et `%`. Un test qui compare avec une espace ordinaire échoue alors que l’écran est juste.
- L’usage français est « 1er mars », mais `Intl` écrit « 1 mars ». Corriger ce cas dans la fonction commune.
- `new Date('2027-03-04')` désigne minuit **UTC** : affichée à New York, elle devient le 3 mars. Pour un jour sans heure, garder la chaîne ou fixer le fuseau.
- Pour une session, dire si l’heure est celle du lieu ou celle du lecteur.
- La semaine commence le lundi.
- Un arrondi ne doit pas changer un prix : 4 900 € pour 8 personnes font 612,50 € chacune, pas 613 €. Afficher les centimes dès qu’ils existent, ou écrire « environ ».
- Préciser HT ou TTC quand le montant l’exige. Ne pas deviner le taux : demander.

## Pluriels

En français, 0 et 1 prennent le singulier : « 0 place », « 1 place », « 2 places ». Le test anglais `n === 1` écrit « 0 places ».

```js
const regle = new Intl.PluralRules('fr')
const place = (n) => `${n}\u00a0${regle.select(n) === 'one' ? 'place' : 'places'}`
```

`select()` renvoie aussi `many`, par exemple pour 1 000 000 : le traiter comme un pluriel. Accorder toute la phrase, pas seulement le nom : « 2 places restantes ». Pour zéro, une phrase entière est souvent plus claire : « Complet ».

## Tri et recherche

- Trier avec `new Intl.Collator('fr').compare`. Un `sort()` simple place « Élodie » après « Zoé ».
- Dans une recherche, « elodie » doit trouver « Élodie » : comparer des versions sans accents, afficher l’original. `œ` et `æ` ne se décomposent pas avec `normalize('NFD')` ; les remplacer par `oe` et `ae` si ces mots existent dans les données.

```js
const cle = (t) => t.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
  .normalize('NFD').replace(/\p{Diacritic}/gu, '')
```

## Saisie

- `parseFloat('12,5')` renvoie `12`. Accepter la virgule, retirer les espaces des milliers, puis valider.
- Code postal, téléphone et SIRET sont du **texte** : `01000` devient `1000` en nombre. Utiliser `inputmode="numeric"`, pas `type="number"`.
- Accepter `06 12 34 56 78`, `0612345678` et `+33 6 12 34 56 78`. Nettoyer dans le code, sans gronder l’utilisateur. Ne pas refuser un numéro étranger sans raison métier.
- Un nom peut contenir accents, espaces, traits d’union et apostrophes : « Jean-Noël d’Hérouville » est valide.
- Une erreur dit quoi faire : « Indiquez une adresse e-mail complète, par exemple nom@domaine.fr. »

## Traduction

- Une phrase traduisible est une phrase entière avec ses variables. Des morceaux collés empêchent l’accord et l’ordre des mots.
- Ne pas traduire les valeurs lues par le code (`status: "queued"`) : traduire leur libellé.
- Chercher les restes : `title`, `alt`, `aria-label`, `placeholder`, messages du serveur, e-mails, titre d’onglet.

## Vérifier

Un nom accentué, un prix à quatre chiffres, zéro, un, deux, le texte le plus long, le plus petit écran. Regarder les retours à la ligne : aucune ligne ne commence par `?` ou `€`, et aucun nombre n’est séparé de ce qu’il compte.
