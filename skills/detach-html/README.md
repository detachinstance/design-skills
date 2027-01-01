<img src="../../assets/detach-html.svg" alt="" width="180">

# Detach-html

[Français](#français) · [English](#english)

## Français

À partir de vos notes, votre agent crée une page web prête à envoyer par e-mail. Elle tient dans un seul fichier et s’ouvre sur ordinateur comme sur téléphone, même hors connexion.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-html.jpg"><img src="../../assets/exemples/detach-html.webp" alt="Un pavé de texte devient une page où l’on fait varier le prix soi-même." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-html
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-html` dans Claude Code ou `$detach-html` dans Codex.

### Tout ce que vous pouvez demander

#### Présenter un sujet en une page

<img src="../../assets/exemples/detach-html-1.webp" alt="Une page compare deux offres de location de salle, avec leur prix et ce qu’elles comprennent." width="480">

- Transformer des notes en une page courte, prête à envoyer<br><em>« Transforme ces notes en une page à envoyer au client. »</em>
- Présenter un produit ou une nouvelle fonctionnalité<br><em>« Présente notre nouvelle fonctionnalité en une page. »</em>
- Faire le bilan d’un projet avec ses chiffres<br><em>« Fais le bilan du projet, chiffres à l’appui. »</em>
- Comparer des offres dans un tableau qui ne garde que les différences<br><em>« Compare ces trois offres sur une page à imprimer. »</em>
- Préparer une proposition avec prix, dates et échéance dès l’ouverture
- Rédiger un guide pas à pas
- Signaler les informations manquantes au lieu de les inventer

#### Montrer plutôt qu’expliquer

<img src="../../assets/exemples/detach-html-2.webp" alt="Dans une page, un échange avec un assistant montre deux traductions : l’une relue, l’autre avec un nom à vérifier." width="480">

- Reproduire le moment clé d’un écran, avec un contenu crédible
- Montrer une conversation, un formulaire rempli ou une commande et sa réponse<br><em>« Montre un échange avec notre assistant dans la page. »</em>
- Résumer un parcours en trois à cinq étapes
- Montrer un avant et un après côte à côte
- Choisir et dessiner le graphique qui appuie votre message<br><em>« Montre l’évolution des ventes dans un graphique. »</em>
- Distinguer dans un graphique les données absentes et les périodes inachevées
- Illustrer une idée abstraite avec des dessins du même style

#### Envoyer un fichier qui s’ouvre partout

<img src="../../assets/exemples/detach-html-3.webp" alt="La même page sur un ordinateur, un téléphone et une feuille imprimée." width="480">

- Réunir textes, styles et images dans un seul fichier, lisible hors connexion
- Adapter la page au téléphone et à l’impression<br><em>« Je veux pouvoir imprimer cette page proprement. »</em>
- Appliquer les couleurs et la police de votre marque<br><em>« Reprends les couleurs de notre site. »</em>
- Garder les images dans un dossier à part, pour les remplacer facilement

### Ce qu’il contrôle

- Autonomie : fichiers chargés d’ailleurs, images manquantes, liens cassés dans la page
- Oublis : textes à compléter, images sans description, langue ou titre absent
- Confidentialité : adresses privées, chemins personnels et clés d’accès
- Lecture : texte trop petit, débordement à l’écran, texte caché par une image
- Mesure : longueur de la page, nombre de parties, de couleurs et poids du fichier
- Aperçus : captures sur ordinateur et téléphone, version imprimée en PDF

### Déroulement

Votre agent :

1. retient l’essentiel de vos notes, sur deux ou trois écrans ;
2. remplace le texte par un tableau, des étapes ou un aperçu d’écran quand c’est plus parlant ;
3. réunit le tout dans un seul fichier ;
4. signale les informations manquantes sans les inventer.

Dans un graphique, les barres partent toujours de zéro. Si vous gardez les images dans un dossier à part, envoyez-le avec la page.

### À savoir avant de commencer

Il vous faut [Node.js 20](https://nodejs.org) pour contrôler la page, et [Playwright](https://playwright.dev) en plus pour en faire des captures. Un outil d’images est facultatif : il sert seulement aux illustrations qui ne se dessinent pas en SVG.

- Ce skill ne convient pas à un site complet, à des diapositives, à un formulaire ou à des données en direct : tournez-vous vers un autre outil.
- Votre agent vise deux ou trois écrans et cinq parties au plus. Un sujet plus long demande une autre page ou une pièce jointe.
- Les écrans reproduits dans la page sont des exemples : leurs boutons ne fonctionnent pas.
- Ce skill ne fournit pas de réglage prêt à l’emploi, comme le prix à faire varier dans l’exemple animé. Si vous en voulez un, demandez-le : votre agent devra l’écrire pour votre page.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent turns your notes into a web page you can email. It’s a single file that opens on a computer or a phone, even offline.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-html-en.jpg"><img src="../../assets/exemples/detach-html-en.webp" alt="A wall of text becomes a page where you can try the price for yourself." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-html
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-html` in Claude Code or `$detach-html` in Codex.

### Everything you can ask for

#### Present a subject on one page

<img src="../../assets/exemples/detach-html-1-en.webp" alt="A page compares two room rental offers, with their prices and what they include." width="480">

- Turn notes into a short page, ready to send<br><em>“Turn these notes into a page I can send to the client.”</em>
- Introduce a product or a new feature<br><em>“Present our new feature on one page.”</em>
- Report on a project, with its figures<br><em>“Sum up the project, with the numbers.”</em>
- Compare offers in a table that keeps only the differences<br><em>“Compare these three offers on a page I can print.”</em>
- Prepare a proposal with price, dates and deadline at the top
- Write a step-by-step guide
- Point out missing facts instead of making them up

#### Show rather than explain

<img src="../../assets/exemples/detach-html-2-en.webp" alt="On a page, a chat with an assistant shows two translations: one checked, the other with a name to check." width="480">

- Recreate the key moment of a screen, with believable content
- Show a conversation, a filled-in form or a command and its answer<br><em>“Show an exchange with our assistant on the page.”</em>
- Sum up a process in three to five steps
- Show before and after side by side
- Choose and draw the chart that supports your point<br><em>“Show how sales have changed in a chart.”</em>
- Mark missing data and unfinished periods in a chart
- Illustrate an abstract idea with drawings in one style

#### Send a file that opens anywhere

<img src="../../assets/exemples/detach-html-3-en.webp" alt="The same page on a computer, a phone and a printed sheet." width="480">

- Put text, styles and images in one file that works offline
- Make the page work on phones and in print<br><em>“I want this page to print cleanly.”</em>
- Apply your brand colours and font<br><em>“Use the colours from our website.”</em>
- Keep images in a separate folder so you can replace them later

### What it checks

- Stands alone: files loaded from elsewhere, missing images, broken links within the page
- Leftovers: text still to fill in, images with no description, missing language or title
- Privacy: private addresses, personal paths and access keys
- Reading: text that is too small, content wider than the screen, text hidden by an image
- Size: page length, number of parts and colours, file weight
- Previews: desktop and phone screenshots, and the print version as a PDF

### How it works

Your agent:

1. keeps the essentials of your notes, on two or three screens;
2. uses a table, steps or a picture of a screen where they’re clearer than text;
3. puts everything in one file;
4. points out missing facts instead of making them up.

In a chart, bars always start at zero. If you keep the images in a separate folder, send it along with the page.

### Before you start

You’ll need [Node.js 20](https://nodejs.org) to check the page, and [Playwright](https://playwright.dev) as well to take screenshots of it. An image tool is optional: it’s only for illustrations that can’t be drawn in SVG.

- This skill isn’t meant for a full website, slides, forms or live data: use a different tool.
- Your agent aims for two or three screens and five parts at most. A longer subject needs another page or an attachment.
- Screens recreated on the page are examples: their buttons don’t work.
- This skill has no ready-made controls, such as the adjustable price in the moving example. If you want one, ask for it: your agent will have to write it for your page.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
