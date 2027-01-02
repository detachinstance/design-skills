<img src="../../assets/detach-ui.svg" alt="" width="180">

# Detach-ui

[Français](#français) · [English](#english)

## Français

Votre agent cherche un concept adapté à votre sujet, puis choisit les couleurs, les polices et la mise en page qui en découlent. Il contrôle le rendu sur ordinateur et sur téléphone, et corrige les défauts.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ui.jpg"><img src="../../assets/exemples/detach-ui.webp" alt="Un formulaire tassé devient lisible : titre plus grand, espaces, couleur et vrai bouton." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-ui
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-ui` dans Claude Code ou `$detach-ui` dans Codex.

### Tout ce que vous pouvez demander

#### Choisir un style

<img src="../../assets/exemples/detach-ui-1.webp" alt="Trois directions pour la même soirée de jazz, côte à côte : grandes lettres, lune sur fond sombre, collage de formes. La deuxième est choisie." width="480">

- Trouver un concept propre à votre sujet et en déduire couleurs, polices, mise en page<br><em>« Cette page est fade, donne-lui du caractère. »</em>
- Comparer trois directions côte à côte sur une même page<br><em>« Montre-moi trois pistes côte à côte. »</em>
- Étudier le style d’une affiche, d’un site ou d’un film et l’adapter à votre sujet<br><em>« J’aime cette affiche : inspire-toi de son style pour notre page d’accueil. »</em>
- Voir l’interface dessinée en image avant de la construire<br><em>« Dessine d’abord l’écran, on le codera ensuite. »</em>
- Essayer plusieurs versions d’un menu ou d’un formulaire dans votre application<br><em>« Fenêtre ou panneau latéral ? Fais-moi essayer les deux. »</em>

#### Concevoir et construire une page

<img src="../../assets/exemples/detach-ui-2.webp" alt="La page d’un atelier de réparation de lampes, sur ordinateur et sur téléphone, avec la même lampe et le même bouton." width="480">

- Concevoir une page entière avec vos vrais textes<br><em>« Conçois la page d’accueil de notre atelier. »</em>
- Composer un premier écran qui présente l’essentiel sans paraître déjà vu
- Concevoir un outil de travail qui s’ouvre directement sur les données utiles
- Concevoir un composant avec tous ses états : survol, sélection, attente, erreur
- Reproduire votre maquette et mesurer les écarts avec l’original<br><em>« Reproduis cette maquette à l’identique. »</em>
- Transformer un prototype approuvé en page du produit, avec vos composants
- Trouver des images dont la licence permet la publication
- Créer des photos, illustrations ou personnages avec votre outil d’images
- Recadrer, alléger et préparer les images pour le site

#### Comparer une page à sa maquette

<img src="../../assets/exemples/detach-ui-5.webp" alt="La maquette et la page en ligne, côte à côte. Trois écarts sont relevés : titre plus petit, prix absent, bouton déplacé." width="480">

- Comparer la page à sa maquette, zone par zone<br><em>« Qu’est-ce qui diffère de ma maquette ? »</em>
- Signaler ce qui manque, ce qui a bougé et ce qui a changé

#### Retrouver la police d’une image

<img src="../../assets/exemples/detach-ui-6.webp" alt="Le titre d’une affiche est comparé à trois polices. Righteous est la plus proche." width="480">

- Trouver la police la plus proche de celle d’une affiche ou d’un logo<br><em>« Quelle police ressemble à celle de cette affiche ? »</em>
- Indiquer si vous pouvez l’utiliser sur votre site, et la plus proche parmi les gratuites

#### Choisir entre image et code

<img src="../../assets/exemples/detach-ui-7.webp" alt="Trois parties d’une maquette sont numérotées. Le titre et le bouton seront codés, la cassette sera une image." width="480">

- Proposer, pour chaque partie d’un dessin : image, code ou fichier existant<br><em>« Avant de coder ce dessin, montre-moi ce qui sera une image. »</em>
- Vous laisser modifier ces choix sur une page avant de commencer

#### Animer une page

<img src="../../assets/exemples/detach-ui-3.webp" alt="Au fil du défilement, un burger entier se sépare en couches : pain, salade, fromage, steak." width="480">

- Animer les boutons, les menus et les panneaux pour répondre à chaque action
- Créer une page dont l’image se transforme au fil du défilement<br><em>« Quand on défile, je veux voir le produit se démonter. »</em>
- Créer un passage animé d’une page à l’autre
- Intégrer un objet en 3D que l’on peut tourner, empiler ou pousser
- Concevoir un petit jeu, un tirage au sort ou une commande physique comme un levier<br><em>« Fais un distributeur de surprises pour notre anniversaire. »</em>
- Prévoir une version sans mouvement pour ceux qui le demandent

#### Améliorer un écran existant

<img src="../../assets/exemples/detach-ui-4.webp" alt="Une page de réglages chargée de cadres et d’étiquettes devient claire. Les trois interrupteurs restent." width="480">

- Simplifier un écran en gardant toutes ses fonctions<br><em>« Simplifie la page des réglages en gardant tous les boutons. »</em>
- Corriger les trois à cinq défauts visuels les plus gênants<br><em>« Améliore cette page sans changer son style. »</em>
- Renforcer une section trop discrète, ou calmer une section trop chargée, sans toucher au reste de la page<br><em>« La section des avis manque de présence, renforce-la. »</em>
- Adapter une page au téléphone sans modifier la version ordinateur<br><em>« Cette page est illisible sur téléphone. »</em>
- Harmoniser des pages dont les couleurs, les boutons ou les espaces diffèrent<br><em>« Nos boutons changent d’une page à l’autre, harmonise-les. »</em>
- Relever les règles de design de vos écrans et signaler leurs contradictions
- Donner un avis sur un écran, défauts classés par gravité, sans rien modifier<br><em>« Que penses-tu de cet écran ? Ne modifie rien. »</em>
- Demander l’avis d’un agent qui n’a pas participé au travail
- Réunir l’avant et l’après sur une même image
- Surveiller la page pendant le travail et signaler chaque nouveau défaut dès qu’il apparaît<br><em>« Contrôle la page après chaque modification. »</em>

#### Montrer les changements sur la page

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ui-8.jpg"><img src="../../assets/exemples/detach-ui-8.webp" alt="On clique sur le prix pour écrire « Plus grand », puis on remplace le titre directement sur la page. Les deux remarques sont copiées." width="480"></picture>

- Cliquer sur un élément de la page pour écrire une remarque<br><em>« Je veux te montrer sur la page ce qu’il faut changer. »</em>
- Corriger un texte à l’endroit où il s’affiche
- Copier toutes vos remarques en une fois pour les donner à votre agent

#### Vérifier votre document de design

<img src="../../assets/exemples/detach-ui-9.webp" alt="Le document et le site comparés : la couleur et l’arrondi diffèrent, la couleur du texte est la même." width="480">

- Signaler les couleurs, les polices et les arrondis qui ne correspondent plus au code<br><em>« Notre DESIGN.md est-il encore à jour ? »</em>

### Ce qu’il contrôle

- Page qui glisse sur le côté, textes coupés, recouverts ou restés invisibles
- Textes trop petits (moins de 11 px) ou trop peu contrastés
- Images manquantes, fichiers introuvables et erreurs de script
- Champs qui agrandissent la page sur téléphone, boutons de fenêtre hors de l’écran
- Éléments utilisables à la souris mais pas au clavier, repère de sélection invisible
- Décalages pendant un chargement lent, si l’option est demandée
- Boutons et liens qui déplacent leurs voisins au passage de la souris
- Lignes trop longues (plus de 90 caractères), titres plus proches du texte précédent que du leur
- Habitudes à questionner : cadres partout, trop de gras, pastilles colorées répétées
- Écarts entre la page et une image de référence
- Couleurs, polices, espacements et animations relevés sur une page ou une image

### Déroulement

Votre agent :

1. étudie votre marque et vos pages actuelles ;
2. résume son concept en une phrase et explique ses choix ;
3. construit la page avec vos vrais textes ;
4. contrôle le rendu sur des captures d’écran, corrige et retire le superflu ;
5. demande, pour une nouvelle page, l’avis d’un autre agent qui n’a pas participé au travail.

Pour ce deuxième avis, votre agent doit pouvoir en lancer un autre, capable de lire des images. Sinon, il relit la page lui-même et vous le signale.

Lorsqu’il étudie un style, il relève les couleurs, le style des lettres et les proportions, puis en tire quelques principes.

Lorsqu’il construit plusieurs versions d’un menu ou d’un formulaire, vous passez de l’une à l’autre avec les touches 1, 2 et 3. Une fois votre choix fait, il intègre la version retenue et supprime les autres.

### À savoir avant de commencer

Il vous faut [Node.js 20](https://nodejs.org), [Playwright](https://playwright.dev) et un navigateur comme Chrome pour les captures, les contrôles et la préparation des images. [ffmpeg](https://ffmpeg.org) sert uniquement à enregistrer des vidéos, et un outil de création d’images à en générer : les deux sont facultatifs.

- Votre agent peut vous aider à installer ces outils. Sans navigateur, il peut construire la page, mais il vous prévient qu’il n’a pas pu contrôler le rendu.
- Le contrôle après chaque modification est facultatif. Il ajoute quelques lignes aux réglages du projet, avec votre accord, et prend quelques secondes à chaque fois. Il surveille une page à la fois.
- Votre agent ne génère aucune image payante sans votre accord : il vous indique d’abord leur nombre, ainsi que leur prix s’il le connaît.
- Votre agent s’inspire d’un style sans en copier le logo, les textes ni les images.
- Pour chercher une police, votre agent demande les polices candidates à Google Fonts. Votre image et son texte restent sur votre ordinateur.
- L’outil pour montrer les changements s’ajoute à la version de travail de votre site, jamais à celle que voient vos visiteurs. Rien n’est modifié tant que vous n’avez pas donné la liste à votre agent.
- Ce skill ne définit pas les étapes d’un parcours et ne corrige pas les bugs. Pour cela, utilisez [Detach-ux](../detach-ux/README.md#français) et [Detach-frontend](../detach-frontend/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent finds a concept that fits your subject, then chooses the colours, fonts and layout to match. It checks the page on desktop and mobile, and fixes what looks wrong.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ui-en.jpg"><img src="../../assets/exemples/detach-ui-en.webp" alt="A cramped form gets clear sizes, room to breathe, a colour and a proper button." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-ui
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-ui` in Claude Code or `$detach-ui` in Codex.

### Everything you can ask for

#### Choose a style

<img src="../../assets/exemples/detach-ui-1-en.webp" alt="Three directions for the same jazz night, side by side: large letters, a moon on a dark background, a collage of shapes. The second is selected." width="480">

- Find a concept that fits your subject, then derive colours, fonts and layout<br><em>“This page is bland. Give it some character.”</em>
- Compare three directions side by side on one page<br><em>“Show me three directions side by side.”</em>
- Study the style of a poster, website or film and adapt it to your subject<br><em>“I like this poster. Use its style as inspiration for our home page.”</em>
- See the interface drawn as an image before it is built<br><em>“Draw the screen first. We’ll code it afterwards.”</em>
- Try several versions of a menu or a form inside your app<br><em>“Window or side panel? Let me try both.”</em>

#### Design and build a page

<img src="../../assets/exemples/detach-ui-2-en.webp" alt="A lamp repair workshop’s page on desktop and phone, with the same lamp and the same button." width="480">

- Design a complete page with your real copy<br><em>“Design the home page for our workshop.”</em>
- Compose a first screen that shows what matters and doesn’t look generic
- Design a work tool that opens straight on the data people need
- Design a component in all its states: hover, selected, waiting, error
- Rebuild your mock-up and measure how far it is from the original<br><em>“Copy this mock-up exactly.”</em>
- Turn an approved prototype into a product page, using your own components
- Find images whose licence allows you to publish them
- Create photos, illustrations or characters with your own image tool
- Crop, compress and prepare images for the site

#### Compare a page with its design

<img src="../../assets/exemples/detach-ui-5-en.webp" alt="The design and the live page, side by side. Three differences are marked: a smaller title, a missing price and a button that moved." width="480">

- Compare the page with its design, area by area<br><em>“What’s different from my design?”</em>
- Point out what is missing, what moved and what changed

#### Find the typeface in a picture

<img src="../../assets/exemples/detach-ui-6-en.webp" alt="The title of a poster is compared with three typefaces. Righteous is the closest." width="480">

- Find the closest typeface to the one on a poster or a logo<br><em>“What typeface looks like the one on this poster?”</em>
- Say whether you can use it on your site, and which free one comes closest

#### Choose between picture and code

<img src="../../assets/exemples/detach-ui-7-en.webp" alt="Three parts of a design are numbered. The title and the button will be built in code, and the cassette will be a picture." width="480">

- Suggest how to make each part of a drawing: picture, code or a file you already have<br><em>“Before you build this drawing, show me what will be a picture.”</em>
- Let you change those choices on a page before the work starts

#### Bring a page to life

<img src="../../assets/exemples/detach-ui-3-en.webp" alt="As the page scrolls, a whole burger comes apart in layers: bun, lettuce, cheese, patty." width="480">

- Animate buttons, menus and panels so that every action gets a response
- Create a page whose main image changes as people scroll<br><em>“As people scroll, I want to see the product come apart.”</em>
- Create an animated transition from one page to the next
- Add a 3D object that people can turn, stack or push
- Design a small game, a prize draw or a physical control such as a lever<br><em>“Make a prize machine for our anniversary.”</em>
- Provide a version without movement for people who ask for it

#### Improve an existing screen

<img src="../../assets/exemples/detach-ui-4-en.webp" alt="A settings page full of frames and labels becomes clear. All three switches are still there." width="480">

- Simplify a screen and keep everything it does<br><em>“Simplify the settings page, but keep every button.”</em>
- Fix the three to five visual flaws that hurt most<br><em>“Improve this page without changing its style.”</em>
- Make a flat section bolder, or a busy one calmer, without touching the rest of the page<br><em>“The reviews section is flat. Make it bolder.”</em>
- Adapt a page for phones and leave the desktop version alone<br><em>“This page is unreadable on a phone.”</em>
- Bring pages with different colours, buttons or spacing back into line<br><em>“Our buttons look different on every page. Make them match.”</em>
- Extract the design rules from your screens and point out contradictions
- Give an opinion on a screen, worst problems first, without changing anything<br><em>“What do you think of this screen? Don’t change anything.”</em>
- Get a second opinion from an agent that wasn’t involved
- Put before and after together in one image
- Watch the page during the work and report each new fault as soon as it appears<br><em>“Check the page after every change.”</em>

#### Show what to change on the page

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ui-8-en.jpg"><img src="../../assets/exemples/detach-ui-8-en.webp" alt="Someone clicks the price and writes “Bigger”, then rewrites the title right on the page. Both remarks are copied." width="480"></picture>

- Click anything on the page to leave a remark<br><em>“I want to show you on the page what needs to change.”</em>
- Correct the words right where they appear
- Copy all your remarks at once and paste them to your agent

#### Check your design document

<img src="../../assets/exemples/detach-ui-9-en.webp" alt="The document compared with the site: the colour and the corners differ, the text colour is the same." width="480">

- Point out colours, fonts and corners that no longer match the code<br><em>“Is our DESIGN.md still up to date?”</em>

### What it checks

- Pages that slide sideways, text that is cut, covered or never appears
- Text that is too small (under 11 px) or too faint
- Missing images, missing files and script errors
- Fields that make the page zoom on phones, dialog buttons off screen
- Items that work with a mouse but not a keyboard, or show no focus
- Jumps during a slow load, when the option is on
- Buttons and links that push their neighbours when you hover over them
- Lines that are too long (over 90 characters), titles closer to the text above than to their own
- Habits to question: frames everywhere, too much bold, repeated coloured pills
- Differences between the page and a reference image
- Colours, fonts, spacing and movement measured on a page or an image

### How it works

Your agent:

1. studies your brand and your current pages;
2. sums up its concept in one sentence and explains its choices;
3. builds the page with your real copy;
4. checks screenshots, fixes problems and removes clutter;
5. for a new page, gets a second opinion from an agent that wasn’t involved.

For this second opinion, your agent must be able to start another one that can read images. If it can’t, it reviews the page itself and tells you so.

When it studies a style, it notes the colours, lettering and proportions, then draws out a few principles.

When it builds several versions of a menu or a form, you switch between them with the 1, 2 and 3 keys. Once you’ve picked one, it builds that version in for real and removes the rest.

### Before you start

You’ll need [Node.js 20](https://nodejs.org), [Playwright](https://playwright.dev) and a browser such as Chrome for screenshots, checks and image preparation. [ffmpeg](https://ffmpeg.org) is only for recording videos, and an image tool only for generating pictures: both are optional.

- Your agent can help you install these tools. Without a browser, it can still build the page, but it will tell you it hasn’t seen it.
- The check after every change is optional. It adds a few lines to the project’s settings, with your approval, and takes a few seconds each time. It watches one page at a time.
- Your agent never generates paid images without your approval: it first tells you how many, and the price if it knows it.
- Your agent takes inspiration from a style without copying its logo, text or images.
- To look for a typeface, your agent requests the candidate fonts from Google Fonts. Your picture and its words stay on your computer.
- The tool for showing changes goes into the working version of your site, never the one visitors see. Nothing changes until you give the list to your agent.
- This skill doesn’t work out the steps of a flow or fix bugs. For that, use [Detach-ux](../detach-ux/README.md#english) and [Detach-frontend](../detach-frontend/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
