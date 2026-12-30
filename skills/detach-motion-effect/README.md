<img src="../../assets/detach-motion-effect.svg" alt="" width="180">

# Detach-motion-effect

[Français](#français) · [English](#english)

## Français

Avec ce skill, votre agent corrige un menu qui saccade, une fenêtre qui se bloque ou un bouton qui ne réagit pas. Il regarde ensuite le mouvement image par image pour trouver les derniers défauts.

### Exemples de demandes

- « Cette fenêtre s’ouvre trop lentement. »
- « Le menu se bloque quand je clique vite. »
- « Ajoute une transition entre la liste et la fiche. »
- « Fais sentir que le bouton a bien réagi. »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-motion-effect
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-motion-effect` dans Claude Code ou `$detach-motion-effect` dans Codex.

### Ce que fait votre agent

1. Il se demande si le mouvement est utile.
2. Il choisit la solution la plus simple, souvent quelques lignes de CSS.
3. Il filme l’animation au ralenti et corrige les défauts. Il essaie aussi les menus, les fenêtres et les onglets de la page : clics rapides, clavier, fermeture.
4. Il prévoit une version calme pour les personnes qui réduisent les animations.

Le skill contient des recettes prêtes à adapter pour les boutons, les listes, les pages, le défilement, les gestes, les récompenses et les conversations avec une IA.

Le film au ralenti demande Node.js 20 et [Playwright](https://playwright.dev). Pour une vidéo qui suit le défilement, utilisez [Detach-motion](../detach-motion/README.md#français).

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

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
