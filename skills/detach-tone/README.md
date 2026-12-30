<img src="../../assets/detach-tone.svg" alt="" width="180">

# Detach-tone

[Français](#français) · [English](#english)

## Français

Confiez à votre agent un texte trop raide ou qui sent l’IA. Il le réécrit en français ou en anglais, en conservant vos chiffres, vos noms et vos citations. Il peut aussi rédiger un texte à partir de vos notes.

### Exemples de demandes

- « Ce texte sent l’IA, réécris-le. »
- « Mets mes notes au propre pour le blog. »
- « Rédige ma bio en cinq lignes. »
- « Adapte cette page en anglais. »
- « Corrige uniquement les fautes. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/skills --skill detach-tone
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

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Give your agent a text that is stiff or sounds like AI. With this skill, it rewrites it in French or English and keeps your numbers, names and quotes.

### Example requests

- "This text sounds like AI. Rewrite it."
- "Tidy up my notes for the blog."
- "Write my bio in five lines."
- "Adapt this page into French."
- "Correct the mistakes and leave the rest."

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-tone
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-tone` in Claude Code or `$detach-tone` in Codex.

### What your agent does

1. It works out who the text is for and what it has to say.
2. It keeps your numbers, names and quotes.
3. It removes stock phrases.
4. It tells you which facts are missing, without making them up.

To have it write like you, show it a text you are happy with.

### Check a text yourself

The skill includes a script that finds stock phrases, exaggeration and sentences that are too long. You need Node.js 20.

In Claude Code, run this from your project:

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs text.md
```

With another agent, replace the start of the path with the folder where the skill is installed.

The script does not change your text. Keep a phrase if it was flagged by mistake.

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
