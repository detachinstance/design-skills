<img src="../../assets/detach-video.svg" alt="" width="180">

# Detach-video

[Français](#français) · [English](#english)

## Français

Votre agent réalise une courte vidéo animée, avec du son : annonce, démonstration de produit ou explication. Vous choisissez le concept, validez le storyboard, puis recevez un fichier MP4 à publier ou à envoyer.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video.jpg"><img src="../../assets/exemples/detach-video.webp" alt="Une carpe brodée point par point, à côté du déroulé de son film." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-video
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-video` dans Claude Code ou `$detach-video` dans Codex.

### Tout ce que vous pouvez demander

#### Trouver l’histoire

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-1.jpg"><img src="../../assets/exemples/detach-video-1.webp" alt="Un storyboard de quatre images s’anime : une feuille s’envole, devient un bateau en papier, traverse la pluie et arrive en mer." width="480"></picture>

- Proposer trois concepts qui racontent des histoires différentes<br><em>« Annonce notre nouvelle fonctionnalité en 15 secondes. »</em>
- Résumer le film sur une page : public, histoire, durée, sources
- Dessiner un storyboard, avec une image par scène<br><em>« Montre-moi le storyboard avant d’animer. »</em>
- Construire une histoire vraie d’une minute, racontée par une voix
- Signaler à l’écran les chiffres inventés et préparer les crédits

#### Animer les scènes

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-2.jpg"><img src="../../assets/exemples/detach-video-2.webp" alt="La caméra s’approche en biais de la page d’un restaurant. Le bouton Réserver reste net, le reste devient flou." width="480"></picture>

- Filmer un site ou une application de près, en laissant le reste dans le flou<br><em>« Filme notre site en vingt secondes pour annoncer la nouvelle version. »</em>
- Animer une démonstration sur ordinateur ou téléphone : pointeur, clics, saisie<br><em>« Fais une démo animée à partir de ces captures. »</em>
- Parcourir un grand décor avec une caméra qui s’approche ou recule
- Animer des titres, des chiffres et des objets l’un après l’autre
- Intégrer vos photos, votre logo et vos extraits vidéo
- Composer une image d’aspect fait main, point par point : broderie, papier découpé, peinture<br><em>« Raconte cette anecdote en dix secondes, sous la forme d’une broderie qui prend vie. »</em>
- Changer de scène par un décor qui bouge, un rideau, un volet ou un coup de peinture
- Monter une réaction en chaîne, où chaque objet entraîne le suivant jusqu’à votre message
- Donner vie à un personnage qui respire, cligne des yeux, marche et saisit des objets
- Tracer un trajet sur une carte

#### Ajouter le son et les sous-titres

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-3.jpg"><img src="../../assets/exemples/detach-video-3.webp" alt="Sous le film, trois pistes sonores : la musique baisse quand la voix parle, et des points marquent les effets. Les sous-titres suivent la voix." width="480"></picture>

- Ajouter des effets sonores, parmi dix créés par le skill, sans droits d’auteur à payer
- Ajouter votre musique, qui baisse quand la voix parle<br><em>« Mets cette musique et baisse-la pendant la voix. »</em>
- Caler les images sur l’enregistrement d’une voix
- Composer quelques notes si vous n’avez pas de musique
- Incruster les sous-titres d’un fichier .srt ou .vtt

#### Contrôler et livrer la vidéo

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-4.jpg"><img src="../../assets/exemples/detach-video-4.webp" alt="Une vidéo verticale a deux défauts : un texte trop petit et une image noire. Les deux sont ensuite corrigés." width="480"></picture>

- Livrer un fichier MP4 en paysage, carré ou vertical, en 1080p ou en 4K<br><em>« Explique le compostage dans une vidéo verticale. »</em>
- Adapter la mise en page d’un film à un autre format<br><em>« Fais aussi une version carrée. »</em>
- Corriger un passage ou le son sans tout réenregistrer
- Créer une boucle légère et muette, sans coupure visible, pour une page ou un README
- Contrôler une vidéo MP4 existante sans la modifier<br><em>« Vérifie que cette vidéo reste lisible sur téléphone. »</em>

### Ce qu’il contrôle

- Image : passages noirs ou figés, image étrangère à la scène, plus de trois flashs par seconde
- Son : piste muette, silences, volume trop fort ou trop faible, saturation
- Textes d’un film créé avec le skill : taille sur téléphone, temps de lecture, contraste, texte caché
- Polices manquantes, et liste des chiffres affichés à comparer avec vos données
- Enregistrement : chaque instant se redessine à l’identique, et la boucle se referme
- Site filmé : bord de page visible, image trop peu précise, élément à éviter dans le cadre

### Déroulement

Votre agent :

1. propose trois concepts différents, puis résume sur une page celui que vous retenez ;
2. prépare un storyboard, avec une image par scène ;
3. anime les scènes et place les effets sonores ;
4. vous montre une version provisoire, déjà sonorisée ;
5. enregistre la vidéo finale et la contrôle avant de vous la remettre.

Quatre points de départ sont fournis : un grand décor que la caméra parcourt, une fenêtre d’ordinateur, un téléphone et un vrai site. Une broderie animée, déjà terminée, sert aussi d’exemple.

Pour filmer votre site ou votre application, votre agent ne retient que les pages que vous avez le droit de montrer. Les pages qui demandent un mot de passe, un code ou une carte bancaire sont refusées, et il ne clique sur aucun bouton d’envoi de formulaire. Tout autre envoi de données est bloqué par défaut ; votre agent peut l’autoriser si la page en a besoin pour s’afficher. Si des visages apparaissent, demandez l’accord des personnes concernées.

### À savoir avant de commencer

Il vous faut Node.js 20, [ffmpeg](https://ffmpeg.org) et [Playwright](https://playwright.dev). Si vous voulez de la musique ou une voix, fournissez les fichiers.

- Ce skill est conçu pour des films de 10 à 60 secondes.
- Le contrôle ne mesure les textes que dans un film créé avec ce skill. Pour une autre vidéo, votre agent juge leur lisibilité à l’œil.
- Le contrôle des flashs peut en manquer un petit ou un faible. Pour la télévision, faites faire un test certifié.
- Votre agent ne peut généralement pas entendre le résultat : écoutez la vidéo avant de la publier.
- Ce skill ne détoure pas les images et ne monte pas de vidéos filmées. Pour une scène en 3D, utilisez [Detach-3d](../detach-3d/README.md#français) ; pour une animation qui suit le défilement d’un site, [Detach-motion](../detach-motion/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent makes a short animated video with sound: an announcement, a product demo or an explainer. You pick the concept and approve the storyboard, and you get an MP4 ready to post or send.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-en.jpg"><img src="../../assets/exemples/detach-video-en.webp" alt="A koi embroidered stitch by stitch, next to the timeline of its film." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-video
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-video` in Claude Code or `$detach-video` in Codex.

### Everything you can ask for

#### Find the story

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-1.jpg"><img src="../../assets/exemples/detach-video-1.webp" alt="A four-picture storyboard comes to life: a sheet of paper flies off, becomes a paper boat, goes through the rain and reaches the sea." width="480"></picture>

- Suggest three concepts that tell different stories<br><em>“Announce our new feature in 15 seconds.”</em>
- Sum up the film on one page: audience, story, length, sources
- Make a storyboard with one picture per scene<br><em>“Show me the storyboard before you animate.”</em>
- Structure a one-minute true story told by a voice
- Label invented figures on screen and prepare the credits

#### Animate the scenes

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-2-en.jpg"><img src="../../assets/exemples/detach-video-2-en.webp" alt="The camera moves in at an angle on a restaurant page. The Book button stays sharp while the rest blurs." width="480"></picture>

- Film a website or app close up, with the rest out of focus<br><em>“Film our website in twenty seconds to announce the new version.”</em>
- Animate a computer or phone demo: pointer, clicks, typing<br><em>“Make an animated demo from these screenshots.”</em>
- Travel across a large set with a camera that moves in and out
- Animate titles, numbers and objects one after another
- Include your photos, your logo and your video clips
- Build a handmade look, stitch by stitch: embroidery, cut paper, paint<br><em>“Tell this story in ten seconds, as embroidery that comes to life.”</em>
- Change scenes with a moving set, a curtain, a shutter or a stroke of paint
- Build a chain reaction, where each object sets off the next, up to your message
- Bring a character to life: it breathes, blinks, walks and picks things up
- Trace a route on a map

#### Add sound and subtitles

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-3-en.jpg"><img src="../../assets/exemples/detach-video-3-en.webp" alt="Under the film, three sound tracks: the music drops when the voice speaks, and dots mark the effects. The subtitles follow the voice." width="480"></picture>

- Add sound effects from ten made by the skill, with no rights to clear
- Add your music, which gets quieter when the voice speaks<br><em>“Add this music and lower it under the voice-over.”</em>
- Time the pictures to a recorded voice
- Compose a few notes if you have no music
- Burn in subtitles from an .srt or .vtt file

#### Check and deliver the video

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-video-4-en.jpg"><img src="../../assets/exemples/detach-video-4-en.webp" alt="A vertical video has two faults: text that is too small and a black frame. Both are then fixed." width="480"></picture>

- Deliver an MP4 in landscape, square or vertical format, in 1080p or 4K<br><em>“Explain composting in a vertical video.”</em>
- Lay out a film again for another format<br><em>“Make a square version too.”</em>
- Fix one passage or the sound without recording it all again
- Make a small, silent loop with no visible cut for a web page or README
- Check an existing MP4 without changing it<br><em>“Check that this video is readable on a phone.”</em>

### What it checks

- Picture: black or frozen passages, stray frames, more than three flashes a second
- Sound: empty track, silences, too loud or too quiet, clipping
- Text in films made with the skill: size on a phone, reading time, contrast, hidden text
- Missing fonts, and a list of the numbers shown to compare with your facts
- Recording: each moment redraws identically, and the loop closes
- Filmed site: page edge in view, too little detail, something to avoid in the frame

### How it works

Your agent:

1. suggests three different concepts, then sums up your choice on one page;
2. makes a storyboard, with one picture per scene;
3. animates the scenes and adds sound effects;
4. shows you a rough cut, sound included;
5. records the final video and checks it before handing it over.

There are four starting points: a large canvas the camera travels across, a computer window, a phone and a real website. A finished embroidery film is included as an example.

When it films your website or app, your agent only uses pages you’re allowed to show. Pages that ask for a password, a code or a bank card are refused, and it never clicks a button that submits a form. Any other sending of data is blocked by default, but your agent can allow it if a page needs it to load. If people’s faces appear, ask for their consent first.

### Before you start

You’ll need Node.js 20, [ffmpeg](https://ffmpeg.org) and [Playwright](https://playwright.dev). If you want music or a voice-over, supply the files.

- This skill is designed for films of 10 to 60 seconds.
- The check only measures text in films made with this skill. For any other video, your agent judges by eye whether the text is readable.
- The flash check can miss a small or faint flash. For television, get a certified test.
- Your agent usually can’t hear the result, so listen to the video before you publish it.
- This skill doesn’t remove backgrounds or edit filmed footage. For a 3D scene, use [Detach-3d](../detach-3d/README.md#english). For an animation that follows scrolling on a website, use [Detach-motion](../detach-motion/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
