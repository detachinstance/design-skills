<img src="../../assets/detach-frontend.svg" alt="" width="180">

# Detach-frontend

Votre agent trouve la vraie cause d’un problème d’interface, la corrige, puis vérifie le résultat à l’écran.

## Ce que vous pouvez lui demander

- « Ce formulaire perd des inscriptions. Trouve pourquoi et répare-le. »
- « La page déborde sur mon téléphone. »
- « Le menu ne se ferme pas au clavier. »
- « L’accueil met trop de temps à s’afficher. »
- « Relis ce code et dis-moi ce qui peut casser, sans rien modifier. »

Il connaît aussi les règles d’une interface en français : prix, dates, pluriels, accents, tri et espaces.

## L’installer

```sh
npx skills add detachinstance/skills --skill detach-frontend
```

Décrivez ensuite votre problème normalement. Pour être sûr qu’il l’utilise, ajoutez son nom : `$detach-frontend` dans Codex, `/detach-frontend` dans Claude Code.

## Comment il travaille

1. Il reproduit le problème.
2. Il lit la page utile, parmi neuf pages courtes.
3. Il répare la cause, sans toucher au reste.
4. Il regarde le résultat à l’écran et vous dit ce qu’il n’a pas pu vérifier.

Il ne crée pas d’identité visuelle et ne s’occupe pas du serveur ni de l’hébergement. Il ne contient que des textes : aucun programme, aucun compte, aucune clé.

## Licence

Gratuit pour vos projets, même commerciaux. La revente et la publication d’une version modifiée demandent notre accord : lisez la [licence](LICENSE).
