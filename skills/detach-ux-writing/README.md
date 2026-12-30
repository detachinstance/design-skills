<img src="../../assets/detach-ux-writing.svg" alt="" width="180">

# Detach-ux-writing

[Français](#français) · [English](#english)

## Français

Votre agent écrit et relit les textes de votre interface, en français et en anglais : boutons, champs, erreurs, confirmations, écrans vides, notifications. Il les corrige directement dans le code ou dans les fichiers de traduction.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux-writing.jpg"><img src="../../assets/exemples/detach-ux-writing.webp" alt="« Erreur 402 » devient un message qui explique le problème et propose une solution." width="600"></picture>

### Exemples de demandes

- « Relis les textes de cet écran. »
- « Que doit dire ce message quand le paiement échoue ? »
- « Écris la confirmation avant la suppression d’un projet. »
- « Reprends fr.json, on dirait une traduction. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-ux-writing
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-ux-writing` dans Claude Code ou `$detach-ux-writing` dans Codex.

### Déroulement

Votre agent :

1. lit l’écran, ceux qui l’entourent et le code derrière chaque bouton ;
2. relève les mots déjà employés et propose un seul nom pour chaque chose ;
3. écrit ou corrige les textes, sans toucher au fonctionnement ;
4. présente les changements dans un tableau : avant, après, pourquoi ;
5. signale les informations qui manquent, comme un délai ou une adresse, sans les inventer.

Le français suit ses propres règles : « vous » ou « tu » du début à la fin, zéro au singulier, espaces insécables, phrases qui ne supposent pas le genre de la personne. Pour les cookies et la résiliation, le skill s’appuie sur des sources publiques, dont la CNIL. Il ne remplace pas un avis juridique.

Un script relève les points à revoir : boutons vagues, erreurs sans solution, mélange de « tu » et de « vous », traductions ou variables manquantes. Il lit les fichiers HTML, JSX, TSX, Vue, Svelte, JavaScript, TypeScript et les traductions en JSON, sans rien modifier. Il nécessite Node.js 20.

Pour un article, une page de présentation ou un e-mail, utilisez plutôt [Detach-tone](../detach-tone/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent writes and reviews the words in your interface, in English and French: buttons, fields, errors, confirmations, empty screens, notifications. It edits them right in your code or translation files.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux-writing-en.jpg"><img src="../../assets/exemples/detach-ux-writing-en.webp" alt="“Error 402” becomes a message that explains the problem and offers a way out." width="600"></picture>

### Things to ask

- "Review the wording on this screen."
- "What should we say when a payment fails?"
- "Write the dialog people see before they delete a project."
- "Check that en.json and fr.json say the same thing."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-ux-writing
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-ux-writing` in Claude Code or `$detach-ux-writing` in Codex.

### How it works

Your agent:

1. reads the screen, the ones around it and the code behind each button;
2. lists the words you already use and suggests one name for each thing;
3. writes or fixes the text and leaves the behaviour alone;
4. shows the changes in a table: before, after, why;
5. points out missing facts, such as a deadline or a support address, instead of making them up.

It avoids guilt trips, false urgency and "Are you sure?". Before something is deleted, the text says what goes and whether it can come back. Names for screen readers follow WCAG 2.2 and the French RGAA.

A script lists what deserves a second look: vague buttons, errors with no way out, one action under two names, missing translations or variables. It reads HTML, JSX, TSX, Vue, Svelte, JavaScript, TypeScript and JSON translation files, and never edits them. It needs Node.js 20.

For an article, a landing page or an email, use [Detach-tone](../detach-tone/README.md#english) instead.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
