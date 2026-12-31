<img src="../../assets/detach-video.svg" alt="" width="180">

# Detach-video

[Français](#français) · [English](#english)

## Français

Votre agent réalise une courte vidéo animée, avec du son : annonce, démonstration de produit ou explication. Vous choisissez le concept, validez le storyboard, puis recevez un fichier MP4 à publier ou à envoyer.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video.jpg"><img src="../../assets/exemples/detach-video.webp" alt="Une carpe brodée point par point, à côté du déroulé de son film." width="600"></picture>

### Exemples de demandes

- « Annonce notre nouvelle fonctionnalité en 15 secondes. »
- « Explique le compostage dans une vidéo verticale. »
- « Fais une démo animée à partir de ces captures. »
- « Raconte cette anecdote en dix secondes, sous la forme d’une broderie qui prend vie. »
- « Vérifie que cette vidéo reste lisible sur téléphone. »
- « Filme notre site en vingt secondes pour annoncer la nouvelle version. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-video
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-video` dans Claude Code ou `$detach-video` dans Codex.

### Déroulement

Votre agent :

1. propose trois concepts différents, puis résume sur une page celui que vous retenez ;
2. prépare un storyboard, avec une image par scène ;
3. anime les scènes et place les effets sonores ;
4. vous montre une version provisoire, déjà sonorisée ;
5. enregistre la vidéo finale et la contrôle avant de vous la remettre.

Trois points de départ sont fournis : un grand décor que la caméra parcourt, une fenêtre d’ordinateur et un téléphone. La vidéo peut être en paysage, carrée ou verticale, en 1080p comme en 4K. Pour corriger un passage, inutile de tout réenregistrer.

Votre agent peut aussi filmer votre site ou votre application. La caméra s’approche d’un détail, laisse le reste dans le flou, puis passe au plan suivant. Seules les pages que vous avez le droit de montrer sont filmées : les pages de connexion et de paiement sont exclues, et aucun formulaire n’est envoyé. Si des visages apparaissent, demandez l’accord des personnes concernées.

Vous pouvez aussi demander un rendu fait main : broderie, papier découpé, peinture. Votre agent compose alors l’image point par point, ou trait par trait.

Les scènes peuvent s’enchaîner derrière un rideau, un volet ou un coup de peinture. Votre agent sait aussi monter une réaction en chaîne, où chaque objet fait tomber le suivant, et donner vie à un personnage qui respire et cligne des yeux.

Les dix effets sonores sont générés par le skill : vous n’avez aucun droit d’auteur à payer. La musique et la voix sont à fournir. Le volume de la musique baisse automatiquement dès que la voix commence.

Le contrôle fonctionne avec n’importe quel MP4. Il signale les images noires, figées ou étrangères à la scène, les flashs trop rapprochés et les problèmes de son. Pour une vidéo créée avec le skill, il mesure aussi la taille des textes et leur temps d’affichage, et signale une police manquante ou un texte caché.

Pour illustrer une page ou un README, demandez plutôt une boucle : une image animée légère, sans son, qui recommence sans coupure visible. Votre agent peut aussi incruster les sous-titres d’un fichier `.srt` ou tracer un trajet sur une carte.

Il vous faut Node.js 20, [ffmpeg](https://ffmpeg.org) et [Playwright](https://playwright.dev).

Ce skill ne détoure pas les images et ne monte pas de vidéos filmées. Pour une scène en 3D, utilisez [Detach-3d](../detach-3d/README.md#français). Pour une animation qui suit le défilement d’un site, utilisez [Detach-motion](../detach-motion/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent makes a short animated video with sound: an announcement, a product demo or an explainer. You pick the concept and approve the storyboard, and you get an MP4 ready to post or send.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-en.jpg"><img src="../../assets/exemples/detach-video-en.webp" alt="A koi embroidered stitch by stitch, next to the timeline of its film." width="600"></picture>

### Things to ask

- "Announce our new feature in 15 seconds."
- "Explain composting in a vertical video."
- "Make an animated demo from these screenshots."
- "Tell this story in ten seconds, as embroidery that comes to life."
- "Check that this video is readable on a phone."
- "Film our website in twenty seconds to announce the new version."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-video
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-video` in Claude Code or `$detach-video` in Codex.

### How it works

Your agent:

1. suggests three different concepts, then sums up your choice on one page;
2. makes a storyboard, with one picture per scene;
3. animates the scenes and adds sound effects;
4. shows you a rough cut, sound included;
5. records the final video and checks it before handing it over.

There are three starting points: a large canvas the camera travels across, a computer window and a phone. Videos can be landscape, square or vertical, in 1080p or 4K. If one section needs fixing, only that section is recorded again.

Your agent can also film your website or app. The camera moves in on a detail, leaves the rest out of focus, then cuts to the next shot. It only films pages you're allowed to show: sign-in and payment pages are left out, and no form is ever sent. If people's faces appear, ask for their consent first.

You can also ask for a handmade look, such as embroidery, cut paper or paint. Your agent then builds the picture stitch by stitch, or stroke by stroke.

Scenes can change behind a curtain, a shutter or a stroke of paint. Your agent can also build a chain reaction, where each object knocks over the next, or bring a character to life so it breathes and blinks.

The skill generates its ten sound effects itself, so there are no rights to clear. You supply any music or voice-over, and the music gets quieter automatically when the voice comes in.

The final check works on any MP4. It spots black or frozen passages, stray frames, rapid flashes and sound problems. For videos made with the skill, it also measures how large the text is and how long it stays on screen, and flags missing fonts and hidden text.

For a web page or a README, ask for a loop instead: a small, silent animation that repeats with no visible cut. Your agent can also burn in subtitles from an `.srt` file or trace a route on a map.

You'll need Node.js 20, [ffmpeg](https://ffmpeg.org) and [Playwright](https://playwright.dev).

The skill doesn't remove backgrounds or edit filmed footage. For a 3D scene, use [Detach-3d](../detach-3d/README.md#english). For an animation that follows scrolling on a website, use [Detach-motion](../detach-motion/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
