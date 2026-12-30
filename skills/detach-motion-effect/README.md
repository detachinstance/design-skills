<img src="../../assets/detach-motion-effect.svg" alt="" width="180">

# Detach-motion-effect

[Français](#français) · [English](#english)

## Français

Menu saccadé, fenêtre bloquée, bouton sans réaction : votre agent corrige l’animation, puis l’examine image par image pour repérer les derniers défauts.

### Exemples de demandes

- « Cette fenêtre s’ouvre trop lentement. »
- « Le menu se bloque quand je clique vite. »
- « Ajoute une transition entre la liste et la fiche. »
- « On ne dirait pas que le bouton a réagi, corrige ça. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/skills --skill detach-motion-effect
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-motion-effect` dans Claude Code ou `$detach-motion-effect` dans Codex.

### Déroulement

Votre agent :

1. vérifie d’abord que l’animation est utile ;
2. choisit la solution la plus simple, souvent quelques lignes de CSS ;
3. filme l’animation au ralenti et corrige les défauts ;
4. teste les menus, les fenêtres et les onglets : clics rapides, clavier, fermeture ;
5. prévoit une version plus calme pour les utilisateurs qui ont réduit les animations sur leur appareil.

Le skill comprend aussi des exemples à adapter : boutons, listes, pages, défilement, gestes, récompenses et conversations avec une IA.

Les captures au ralenti nécessitent Node.js 20 et [Playwright](https://playwright.dev). Pour une vidéo qui suit le défilement, utilisez [Detach-motion](../detach-motion/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

With this skill, your agent fixes a menu that stutters, a window that gets stuck or a button that does not react. Then it looks at the movement frame by frame to find the last faults.

### Example requests

- "This window opens too slowly."
- "The menu gets stuck when I click fast."
- "Add a transition between the list and the detail page."
- "Make it feel like the button has reacted."

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-motion-effect
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-motion-effect` in Claude Code or `$detach-motion-effect` in Codex.

### What your agent does

1. It asks whether the movement is useful.
2. It picks the simplest solution, often a few lines of CSS.
3. It films the animation in slow motion and corrects the faults. It also tries the menus, windows and tabs of the page: quick clicks, keyboard, closing.
4. It provides a calm version for people who reduce animations.

The skill includes recipes to adapt for buttons, lists, pages, scrolling, gestures, rewards and conversations with an AI.

The slow-motion film needs Node.js 20 and [Playwright](https://playwright.dev). For a video that follows scrolling, use [Detach-motion](../detach-motion/README.md#english).

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
