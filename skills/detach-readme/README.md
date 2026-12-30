<img src="../../assets/detach-readme.svg" alt="" width="180">

# Detach-readme

[Français](#français) · [English](#english)

## Français

Votre agent met de l’ordre dans la page d’accueil de votre dépôt GitHub : à quoi sert le projet, comment l’installer, par où commencer. Il peut aussi créer l’image de titre, un schéma ou une courte animation.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-readme.jpg"><img src="../../assets/exemples/detach-readme.webp" alt="Un long fichier devient une page d’accueil, avec une première commande à lancer." width="600"></picture>

### Exemples de demandes

- « Réécris le README de ce projet. »
- « Relis mon README sans rien modifier. »
- « Crée une image de titre pour ce dépôt. »
- « Explique l’architecture avec un schéma. »
- « Montre la fonction de recherche dans un GIF. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-readme
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-readme` dans Claude Code ou `$detach-readme` dans Codex.

### Déroulement

Votre agent :

1. parcourt le projet pour comprendre à qui il s’adresse et ce qu’il permet de faire ;
2. place l’essentiel en haut : l’utilité, un aperçu du résultat, l’installation ;
3. déplace ou retire les informations réservées à l’équipe, et vous l’indique ;
4. crée uniquement les images utiles ;
5. contrôle les liens, les ancres et la lisibilité des images sur ordinateur et sur téléphone, en thème clair et sombre.

Le fichier n’est mis en ligne que si vous le demandez.

### Prérequis

Les contrôles nécessitent Node.js 20. Pour visualiser les images, il faut aussi [Playwright](https://playwright.dev) et un navigateur comme Chrome. Les GIF demandent en plus [FFmpeg](https://ffmpeg.org).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent sorts out the front page of your GitHub repository: what the project does, how to install it and where to start. It can also make a title image, a diagram or a short animation.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-readme-en.jpg"><img src="../../assets/exemples/detach-readme-en.webp" alt="A long file becomes a front page, with a first command to run." width="600"></picture>

### Things to ask

- "Rewrite the README for this project."
- "Review my README, but don't change anything."
- "Make a title image for this repository."
- "Explain the architecture with a diagram."
- "Show the search feature in a GIF."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-readme
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-readme` in Claude Code or `$detach-readme` in Codex.

### How it works

Your agent:

1. looks through the project to see who it's for and what it lets them do;
2. puts the essentials first: the purpose, a look at the result, how to install it;
3. moves or removes notes meant for the team, and tells you what changed;
4. makes only the images that help;
5. checks links, anchors and how readable the images are on desktop and mobile, in light and dark themes.

Nothing goes online unless you ask for it.

### Requirements

The checks need Node.js 20. Looking at the images also takes [Playwright](https://playwright.dev) and a browser such as Chrome. GIFs need [FFmpeg](https://ffmpeg.org) as well.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
