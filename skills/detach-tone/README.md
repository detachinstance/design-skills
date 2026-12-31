<img src="../../assets/detach-tone.svg" alt="" width="180">

# Detach-tone

[Français](#français) · [English](#english)

## Français

Confiez à votre agent un texte trop raide ou qui sent l’IA. Il le réécrit en français ou en anglais, en conservant vos chiffres, vos noms et vos citations. Il peut aussi rédiger un texte à partir de vos notes.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-tone.jpg"><img src="../../assets/exemples/detach-tone.webp" alt="Les mots creux tombent. Il reste une phrase claire." width="600"></picture>

### Exemples de demandes

- « Ce texte sent l’IA, réécris-le. »
- « Mets mes notes au propre pour le blog. »
- « Rédige ma bio en cinq lignes. »
- « Adapte cette page en anglais. »
- « Corrige uniquement les fautes. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-tone
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-tone` dans Claude Code ou `$detach-tone` dans Codex.

### Déroulement

Votre agent :

1. cherche à qui s’adresse le texte et ce que le lecteur doit en retenir ;
2. supprime les formules toutes faites ;
3. vérifie que vos chiffres, vos noms et vos citations sont intacts ;
4. signale les informations manquantes sans les inventer.

Pour retrouver votre style, montrez-lui l’un de vos textes préférés.

### Contrôler un texte vous-même

Le skill comprend un script qui repère les formules toutes faites, les exagérations et les phrases trop longues. Il nécessite Node.js 20. Ses messages sont en anglais.

Avec Claude Code, lancez cette commande depuis votre projet :

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs texte.md
```

Avec un autre agent, remplacez le début du chemin par le dossier où le skill est installé.

Le script ne modifie pas votre texte. Il peut se tromper : si une formule vous convient, gardez-la.

Après une réécriture, comparez le nouveau texte à l’original :

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs texte.md --against original.md
```

Vous obtenez la liste des chiffres, des dates, des noms, des liens et des citations qui ont disparu ou qui ont été ajoutés.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Give your agent copy that feels stiff or sounds like AI. It rewrites it in French or English and keeps your numbers, names and quotes. It can also turn your notes into a finished text.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-tone-en.jpg"><img src="../../assets/exemples/detach-tone-en.webp" alt="The empty words fall away. A clear sentence is left." width="600"></picture>

### Things to ask

- "This sounds like AI. Rewrite it."
- "Clean up my notes for the blog."
- "Write my bio in five lines."
- "Adapt this page into French."
- "Fix the mistakes and leave the rest alone."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-tone
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-tone` in Claude Code or `$detach-tone` in Codex.

### How it works

Your agent:

1. works out who will read the text and what they should take away;
2. cuts stock phrases;
3. checks that your numbers, names and quotes haven't changed;
4. points out missing facts instead of making them up.

To make it sound like you, show it something you've written and are happy with.

### Check a text yourself

The skill comes with a script that spots stock phrases, exaggeration and sentences that run too long. It needs Node.js 20.

In Claude Code, run this from your project:

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs text.md
```

With another agent, replace the start of the path with the folder where the skill is installed.

The script never changes your text. It can be wrong, so if a phrase works, keep it.

After a rewrite, compare the new text with the original:

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs text.md --against original.md
```

You get a list of the numbers, dates, names, links and quotes that were lost or added.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
