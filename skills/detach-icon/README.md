<img src="../../assets/detach-icon.svg" alt="" width="180">

# Detach-icon

[Français](#français) · [English](#english)

## Français

Votre agent crée une série d’icônes cohérente à partir de votre logo, de vos dessins ou d’un style de votre choix. Il les dessine en SVG ou les fait générer par votre outil d’images.

### Exemples de demandes

- « Dessine huit icônes pour nos rubriques, dans le style du logo. »
- « Ajoute trois autocollants à cette série. »
- « Vérifie que ces icônes vont bien ensemble. »
- « Crée seize icônes en 3D douce pour nos pages d’accueil. »
- « Découpe cette planche en images transparentes. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/skills --skill detach-icon
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-icon` dans Claude Code ou `$detach-icon` dans Codex.

### Déroulement

Votre agent :

1. relève le trait, les couleurs et les angles de vos dessins existants ;
2. vous soumet la liste des objets avant de dessiner ;
3. réalise trois icônes d’essai et attend votre accord ;
4. dessine les autres en SVG, ou en fait générer jusqu’à seize par image, puis les découpe et retire le fond ;
5. compare l’ensemble de la série.

Si vous partez de zéro, vous avez le choix entre neuf styles, du simple trait à la photo.

Certains outils d’images sont payants : votre agent vous demande votre accord avant de les utiliser. Si une clé d’accès est nécessaire, enregistrez-la vous-même sur votre ordinateur et ne la collez jamais dans la conversation.

### Prérequis

Le contrôle des fichiers SVG nécessite Node.js 20. La découpe des planches nécessite Python et [uv](https://docs.astral.sh/uv/). Pour les images aux contours doux, un outil et un modèle d’environ 180 Mo sont téléchargés à la première utilisation.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Show your agent your icons or your brand. With this skill, it chooses a style with you, then sets the rules of the family and tries them on three icons. After that, it draws the others in SVG or prepares them with your image tool.

### Example requests

- "Draw eight icons for our sections, in the style of the logo."
- "Add three stickers to this set."
- "Check that these icons belong together."
- "Make sixteen soft 3D icons for our welcome pages."
- "Cut this sheet into transparent images."

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-icon
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-icon` in Claude Code or `$detach-icon` in Codex.

### What your agent does

1. It looks at your drawings or your site and notes their rules: lines, colours, corners. If you have no brand, it starts from one of nine styles, from a simple line to a photo.
2. It shows you the list of objects before drawing.
3. It makes three trial icons and waits for your approval.
4. It draws in SVG, or has up to sixteen icons made per image, then cuts them out and removes the background.
5. It compares the whole set at the end.

Creating images with an outside tool may cost money: your agent asks for your agreement first. If the service needs an access key, save it yourself on your computer and never paste it in the conversation.

### What you need on your computer

Checking SVG files needs Node.js 20, and cutting sheets needs Python and [uv](https://docs.astral.sh/uv/). For images with soft edges, cutting downloads a tool and a model of about 180 MB the first time.

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
