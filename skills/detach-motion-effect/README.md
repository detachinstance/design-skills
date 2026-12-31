<img src="../../assets/detach-motion-effect.svg" alt="" width="180">

# Detach-motion-effect

[Français](#français) · [English](#english)

## Français

Menu saccadé, fenêtre bloquée, bouton sans réaction : votre agent corrige l’animation, puis l’examine image par image pour repérer les derniers défauts.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect.jpg"><img src="../../assets/exemples/detach-motion-effect.webp" alt="La flèche du logo saute d’une touche à l’autre. La touche s’enfonce, la barre s’incline et la lumière gagne tout le décor." width="600"></picture>

### Exemples de demandes

- « Cette fenêtre s’ouvre trop lentement. »
- « Le menu se bloque quand je clique vite. »
- « Ajoute une transition entre la liste et la fiche. »
- « On ne dirait pas que le bouton a réagi, corrige ça. »
- « Voici un enregistrement de mon écran : trouve l’image où ça saute. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-motion-effect
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-motion-effect` dans Claude Code ou `$detach-motion-effect` dans Codex.

### Déroulement

Votre agent :

1. vérifie d’abord que l’animation est utile ;
2. choisit la solution la plus simple, souvent quelques lignes de CSS ;
3. filme l’animation au ralenti et corrige les défauts ;
4. teste les menus, les fenêtres et les onglets : clics rapides, clavier, fermeture ;
5. prévoit une version plus calme pour les utilisateurs qui ont réduit les animations sur leur appareil.

Votre agent peut aussi animer une icône pour montrer ce qu’elle fait : un marque-page qui se balance, une flèche qui se pose. Si l’attente se prolonge, il propose un indicateur de chargement, comme une rangée de dominos ou un bloc qui roule.

Le skill comprend aussi des exemples à adapter : boutons, listes, pages, défilement, gestes, récompenses et conversations avec une IA.

Quand une animation saccade, votre agent compte les images perdues, avant et après la correction. La mesure se fait avec un processeur ralenti volontairement : elle ne remplace pas un essai sur un vrai téléphone.

Les captures au ralenti nécessitent Node.js 20 et [Playwright](https://playwright.dev). Pour une vidéo qui suit le défilement, utilisez [Detach-motion](../detach-motion/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent fixes menus that stutter, windows that freeze and buttons that don't respond. Then it goes through the animation frame by frame to catch what's left.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-effect.jpg"><img src="../../assets/exemples/detach-motion-effect.webp" alt="The arrow from the logo jumps from key to key. The key sinks, the bar tilts and light spreads across the background." width="600"></picture>

### Things to ask

- "This window opens too slowly."
- "The menu freezes when I click fast."
- "Add a transition between the list and the detail page."
- "You can't tell the button was pressed. Fix it."
- "Here's a recording of my screen. Find the frame where it jumps."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-motion-effect
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-motion-effect` in Claude Code or `$detach-motion-effect` in Codex.

### How it works

Your agent:

1. checks that the animation is useful in the first place;
2. picks the simplest solution, often a few lines of CSS;
3. records the animation in slow motion and fixes the problems;
4. tests menus, windows and tabs with fast clicks, the keyboard and closing;
5. adds a calmer version for users who have reduced motion on their device.

Your agent can also animate an icon so it shows what it does, like a bookmark that swings or an arrow that lands. For longer waits, it can add a loading animation, such as a row of dominoes or a rolling block.

The skill also includes examples to adapt: buttons, lists, pages, scrolling, gestures, rewards and AI chats.

When an animation stutters, your agent counts the dropped frames before and after the fix. The processor is slowed down on purpose for this test, but you still need to try the page on a real phone.

Slow-motion recordings require Node.js 20 and [Playwright](https://playwright.dev). For a video that follows scrolling, use [Detach-motion](../detach-motion/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
