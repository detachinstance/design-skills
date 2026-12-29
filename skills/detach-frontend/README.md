<img src="../../assets/detach-frontend.svg" alt="" width="180">

# Detach-frontend

Décrivez ce qui ne va pas dans votre interface. Votre agent cherche la cause, la corrige et vérifie le résultat à l’écran.

## Exemples de demandes

- « Ce formulaire perd des inscriptions. Trouve pourquoi et répare-le. »
- « La page déborde sur mon téléphone. »
- « Ajoute une fenêtre de confirmation avant la suppression. »
- « L’accueil met trop de temps à s’afficher. »
- « Relis ce code et dis-moi ce qui peut casser, sans rien modifier. »

## Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-frontend
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-frontend` dans Claude Code ou `$detach-frontend` dans Codex.

## Ce que fait votre agent

1. Il reproduit le problème avant de toucher au code.
2. Il corrige la cause, sans modifier le reste.
3. Il vérifie la page à plusieurs tailles d’écran.
4. Il vous dit ce qu’il n’a pas pu vérifier.

Il soigne aussi les détails du français : prix, dates, pluriels, accents et espaces.

Pour créer une identité visuelle ou régler un serveur, choisissez un autre outil.

## Contrôler une page vous-même

Le skill contient un script qui cherche les défauts visibles. Il faut Node.js 20 et [Playwright](https://playwright.dev), l’outil qui ouvre le navigateur.

Dans Claude Code, lancez depuis votre projet :

```sh
node .claude/skills/detach-frontend/scripts/controler.mjs https://exemple.fr
```

Avec un autre agent, remplacez le début du chemin par le dossier où le skill est installé.

Le script signale :

- les blocs et les textes qui débordent, se coupent ou se superposent ;
- les boutons recouverts, trop petits ou sans nom ;
- les images absentes et les erreurs JavaScript ;
- les espaces insécables oubliées en français.

Ajoutez une option pour aller plus loin :

| Option | Effet |
| --- | --- |
| `--textes-longs` | Essaie la page avec des textes plus longs |
| `--grand-texte` | Essaie la page avec un texte deux fois plus grand |
| `--captures images` | Enregistre une image de chaque écran dans le dossier `images` |

Le script ne modifie pas vos fichiers et n’envoie aucun formulaire. Regardez quand même la page : il ne voit pas tous les défauts.

## Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).
