<img src="../../assets/detach-icon.svg" alt="" width="180">

# Detach-icon

[Français](#français) · [English](#english)

## Français

Votre agent crée une série d’icônes cohérente à partir de votre logo, de vos dessins ou d’un style de votre choix. Il les dessine en SVG ou les fait générer par votre outil d’images. Il peut aussi animer des icônes déjà dessinées, au survol ou au clic.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-icon.jpg"><img src="../../assets/exemples/detach-icon.webp" alt="Le dessin est encré, puis colorié. Toute la série suit. Trois icônes s’animent ensuite au passage du curseur." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-icon
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-icon` dans Claude Code ou `$detach-icon` dans Codex.

### Tout ce que vous pouvez demander

#### Choisir un style

<img src="../../assets/exemples/detach-icon-1.webp" alt="Un appareil photo dessiné dans huit styles, du trait au ballon gonflé et à la photo de catalogue, avec un écusson brodé à tête de renard." width="480">

- Partir de l’un des neuf styles prêts, du simple trait à la photo<br><em>« Montre-moi deux styles possibles pour nos icônes. »</em>
- Tirer un style de votre logo, de votre site ou de vos couleurs<br><em>« Dessine huit icônes pour nos rubriques, dans le style du logo. »</em>
- Traduire quelques adjectifs en règles de dessin vérifiables<br><em>« Je veux des icônes calmes et chaleureuses. »</em>
- Comparer deux styles sur les trois mêmes objets
- Consigner les règles de la série dans une fiche, pour la compléter plus tard

#### Créer ou compléter une série

<img src="../../assets/exemples/detach-icon-2.webp" alt="Autour du logo d’un atelier de vélos, un oiseau, huit icônes reprennent ses couleurs et ses trois rayures : roue, pompe, casque, antivol, lampe, selle, gourde et clé." width="480">

- Proposer un objet reconnaissable pour chaque idée, avant de dessiner<br><em>« Quel objet pour représenter une liste d’attente ? »</em>
- Faire valider trois icônes d’essai avant de créer la série
- Dessiner les icônes en SVG, nettes à la taille où vous les affichez
- Faire générer des icônes en volume ou en photo par votre outil d’images<br><em>« Crée seize icônes en 3D douce pour nos pages d’accueil. »</em>
- Ajouter des icônes à une série existante, dans le même style<br><em>« Ajoute trois autocollants à cette série. »</em>
- Placer votre logo sur un objet, à partir du fichier original
- Rédiger la demande à coller vous-même dans un outil d’images<br><em>« Je passerai par mon outil d’images : écris-moi la demande. »</em>

#### Découper et contrôler

<img src="../../assets/exemples/detach-icon-3.webp" alt="Un phare est sorti d’une planche de seize icônes et posé sur un fond transparent." width="480">

- Découper une planche en images séparées, au fond transparent<br><em>« Découpe cette planche en images transparentes. »</em>
- Retirer le fond d’une seule image
- Détourer les ombres, les contours doux et les photos
- Transformer une image aux couleurs plates en dessin SVG<br><em>« Transforme cet autocollant PNG en SVG. »</em>
- Repérer l’icône qui détonne dans une série<br><em>« Vérifie que ces icônes vont bien ensemble. »</em>
- Tester la série à sa taille réelle, sur fond clair et sombre

#### Animer une icône

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-icon-4.jpg"><img src="../../assets/exemples/detach-icon-4.webp" alt="Le curseur arrive sur un clap de cinéma, qui se ferme, puis sur un tampon, qui frappe. Les étapes du mouvement s’affichent dessous." width="480"></picture>

- Donner à une icône le geste de l’objet, sans changer le dessin<br><em>« Anime cette icône au survol, sans changer le dessin. »</em>
- Déclencher l’animation au survol, au clavier ou au clic
- Séparer les parties mobiles d’un dessin fait d’un seul bloc
- Créer une version qui se joue une fois au chargement de l’image
- Créer une planche des étapes du mouvement, pour juger chaque détail

### Ce qu’il contrôle

- SVG : cadres, couleurs, épaisseurs et bouts de traits différents dans une même série
- SVG : texte, image intégrée, script ou fichier vide
- SVG, avec Playwright : épaisseur réelle des traits, surface colorée et marges à l’écran
- Planches : fond irrégulier, icônes qui se touchent, trop petites, coupées ou laissées de côté
- Animations : début et fin identiques au dessin d’origine, à-coups, parties coupées, mouvement sans fin
- Animations : clics répétés et réglage de réduction des animations

### Déroulement

Votre agent :

1. relève le trait, les couleurs et les angles de vos dessins existants ;
2. vous soumet la liste des objets avant de dessiner ;
3. réalise trois icônes d’essai et attend votre accord ;
4. dessine les autres en SVG, ou en fait générer jusqu’à seize par image, puis les découpe et retire le fond ;
5. compare l’ensemble de la série.

Votre agent vous demande votre accord avant d’utiliser un outil d’images payant. Si cet outil est en ligne, votre demande et vos images de référence quittent votre ordinateur. Le script fourni utilise le service d’OpenAI ; il n’envoie rien sans votre accord. Vous pouvez choisir un autre outil. Si une clé d’accès est nécessaire, enregistrez-la vous-même sur votre ordinateur et ne la collez jamais dans la conversation.

Une icône animée fait une seule fois le geste de l’objet : un clap se ferme, un tampon s’abaisse. Elle revient ensuite au dessin d’origine. L’animation reste désactivée pour les personnes qui ont réduit les animations sur leur appareil. Trois exemples sont fournis dans le dossier [`assets/animated`](assets/animated).

### À savoir avant de commencer

Il vous faut [Node.js 20](https://nodejs.org) pour contrôler les fichiers SVG, et [Playwright](https://playwright.dev) en plus pour contrôler les animations. La découpe des planches nécessite Python et [uv](https://docs.astral.sh/uv/) ; pour les images aux contours doux, un outil et un modèle d’environ 180 Mo sont téléchargés à la première utilisation.

- Deux des neuf styles demandent un outil d’images : les objets gonflés comme des ballons et les photos vues de dessus.
- Ce skill n’est pas fait pour un petit symbole courant, comme la recherche ou la fermeture : une bibliothèque d’icônes existante convient mieux.
- Les icônes générées par un outil d’images ne conviennent pas sous 32 px environ.
- Une petite pièce animée, comme l’aiguille d’une boussole, bouge trop peu pour être visible à 24 px.
- Les animations ont été testées dans Chrome, pas encore dans Safari ni dans Firefox.
- Ce skill ne crée pas de logo. Il n’anime ni le défilement ni les changements de page.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent creates a matching set of icons from your logo, your drawings or a style you choose. It draws them in SVG or generates them with your image tool. It can also animate finished icons on hover or click.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-icon.jpg"><img src="../../assets/exemples/detach-icon.webp" alt="The drawing is inked, then coloured. The rest of the set follows. Then three icons move as the pointer reaches them." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-icon
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-icon` in Claude Code or `$detach-icon` in Codex.

### Everything you can ask for

#### Choose a style

<img src="../../assets/exemples/detach-icon-1.webp" alt="A camera drawn in eight styles, from a line drawing to a balloon and a catalogue photo, with an embroidered fox badge." width="480">

- Start from one of nine ready styles, from line art to photos<br><em>“Show me two possible styles for our icons.”</em>
- Work out a style from your logo, your site or your colours<br><em>“Draw eight icons for our sections, in the style of our logo.”</em>
- Turn a few adjectives into drawing rules you can check<br><em>“I want calm, warm icons.”</em>
- Compare two styles on the same three objects
- Record the rules of the set on a sheet, to extend it later

#### Create or extend a set

<img src="../../assets/exemples/detach-icon-2.webp" alt="Around the bird logo of a bike workshop, eight icons share its colours and its three stripes: wheel, pump, helmet, lock, lamp, saddle, bottle and spanner." width="480">

- Suggest a recognisable object for each idea before drawing<br><em>“What object could stand for a waiting list?”</em>
- Get three sample icons approved before making the set
- Draw the icons in SVG, sharp at the size you show them
- Generate 3D or photo icons with your image tool<br><em>“Make sixteen soft 3D icons for our welcome pages.”</em>
- Add icons to an existing set, in the same style<br><em>“Add three stickers to this set.”</em>
- Place your logo on an object, from the original file
- Write the prompt for you to paste into an image tool<br><em>“I will use my own image tool. Write me the prompt.”</em>

#### Cut out and check

<img src="../../assets/exemples/detach-icon-3.webp" alt="A lighthouse is taken out of a sheet of sixteen icons and placed on a transparent background." width="480">

- Cut a sheet into separate images with a transparent background<br><em>“Cut this sheet into transparent images.”</em>
- Remove the background from a single image
- Cut out shadows, soft edges and photos
- Turn a flat-colour image into an SVG drawing<br><em>“Turn this PNG sticker into an SVG.”</em>
- Find the icon that stands out from the set<br><em>“Check that these icons look right together.”</em>
- Test the set at its real size, on light and dark backgrounds

#### Animate an icon

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-icon-4.jpg"><img src="../../assets/exemples/detach-icon-4.webp" alt="The pointer reaches a clapperboard, which snaps shut, then a stamp, which comes down. The steps of the movement appear below." width="480"></picture>

- Give an icon the movement of the real object, without changing the drawing<br><em>“Make this icon move on hover, without changing the drawing.”</em>
- Play the animation on hover, keyboard focus or click
- Separate the moving parts of a drawing made in one piece
- Make a version that plays once when the image loads
- Make a sheet of the movement, step by step, to check every detail

### What it checks

- SVG: frames, colours, line widths and line ends that differ within a set
- SVG: text, embedded images, scripts or empty files
- SVG, with Playwright: real line width, share of ink and margins on screen
- Sheets: uneven background, icons that touch, are too small, cut off or left out
- Animations: start and end match the original, jumps, clipped parts, endless movement
- Animations: repeated clicks and the reduced motion setting

### How it works

Your agent:

1. notes the line weight, colours and corners of your existing artwork;
2. shows you the list of objects before it draws anything;
3. makes three sample icons and waits for your go-ahead;
4. draws the rest in SVG, or generates up to sixteen per image, then cuts them out and removes the background;
5. compares the full set.

Your agent asks before using an image tool that costs money. If the tool is online, your request and your reference images leave your computer. The script included uses OpenAI’s service, and sends nothing without your go-ahead. You can choose another tool. If you need an access key, save it on your computer yourself and never paste it into the chat.

An animated icon does what the real object does, once: a clapperboard snaps shut, a rubber stamp presses down. Then it returns to the original drawing. The animation stays off for people who have reduced motion on their device. There are three examples in [`assets/animated`](assets/animated).

### Before you start

You’ll need [Node.js 20](https://nodejs.org) to check SVG files, and [Playwright](https://playwright.dev) as well to check animations. Cutting up sheets requires Python and [uv](https://docs.astral.sh/uv/); for images with soft edges, a tool and a model of about 180 MB are downloaded the first time.

- Two of the nine styles need an image tool: objects inflated like balloons, and photos taken from above.
- This skill isn’t meant for small everyday symbols such as search or close: an existing icon library works better.
- Icons made with an image tool aren’t suited to sizes below about 32 px.
- A small moving part, such as a compass needle, moves too little to be seen at 24 px.
- The animations have been tested in Chrome, but not yet in Safari or Firefox.
- This skill doesn’t design logos. It doesn’t animate scrolling or page changes either.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
