<img src="../../assets/detach-icon.svg" alt="" width="180">

# Detach-icon

[Français](#français) · [English](#english)

## Français

Votre agent crée une série d’icônes cohérente à partir de votre logo, de vos dessins ou d’un style de votre choix. Il les dessine en SVG ou les fait générer par votre outil d’images. Il peut aussi animer des icônes déjà dessinées, au survol ou au clic.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-icon.jpg"><img src="../../assets/exemples/detach-icon.webp" alt="Le dessin est encré, puis colorié. Toute la série suit. Trois icônes s’animent ensuite au passage du curseur." width="600"></picture>

### Exemples de demandes

- « Dessine huit icônes pour nos rubriques, dans le style du logo. »
- « Ajoute trois autocollants à cette série. »
- « Vérifie que ces icônes vont bien ensemble. »
- « Crée seize icônes en 3D douce pour nos pages d’accueil. »
- « Découpe cette planche en images transparentes. »
- « Anime cette icône au survol, sans changer le dessin. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-icon
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-icon` dans Claude Code ou `$detach-icon` dans Codex.

### Déroulement

Votre agent :

1. relève le trait, les couleurs et les angles de vos dessins existants ;
2. vous soumet la liste des objets avant de dessiner ;
3. réalise trois icônes d’essai et attend votre accord ;
4. dessine les autres en SVG, ou en fait générer jusqu’à seize par image, puis les découpe et retire le fond ;
5. compare l’ensemble de la série.

Avec Playwright, il mesure aussi chaque icône telle qu’elle s’affiche : épaisseur réelle des traits, marges et surface colorée.

Si vous partez de zéro, vous avez le choix entre neuf styles, du simple trait à la photo.

Certains outils d’images sont payants : votre agent vous demande votre accord avant de les utiliser. Si une clé d’accès est nécessaire, enregistrez-la vous-même sur votre ordinateur et ne la collez jamais dans la conversation.

### Icônes animées

Chaque icône fait une seule fois le geste de l’objet qu’elle représente : un clap se ferme, un tampon s’abaisse. Elle revient ensuite au dessin d’origine. Trois exemples sont fournis dans le dossier [`assets/animated`](assets/animated).

L’animation se déclenche au survol, au clavier ou au clic. Elle reste désactivée pour les personnes qui ont réduit les animations sur leur appareil. Un script compare l’icône animée à l’original et repère les à-coups.

Une petite pièce, comme l’aiguille d’une boussole, bouge trop peu pour être visible à 24 pixels. Les animations ont été testées dans Chrome, pas encore dans Safari ni dans Firefox.

### Prérequis

Le contrôle des fichiers SVG nécessite Node.js 20, et celui des animations, [Playwright](https://playwright.dev) en plus. La découpe des planches nécessite Python et [uv](https://docs.astral.sh/uv/). Pour les images aux contours doux, un outil et un modèle d’environ 180 Mo sont téléchargés à la première utilisation.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent creates a matching set of icons from your logo, your drawings or a style you choose. It draws them in SVG or generates them with your image tool. It can also animate finished icons on hover or click.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-icon.jpg"><img src="../../assets/exemples/detach-icon.webp" alt="The drawing is inked, then coloured. The rest of the set follows. Then three icons move as the pointer reaches them." width="600"></picture>

### Things to ask

- "Draw eight icons for our sections, in the style of our logo."
- "Add three stickers to this set."
- "Check that these icons look right together."
- "Make sixteen soft 3D icons for our welcome pages."
- "Cut this sheet into transparent images."
- "Make this icon move on hover, without changing the drawing."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-icon
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-icon` in Claude Code or `$detach-icon` in Codex.

### How it works

Your agent:

1. notes the line weight, colours and corners of your existing artwork;
2. shows you the list of objects before it draws anything;
3. makes three sample icons and waits for your go-ahead;
4. draws the rest in SVG, or generates up to sixteen per image, then cuts them out and removes the background;
5. compares the full set.

With Playwright, it also measures each icon as it appears on screen: the real line thickness, the margins and how much of the frame is filled.

If you're starting from scratch, you can choose from nine styles, from simple line art to photos.

Some image tools cost money, so your agent asks before using them. If you need an access key, save it on your computer yourself and never paste it into the chat.

### Animated icons

Each icon does what the real object does, once: a clapperboard snaps shut, a rubber stamp presses down. Then it returns to the original drawing. There are three examples in [`assets/animated`](assets/animated).

The animation plays on hover, keyboard focus or click. It stays off for people who have reduced motion on their device. A script compares the animated icon with the original and looks for jumps.

A small part, such as a compass needle, moves too little to be seen at 24 pixels. The animations have been tested in Chrome, but not yet in Safari or Firefox.

### Requirements

Checking SVG files requires Node.js 20. Checking animations also requires [Playwright](https://playwright.dev). Cutting up sheets requires Python and [uv](https://docs.astral.sh/uv/). For images with soft edges, a tool and a model of about 180 MB are downloaded the first time.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
