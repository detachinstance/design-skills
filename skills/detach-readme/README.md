<img src="../../assets/detach-readme.svg" alt="" width="180">

# Detach-readme

[Français](#français) · [English](#english)

## Français

Votre agent met de l’ordre dans la page d’accueil de votre dépôt GitHub : à quoi sert le projet, comment l’installer, par où commencer. Il peut aussi créer l’image de titre, un schéma ou une courte animation.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-readme.jpg"><img src="../../assets/exemples/detach-readme.webp" alt="Un long fichier devient une page d’accueil, avec une première commande à lancer." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-readme
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-readme` dans Claude Code ou `$detach-readme` dans Codex.

### Tout ce que vous pouvez demander

#### Écrire et remettre en ordre

<img src="../../assets/exemples/detach-readme-1.webp" alt="La page README garde l’utilité, l’aperçu et l’installation ; les tests et les versions passent dans un document pour l’équipe." width="480">

- Écrire ou réécrire la page d’accueil de votre dépôt GitHub<br><em>« Réécris le README de ce projet. »</em>
- Placer en haut l’utilité, un aperçu du résultat et l’installation
- Réduire l’installation au chemin le plus court, avec un premier exemple
- Déplacer les notes de l’équipe dans un autre fichier<br><em>« Ce README est trop long. Raccourcis-le. »</em>
- Relire un README et donner un avis, sans rien modifier<br><em>« Relis mon README sans rien modifier. »</em>
- Organiser un README en plusieurs langues

#### Créer les images

<img src="../../assets/exemples/detach-readme-2.webp" alt="Un schéma suit une photo reçue : au-delà de 5 Mo, elle est réduite avant d’être publiée." width="480">

- Créer une image de titre à partir du projet lui-même<br><em>« Crée une image de titre pour ce dépôt. »</em>
- Expliquer un fonctionnement par un schéma vérifié dans le code<br><em>« Explique l’architecture avec un schéma. »</em>
- Choisir la capture d’écran ou le résultat qui prouve l’utilité du projet
- Créer une courte animation GIF, avec une image fixe de remplacement<br><em>« Montre la fonction de recherche dans un GIF. »</em>
- Préparer deux versions d’une image, pour les thèmes clair et sombre
- Décrire chaque image pour les lecteurs d’écran

#### Contrôler avant de publier

<img src="../../assets/exemples/detach-readme-3.webp" alt="La même image de titre est lisible sur une page claire et illisible sur une page sombre." width="480">

- Trouver les liens cassés et les fichiers manquants<br><em>« Vérifie les liens de ce README. »</em>
- Montrer les images sur ordinateur et téléphone, en clair et en sombre
- Repérer clés d’accès, chemins personnels et noms de clients avant la mise en ligne
- Suivre l’installation dans un dossier vide pour vérifier qu’elle fonctionne<br><em>« Essaie l’installation comme un nouveau venu. »</em>

### Ce qu’il contrôle

- Liens : fichiers absents, titres introuvables dans la page, adresses sans https
- Images : absentes, sans description, de plus de 1 Mo (3 Mo pour un GIF) ou avec un contenu bloqué par GitHub
- Données à protéger : chemins personnels et clés d’accès
- Commandes précédées d’un $, qui se copient mal

### Déroulement

Votre agent :

1. parcourt le projet pour comprendre à qui il s’adresse et ce qu’il permet de faire ;
2. place l’essentiel en haut : l’utilité, un aperçu du résultat, l’installation ;
3. déplace ou retire les informations réservées à l’équipe, et vous l’indique ;
4. crée uniquement les images utiles ;
5. contrôle les liens, les ancres et la lisibilité des images sur ordinateur et sur téléphone, en thème clair et sombre.

Le fichier n’est mis en ligne que si vous le demandez.

### À savoir avant de commencer

Il vous faut [Node.js 20](https://nodejs.org) pour les contrôles. Pour visualiser les images, ajoutez [Playwright](https://playwright.dev) et un navigateur comme Chrome ; pour créer des GIF, il faut aussi [FFmpeg](https://ffmpeg.org).

- Le contrôle des liens ne visite pas les sites web : une adresse externe qui ne répond plus n’est pas signalée.
- La lisibilité des images n’est pas mesurée : votre agent l’évalue en regardant des captures.
- Ce skill ne crée ni site web, ni documentation de référence, ni série d’icônes.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent sorts out the front page of your GitHub repository: what the project does, how to install it and where to start. It can also make a title image, a diagram or a short animation.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-readme-en.jpg"><img src="../../assets/exemples/detach-readme-en.webp" alt="A long file becomes a front page, with a first command to run." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-readme
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-readme` in Claude Code or `$detach-readme` in Codex.

### Everything you can ask for

#### Write and reorganise

<img src="../../assets/exemples/detach-readme-1-en.webp" alt="The README keeps what the project does, a preview and how to install it; tests and versions move to a team document." width="480">

- Write or rewrite the front page of your GitHub repository<br><em>“Rewrite the README for this project.”</em>
- Put the purpose, a look at the result and the install steps first
- Cut installation to the shortest path, with a first example
- Move team notes to another file<br><em>“This README is too long. Shorten it.”</em>
- Review a README and report back, without changing anything<br><em>“Review my README, but don’t change anything.”</em>
- Organise a README in several languages

#### Make the pictures

<img src="../../assets/exemples/detach-readme-2-en.webp" alt="A diagram follows an incoming photo: over 5 MB, it is resized before it is published." width="480">

- Make a title image from the project itself<br><em>“Make a title image for this repository.”</em>
- Explain how something works with a diagram checked against the code<br><em>“Explain the architecture with a diagram.”</em>
- Choose the screenshot or output that proves what the project does
- Make a short GIF, with a still image as an alternative<br><em>“Show the search feature in a GIF.”</em>
- Prepare two versions of a picture, for light and dark themes
- Describe each picture for screen readers

#### Check before publishing

<img src="../../assets/exemples/detach-readme-3-en.webp" alt="The same title image is readable on a light page and unreadable on a dark one." width="480">

- Find broken links and missing files<br><em>“Check the links in this README.”</em>
- Show the pictures on desktop and mobile, in light and dark
- Spot access keys, personal paths and client names before you publish
- Follow the install steps in an empty folder to check they work<br><em>“Try the install steps as a newcomer would.”</em>

### What it checks

- Links: missing files, headings that do not exist, addresses without https
- Pictures: missing, with no description, over 1 MB (3 MB for a GIF) or containing something GitHub blocks
- Data to protect: personal paths and access keys
- Commands that start with $ and copy badly

### How it works

Your agent:

1. looks through the project to see who it’s for and what it lets them do;
2. puts the essentials first: the purpose, a look at the result, how to install it;
3. moves or removes notes meant for the team, and tells you what changed;
4. makes only the images that help;
5. checks links, anchors and how readable the images are on desktop and mobile, in light and dark themes.

Nothing goes online unless you ask for it.

### Before you start

You’ll need [Node.js 20](https://nodejs.org) for the checks. To look at the images, add [Playwright](https://playwright.dev) and a browser such as Chrome; to make GIFs, you’ll need [FFmpeg](https://ffmpeg.org) as well.

- The link check doesn’t visit websites, so a dead external link isn’t reported.
- Image readability isn’t measured: your agent judges it by looking at screenshots.
- This skill doesn’t make websites, reference documentation or icon sets.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
