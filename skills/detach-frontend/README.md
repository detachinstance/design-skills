# Detach-frontend

Un skill en français pour les agents de code. Il les aide à corriger le front-end à la source, puis à vérifier le résultat à l’écran.

## Ce qu’il couvre

- **Composants** : trouver la bonne place du code et supprimer l’ancien après une migration.
- **Style** : appliquer une maquette sans texte coupé ni bouton qui saute.
- **États et données** : chargement, erreur, réponses dans le désordre, enregistrement réel.
- **Interface en français** : espaces, prix, dates, pluriels, tri et saisie.
- **Menus, animations, premier affichage** : position, fluidité, poids.
- **Tests** : garder ceux qui trouvent de vrais problèmes.

L’agent lit la règle utile à la tâche, pas toute la documentation.

## L’installer

```sh
npx skills add detachinstance/skills --skill detach-frontend
```

## L’utiliser

Demandez une correction normalement :

```text
La liste affiche « Aucun résultat » avant de charger. Corrige-la.
```

Ou nommez-le :

```text
Utilise $detach-frontend pour relire ce formulaire, sans modifier le code.
```

## Contrôler une mise en page

Le script repère débordements, textes coupés et éléments qui se chevauchent. Il demande Node.js et Playwright, déjà présent dans votre projet ou indiqué avec `--playwright`.

```sh
node scripts/check_layout.mjs --url http://127.0.0.1:3000 --viewport 1280x800,390x844 --stress
```

Il lit la page et ne modifie pas vos fichiers. Ses messages sont en anglais. Un résultat `PASS` ne remplace pas un regard sur l’écran.

## Ce qu’il ne fait pas

Il ne choisit pas un style visuel et ne conçoit pas un parcours. Il ne traite pas le build, le déploiement, les dépendances, la sécurité ou le back-end seuls. Il ne demande ni compte ni clé.

## Origine

Adapté de [oil-frontend](https://github.com/oil-oil/oil-frontend), par oil-oil, version `5dfe51e` du 16 décembre 2026. Les textes ont été réécrits en français. Les pages « Interface en français » et « Vérifier à l’écran » sont de Detach Instance. Les deux scripts sont ceux d’origine, sans modification. Oil n’est pas associé à cette édition.

Licence [MIT](LICENSE).
