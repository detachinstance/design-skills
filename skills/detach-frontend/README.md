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

1. Il reproduit le problème, ou précise ce qu’il faut construire.
2. Il lit la page utile, parmi quatorze pages courtes : six par problème, sept par sujet et une pour vérifier.
3. Il change le nécessaire, sans toucher au reste.
4. Il contrôle le résultat à l’écran et vous dit ce qu’il n’a pas pu vérifier.

Il ne crée pas d’identité visuelle et ne s’occupe pas du serveur ni de l’hébergement.

## Contrôler une page vous-même

```sh
node scripts/controler.mjs https://exemple.fr --textes-longs --captures captures
```

Le script cherche à trois tailles d’écran :

- ce qui déborde de la page ;
- les textes coupés, superposés ou hors de l’écran ;
- les boutons recouverts, trop petits ou sans nom ;
- les images absentes et les erreurs JavaScript ;
- le texte qui ne suit pas la taille choisie dans le navigateur, avec `--grand-texte` ;
- les espaces insécables oubliées dans un texte français.

Il demande Node.js 20 et Playwright, déjà dans votre projet ou indiqué avec `--playwright`. Il ne modifie rien et bloque les envois de la page. Il ne remplace pas un regard sur l’écran.

## Licence

Gratuit pour vos projets, même commerciaux. La revente et la publication d’une version modifiée demandent notre accord : lisez la [licence](LICENSE).
