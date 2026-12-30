<img src="../../assets/detach-design-system.svg" alt="" width="180">

# Detach-design-system

[Français](#français) · [English](#english)

## Français

Votre agent évalue le design system de votre projet et lui donne une note sur 100, expliquée ligne par ligne. Il classe ensuite les réparations, en commençant par les plus utiles, et réalise celles que vous choisissez.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-design-system.jpg"><img src="../../assets/exemples/detach-design-system.webp" alt="On change la couleur une fois, puis l’arrondi. Tous les composants suivent." width="600"></picture>

### Exemples de demandes

- « Note notre design system et dis-moi quoi réparer en premier. »
- « Quelles couleurs n’ont pas de version sombre ? »
- « Je n’ai qu’un fichier CSS : tires-en un petit design system. »
- « Signale les couleurs écrites en dur dans chaque pull request. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-design-system
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-design-system` dans Claude Code ou `$detach-design-system` dans Codex.

### Déroulement

Votre agent :

1. lit les fichiers du projet sans les modifier ;
2. relève les valeurs écrites en dur, les textes trop pâles et les couleurs sans version sombre ;
3. examine la cohérence des composants, leur usage au clavier et la documentation ;
4. donne la note, puis les réparations à faire en premier ;
5. corrige ce que vous avez choisi, et mesure de nouveau.

Pour chaque point perdu, vous savez quel fichier est en cause, avec le numéro de ligne quand c’est possible. Ce qui n’a pas pu être examiné est signalé et ne compte pas dans la note.

La note porte sur les fichiers lus. Elle ne dit ni si le design est réussi, ni si le produit est entièrement accessible.

Le script d’analyse fonctionne sur votre ordinateur, sans rien envoyer. Il nécessite Node.js 20 et lit le CSS, le Sass, le HTML, le JavaScript, le TypeScript, Vue, Svelte et les fichiers de tokens en JSON. Il ne lit ni Less, ni la configuration JavaScript de Tailwind.

Pour créer une nouvelle identité visuelle, tournez-vous vers [Detach-ui](../detach-ui/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent scores your design system out of 100 and shows where every point went. It ranks the repairs by how much they help, then makes the ones you pick.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-design-system-en.jpg"><img src="../../assets/exemples/detach-design-system-en.webp" alt="Change the colour once, then the corners. Every component follows." width="600"></picture>

### Things to ask

- "Score our design system and tell me what to fix first."
- "Which colours have no dark mode value?"
- "I only have one CSS file. Make a small design system out of it."
- "Flag hard-coded colours on every pull request."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-design-system
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-design-system` in Claude Code or `$detach-design-system` in Codex.

### How it works

Your agent:

1. reads the project files without changing them;
2. finds hard-coded values, hard-to-read text and colours missing from dark mode;
3. checks that components are consistent, work with a keyboard and match their documentation;
4. gives you the score and what to fix first;
5. fixes what you choose, then measures again.

Every lost point names a file, with the line number where possible. Anything it couldn't examine is listed and left out of the score.

The score covers the files it read. It won't tell you whether the design is good, or whether the whole product is accessible.

The analysis script runs on your computer and sends nothing. It needs Node.js 20 and reads CSS, Sass, HTML, JavaScript, TypeScript, Vue, Svelte and JSON token files. It doesn't read Less or Tailwind's JavaScript configuration.

To create a new visual identity, use [Detach-ui](../detach-ui/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
