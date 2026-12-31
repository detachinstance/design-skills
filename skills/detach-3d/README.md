<img src="../../assets/detach-3d.svg" alt="" width="180">

# Detach-3d

[Français](#français) · [English](#english)

## Français

Votre agent crée une image, un petit film ou des icônes animées en 3D avec Blender, sans que vous ayez à ouvrir le logiciel. Vous décrivez la scène, il fabrique le décor, règle la lumière et place la caméra.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d.jpg"><img src="../../assets/exemples/detach-3d.webp" alt="À gauche, l’autocollant. À droite, la boussole en volume qui en est tirée." width="600"></picture>

### Exemples de demandes

- « Fais un film de cinq secondes avec une tasse en pâte à modeler qui s’étire. »
- « Mets notre flacon en scène sur un fond rose, au format vertical. »
- « Crée l’image d’un gâteau tricoté pour la couverture. »
- « Voici le modèle 3D de notre lampe : filme-la dans une chambre, la nuit. »
- « Montre l’intérieur de notre enceinte : les pièces s’écartent une à une. »
- « Anime ces trois icônes en 3D, en boucle et sur fond transparent, pour notre page d’accueil. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-3d
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-3d` dans Claude Code ou `$detach-3d` dans Codex.

### Déroulement

Votre agent :

1. choisit avec vous le sujet, l’histoire, la matière et le temps de calcul acceptable ;
2. fabrique la scène et vous montre une planche d’images en petit format ;
3. repère les trois points les plus faibles, les corrige, puis recommence au moins trois fois ;
4. calcule une image définitive et vous annonce la durée totale ;
5. lance le calcul du film, puis contrôle le résultat.

Argile, papier, laine, tissu, bois, métal et verre sont prêts à l’emploi. Vous pouvez aussi fournir votre propre modèle, au format `.glb` ou `.blend` : votre fichier n’est jamais modifié.

Pendant les essais, l’outil mesure aussi le cadrage : l’objet principal est-il coupé, trop petit, caché ou suspendu dans le vide ? Il signale les défauts, mais ne dit pas si l’image est belle.

Les icônes sont livrées en WebP animé, avec une image fixe en PNG pour les visiteurs qui préfèrent limiter les animations. Nous avons vérifié la lecture dans Chrome, pas dans Safari ni dans Firefox.

Un film de quelques secondes demande de quelques minutes à plusieurs heures de calcul, selon la scène et l’ordinateur. En cas d’interruption, le travail déjà fait est conservé.

Il vous faut [Blender 5](https://www.blender.org), qui est gratuit, Node.js 20 et [ffmpeg](https://ffmpeg.org).

Le film est muet. Pour y ajouter une musique, une voix ou un titre, utilisez [Detach-video](../detach-video/README.md#français). Ce skill ne prépare pas de pièces pour l’impression 3D et ne crée pas d’objets à faire tourner dans une page web. Pour des icônes plates, utilisez [Detach-icon](../detach-icon/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent makes 3D pictures, short films and animated icons with Blender, and you never have to open the program. You describe the scene; it builds the set, lights it and places the camera.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-3d.jpg"><img src="../../assets/exemples/detach-3d.webp" alt="On the left, the sticker. On the right, the 3D compass made from it." width="600"></picture>

### Things to ask

- "Make a five-second film of a clay cup stretching."
- "Put our bottle on a pink set, in vertical format."
- "Make a picture of a knitted cake for the cover."
- "Here's the 3D model of our lamp. Film it in a bedroom at night."
- "Show what's inside our speaker, with the parts moving apart one by one."
- "Animate these three icons in 3D for our home page: looping, transparent background."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-3d
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-3d` in Claude Code or `$detach-3d` in Codex.

### How it works

Your agent:

1. agrees with you on the subject, the story, the material and how long you're willing to wait;
2. builds the scene and shows you a sheet of small pictures;
3. finds the three weakest points, fixes them, and does it again at least three times;
4. renders one final frame and tells you how long the whole film will take;
5. renders the film, then checks it.

Clay, paper, wool, cloth, wood, metal and glass come ready to use. You can also supply your own model as a `.glb` or `.blend` file. Your file is never changed.

While it works, the tool also measures the framing: is the main object cut off, too small, hidden or hanging in mid-air? It points out faults, but it can't tell you whether the picture is any good.

Icons come as animated WebP files, each with a PNG still for visitors who prefer less motion. We've checked that they play in Chrome, but not in Safari or Firefox.

A few seconds of film take anywhere from a few minutes to several hours to render, depending on the scene and your computer. If it's interrupted, finished frames are kept.

You'll need [Blender 5](https://www.blender.org), which is free, Node.js 20 and [ffmpeg](https://ffmpeg.org).

The film is silent. To add music, a voice-over or a title, use [Detach-video](../detach-video/README.md#english). The skill doesn't prepare parts for 3D printing or make objects that visitors can rotate on a web page. For flat icons, use [Detach-icon](../detach-icon/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
