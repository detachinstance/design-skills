<img src="../../assets/detach-motion-effect.svg" alt="" width="180">

# Detach-motion-effect

[Français](#français) · [English](#english)

## Français

Menu saccadé, fenêtre bloquée, bouton sans réaction : votre agent corrige l’animation, puis l’examine image par image pour repérer les derniers défauts.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect.jpg"><img src="../../assets/exemples/detach-motion-effect.webp" alt="La flèche du logo saute d’une touche à l’autre. La touche s’enfonce, la barre s’incline et la lumière gagne tout le décor." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-motion-effect
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-motion-effect` dans Claude Code ou `$detach-motion-effect` dans Codex.

### Tout ce que vous pouvez demander

#### Répondre à un clic ou à un geste

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect-1.jpg"><img src="../../assets/exemples/detach-motion-effect-1.webp" alt="Un clic sur Ajouter : le bouton s’enfonce, trois points patientent, puis il affiche Ajoutée et le panier compte un article." width="480"></picture>

- Faire réagir un bouton dès qu’on appuie dessus<br><em>« On ne dirait pas que le bouton a réagi, corrige ça. »</em>
- Animer un interrupteur, une case à cocher, un « j’aime » ou un curseur de réglage
- Afficher dans le bouton un envoi en cours, puis sa confirmation<br><em>« Montre dans le bouton que la réservation est en cours. »</em>
- Signaler un champ refusé sans décaler le reste du formulaire
- Demander un appui prolongé avant une action irréversible
- Ouvrir et fermer un menu, une fenêtre, un volet ou une recherche<br><em>« Le menu se bloque quand je clique vite. »</em>
- Déplacer, lancer ou balayer un élément au doigt ou à la souris
- Zoomer dans une photo ou se déplacer sur un grand plan
- Comparer deux images avec un curseur avant/après<br><em>« Permets de comparer la chaise avant et après réparation. »</em>

#### Accompagner un changement à l’écran

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect-2.jpg"><img src="../../assets/exemples/detach-motion-effect-2.webp" alt="La photo d’une lampe quitte sa grille, grandit jusqu’à devenir la fiche du produit, puis reprend sa place." width="480"></picture>

- Agrandir une vignette jusqu’à sa fiche, puis la ramener à sa place<br><em>« Ajoute une transition entre la liste et la fiche. »</em>
- Glisser d’un onglet, d’une page ou d’une étape à l’autre
- Déplacer les éléments d’une liste quand on la trie, la filtre ou la modifie<br><em>« Quand je filtre, on ne comprend pas où vont les cartes. »</em>
- Enchaîner plusieurs états d’un seul mouvement, sans coupure
- Faire entrer le premier écran, son titre et ses images
- Faire évoluer un chiffre, un graphique ou une jauge depuis l’ancienne valeur
- Lier une scène au défilement : pages empilées, galerie latérale, titre qui devient logo<br><em>« Je voudrais que les pages s’empilent au défilement. »</em>
- Faire réagir une carte ou une lumière à la souris, ou au téléphone qu’on incline

#### Faire patienter et récompenser

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect-3.jpg"><img src="../../assets/exemples/detach-motion-effect-3.webp" alt="Une rangée de dominos tombe pendant la préparation d’un devis. Le dernier lance des confettis : le devis est prêt." width="480"></picture>

- Animer une icône selon son sens : marque-page qui se balance, flèche qui se pose<br><em>« Anime le marque-page quand on enregistre. »</em>
- Créer un indicateur de chargement : dominos, bloc qui roule ou objet de votre page<br><em>« Remplace la roue de chargement par quelque chose qui nous ressemble. »</em>
- Prévoir une attente trop longue : nouveau message, annulation, échec
- Montrer la forme du contenu avant son arrivée
- Célébrer un envoi, un objectif atteint ou un badge gagné<br><em>« Marque le coup quand le cours est terminé. »</em>
- Animer une conversation avec une IA : réflexion, écriture, arrêt, sources

#### Réparer et régler une animation

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect-4.jpg"><img src="../../assets/exemples/detach-motion-effect-4.webp" alt="Un panneau qui s’ouvre est revu image par image. La quatrième, en orange, saute hors de sa place. Une fois corrigée, l’ouverture est fluide." width="480"></picture>

- Trouver pourquoi une animation saccade, clignote ou se bloque, puis la corriger<br><em>« Ce panneau saccade sur l’ordinateur de ma collègue. »</em>
- Retrouver la première image fautive dans un enregistrement d’écran<br><em>« Voici un enregistrement de mon écran : trouve l’image où ça saute. »</em>
- Mesurer les images perdues avant et après une correction
- Filmer un mouvement au ralenti et l’étaler sur une planche d’images
- Harmoniser les vitesses et les courbes de toute une page<br><em>« Cette fenêtre s’ouvre trop lentement. »</em>
- Prévoir une version calme pour ceux qui réduisent les animations
- Obtenir les mêmes réglages pour un site, iPhone, Android ou Flutter
- Choisir un outil d’animation, ou savoir s’en passer

### Ce qu’il contrôle

- Ouverture et fermeture des menus, fenêtres et sections dépliables : clics rapides, Échap, blocage après fermeture
- Retour au bon endroit pour une personne qui navigue au clavier, après la fermeture d’une fenêtre
- Contenu étiré, apparition depuis un point, texte qui disparaît puis revient au défilement
- Mouvements qui continuent alors que l’utilisateur a réduit les animations
- Animation liée au défilement : même image à l’aller, au retour et en arrivée directe
- Images perdues et tâches longues, sur un processeur volontairement ralenti

### Déroulement

Votre agent :

1. vérifie d’abord que l’animation est utile ;
2. choisit la solution la plus simple, souvent quelques lignes de CSS ;
3. filme l’animation au ralenti et corrige les défauts ;
4. teste les menus et les fenêtres (clics rapides, touche Échap, fermeture), puis ouvre les onglets ;
5. prévoit une version plus calme pour les utilisateurs qui ont réduit les animations sur leur appareil.

Le skill fournit des exemples de code, que votre agent adapte à votre page.

### À savoir avant de commencer

Il ne vous faut rien de plus que le skill pour créer ou corriger une animation. Node.js 20 et [Playwright](https://playwright.dev) sont nécessaires pour la filmer au ralenti et la contrôler, et [ffmpeg](https://ffmpeg.org) pour analyser un enregistrement d’écran.

- Le contrôle repère les défauts, mais ne dit pas si le mouvement est agréable.
- Le contrôle ouvre chaque onglet une seule fois. Il n’essaie ni les éléments à faire glisser, ni tout le parcours au clavier.
- Le contrôle n’imite pas une carte graphique lente : il ne remplace pas un essai sur un vrai téléphone.
- Ce skill anime une interface avec du code. Pour une vidéo qui suit le défilement, utilisez [Detach-motion](../detach-motion/README.md#français) ; pour une série d’icônes, [Detach-icon](../detach-icon/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent fixes menus that stutter, windows that freeze and buttons that don’t respond. Then it goes through the animation frame by frame to catch what’s left.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect.jpg"><img src="../../assets/exemples/detach-motion-effect.webp" alt="The arrow from the logo jumps from key to key. The key sinks, the bar tilts and light spreads across the background." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-motion-effect
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-motion-effect` in Claude Code or `$detach-motion-effect` in Codex.

### Everything you can ask for

#### Respond to a click or a gesture

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect-1-en.jpg"><img src="../../assets/exemples/detach-motion-effect-1-en.webp" alt="A click on Add: the button is pressed in, three dots wait, then it says Added and the basket counts one item." width="480"></picture>

- Make a button respond the moment it’s pressed<br><em>“You can’t tell the button was pressed. Fix it.”</em>
- Animate a switch, a tick box, a like or a slider
- Show sending, then confirmation, inside the button itself<br><em>“Show in the button that the booking is going through.”</em>
- Point out a rejected field without shifting the rest of the form
- Ask for a long press before an action that can’t be undone
- Open and close a menu, dialog, drawer or search field<br><em>“The menu freezes when I click fast.”</em>
- Drag, throw or swipe something with a finger or the mouse
- Zoom into a photo or move around a large board
- Compare two pictures with a before-and-after slider<br><em>“Let people compare the chair before and after the repair.”</em>

#### Guide people through a change on screen

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect-2-en.jpg"><img src="../../assets/exemples/detach-motion-effect-2-en.webp" alt="The photo of a lamp leaves its grid, grows into the product page, then goes back to its place." width="480"></picture>

- Grow a thumbnail into its detail page, then bring it back<br><em>“Add a transition between the list and the detail page.”</em>
- Slide from one tab, page or step to the next
- Move the items of a list when it’s sorted, filtered or edited<br><em>“When I filter, you can’t see where the cards go.”</em>
- Carry one object through several states without a cut
- Bring in the first screen, its title and its pictures
- Move a number, chart or gauge from its previous value
- Tie a scene to scrolling: stacked pages, sideways gallery, title that becomes the logo<br><em>“I’d like the pages to stack up as people scroll.”</em>
- Make a card or a light react to the mouse or a tilted phone

#### Fill a wait and reward a success

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect-3-en.jpg"><img src="../../assets/exemples/detach-motion-effect-3-en.webp" alt="A row of dominoes falls while a quote is being prepared. The last one throws confetti: the quote is ready." width="480"></picture>

- Animate an icon so it shows what it does: a swinging bookmark, a landing arrow<br><em>“Animate the bookmark when people save.”</em>
- Make a loading animation: dominoes, a rolling block or an object from your page<br><em>“Replace the spinner with something that feels like us.”</em>
- Plan for a long wait: a new message, a cancel button, a failure
- Show the shape of the content before it arrives
- Celebrate something sent, a goal reached or a badge earned<br><em>“Make finishing the course feel like an event.”</em>
- Animate an AI chat: thinking, writing, stopping, sources

#### Repair and tune an animation

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect-4-en.jpg"><img src="../../assets/exemples/detach-motion-effect-4-en.webp" alt="A panel opening is reviewed frame by frame. The fourth, in orange, jumps out of place. Once fixed, it opens smoothly." width="480"></picture>

- Find why an animation stutters, flashes or gets stuck, then fix it<br><em>“This panel stutters on my colleague’s laptop.”</em>
- Find the first wrong frame in a screen recording<br><em>“Here’s a recording of my screen. Find the frame where it jumps.”</em>
- Measure dropped frames before and after a fix
- Film a movement in slow motion and lay it out as one sheet
- Give a whole page the same speeds and curves<br><em>“This window opens too slowly.”</em>
- Add a calmer version for people who reduce motion
- Get matching settings for the web, iPhone, Android or Flutter
- Choose an animation tool, or find out you don’t need one

### What it checks

- Opening and closing menus, dialogs and folding sections: fast clicks, Escape, anything still blocking once closed
- Return to the right place for keyboard users after a dialog closes
- Stretched content, things growing from nothing, text that vanishes and returns on scroll
- Movement that continues when the user has reduced motion
- Scroll animation: same picture going down, coming back and arriving directly
- Dropped frames and long tasks, on a deliberately slowed processor

### How it works

Your agent:

1. checks that the animation is useful in the first place;
2. picks the simplest solution, often a few lines of CSS;
3. records the animation in slow motion and fixes the problems;
4. tests menus and windows with fast clicks, the Escape key and closing, then opens the tabs;
5. adds a calmer version for users who have reduced motion on their device.

The skill includes code examples, which your agent adapts to your page.

### Before you start

You don’t need anything beyond the skill to create or fix an animation. Filming it in slow motion and checking it takes Node.js 20 and [Playwright](https://playwright.dev), and analysing a screen recording takes [ffmpeg](https://ffmpeg.org).

- The check finds faults, but it can’t tell you whether a movement feels good.
- The check opens each tab only once. It doesn’t try things you drag, or every step of keyboard navigation.
- The check doesn’t imitate a slow graphics chip, so you still need to try the page on a real phone.
- This skill animates interfaces with code. For a video that follows scrolling, use [Detach-motion](../detach-motion/README.md#english). For a set of icons, use [Detach-icon](../detach-icon/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
