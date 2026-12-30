<img src="../../assets/detach-write.svg" alt="" width="180">

# Detach-write

[Français](#français) · [English](#english)

## Français

Votre agent vous interviewe, puis rédige l’article avec vos propres mots. Vos idées et vos anecdotes viennent de vous : il n’en invente aucune.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-write.jpg"><img src="../../assets/exemples/detach-write.webp" alt="Les notes sont triées, l’une est écartée, et les autres forment un article." width="600"></picture>

### Exemples de demandes

- « Interviewe-moi pour écrire un article sur notre chantier. »
- « J’ai pris des notes en vrac, aide-moi à en tirer un tutoriel. »
- « Je veux raconter ce que ce projet m’a appris. »
- « Voici la transcription de mon mémo vocal, fais-en un article. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-write
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-write` dans Claude Code ou `$detach-write` dans Codex.

### Déroulement

Votre agent :

1. pose une ou deux questions à la fois et note vos réponses mot pour mot ;
2. propose une idée principale et un plan, que vous validez ;
3. revient vers vous lorsqu’il manque un exemple ou un avis ;
4. rédige à partir de vos phrases, sans les répétitions ni les hésitations ;
5. vérifie que chaque chiffre et chaque anecdote figurent bien dans vos réponses.

Si le temps vous manque, demandez un premier jet : les passages incomplets y sont signalés entre crochets.

Vos réponses sont conservées dans un fichier à part. Relisez-le avant de le partager : il peut contenir des propos que vous ne souhaitez pas rendre publics.

Pour corriger un texte déjà écrit, choisissez plutôt [Detach-tone](../detach-tone/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent interviews you, then writes the article in your own words. The ideas and stories are yours. It doesn't make any up.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-write-en.jpg"><img src="../../assets/exemples/detach-write-en.webp" alt="The notes are sorted, one is dropped, and the others make an article." width="600"></picture>

### Things to ask

- "Interview me for an article about our building project."
- "I have some rough notes. Help me turn them into a tutorial."
- "I want to write about what this project taught me."
- "Here's the transcript of my voice memo. Turn it into an article."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-write
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-write` in Claude Code or `$detach-write` in Codex.

### How it works

Your agent:

1. asks one or two questions at a time and writes down your exact answers;
2. suggests a main idea and an outline for you to approve;
3. comes back to you when an example or an opinion is missing;
4. writes from your sentences, minus the repetition and false starts;
5. checks that every number and story can be found in your answers.

Short on time? Ask for a first draft. Anything still missing is marked in square brackets.

Your answers are kept in a separate file. Read it before you share it, since it may include things you'd rather keep private.

To edit a text you've already written, use [Detach-tone](../detach-tone/README.md#english) instead.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
