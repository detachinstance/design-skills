<img src="../../assets/detach-icon.svg" alt="" width="180">

# Detach-icon

[Français](#français) · [English](#english)

## Français

Montrez vos icônes ou votre marque à votre agent. Avec ce skill, il choisit un style avec vous, puis fixe les règles de la famille et les essaie sur trois icônes. Il dessine ensuite les autres en SVG ou les prépare avec votre outil d’images.

### Exemples de demandes

- « Dessine huit icônes pour nos rubriques, dans le style du logo. »
- « Ajoute trois autocollants à cette série. »
- « Vérifie que ces icônes vont ensemble. »
- « Fais seize icônes en 3D douce pour nos pages d’accueil. »
- « Découpe cette planche en images transparentes. »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-icon
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-icon` dans Claude Code ou `$detach-icon` dans Codex.

### Ce que fait votre agent

1. Il regarde vos dessins ou votre site et note leurs règles : trait, couleurs, angles. Si vous n’avez pas de marque, il part de l’un des neuf styles prévus, du simple trait à la photo.
2. Il vous montre la liste des objets avant de dessiner.
3. Il fait trois icônes d’essai et attend votre accord.
4. Il dessine en SVG, ou fait créer jusqu’à seize icônes par image, puis les découpe et enlève le fond.
5. Il compare toute la série à la fin.

Créer des images avec un outil extérieur peut être payant : votre agent vous demande votre accord avant. Si le service demande une clé d’accès, enregistrez-la vous-même sur votre ordinateur et ne la collez jamais dans la conversation.

### Ce qu’il faut sur votre ordinateur

Le contrôle des fichiers SVG demande Node.js 20, et la découpe des planches demande Python et [uv](https://docs.astral.sh/uv/). Pour les images aux bords doux, la découpe télécharge un outil et un modèle d’environ 180 Mo à la première utilisation.

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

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
