<img src="../../assets/detach-tone.svg" alt="" width="180">

# Detach-tone

[Français](#français) · [English](#english)

## Français

Votre texte est trop raide, ou sent l’IA ? Donnez-le à votre agent avec ce skill. Il le réécrit en français ou en anglais, et garde vos chiffres, vos noms et vos citations.

### Exemples de demandes

- « Ce texte sent l’IA. Reprends-le. »
- « Mets mes notes au propre pour le blog. »
- « Écris ma bio en cinq lignes. »
- « Adapte cette page en anglais. »
- « Corrige les fautes, sans toucher au reste. »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-tone
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-tone` dans Claude Code ou `$detach-tone` dans Codex.

### Ce que fait votre agent

1. Il repère à qui le texte s’adresse et ce qu’il doit dire.
2. Il garde vos chiffres, vos noms et vos citations.
3. Il enlève les formules toutes faites.
4. Il vous signale les informations qui manquent, sans les inventer.

Pour qu’il écrive comme vous, montrez-lui un texte dont vous êtes content.

### Vérifier un texte vous-même

Le skill contient un script qui repère les formules toutes faites, les mots exagérés et les phrases trop longues. Il faut Node.js 20. Les messages du script sont en anglais.

Dans Claude Code, lancez depuis votre projet :

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs texte.md
```

Avec un autre agent, remplacez le début du chemin par le dossier où le skill est installé.

Le script ne modifie pas votre texte. Gardez une formule s’il la signale à tort.

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

## English

Is your text stiff, or does it sound like AI? Give it to your agent with this skill. It rewrites it in French or English and keeps your numbers, names and quotes.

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
