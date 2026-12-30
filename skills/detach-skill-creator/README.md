<img src="../../assets/detach-skill-creator.svg" alt="" width="180">

# Detach-skill-creator

[Français](#français) · [English](#english)

## Français

Si vous répétez sans cesse les mêmes consignes à votre agent, demandez-lui d’en faire un skill. Il le rédige, puis compare les résultats obtenus avec et sans, pour vérifier que le skill apporte vraiment quelque chose.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-skill-creator.jpg"><img src="../../assets/exemples/detach-skill-creator.webp" alt="Un dossier de fichiers et une liste de contrôles" width="600"></picture>

Les fichiers entrent dans le dossier, puis le skill passe trois contrôles.

### Exemples de demandes

- « Fais un skill de ce qu’on vient de faire. »
- « Relis ce skill sans rien modifier. »
- « Pourquoi mon skill ne se déclenche-t-il jamais ? »
- « Prépare ce skill pour GitHub. »
- « Est-ce que je pourrais vendre ce skill ? »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-skill-creator
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-skill-creator` dans Claude Code ou `$detach-skill-creator` dans Codex.

### Déroulement

Votre agent :

1. vérifie d’abord qu’un skill est utile ;
2. se limite à ce que l’agent ne sait pas déjà ;
3. confie la même demande à deux agents, l’un avec le skill, l’autre sans ;
4. vous présente les deux résultats à l’aveugle pour que vous choisissiez le meilleur ;
5. attend votre accord avant toute publication.

Si vous demandez un simple avis, aucun fichier n’est modifié. Lors d’une correction, votre agent peut conserver l’ancienne version pour comparer.

### Bon à savoir

- Une comparaison demande plus de temps et de crédits qu’une demande classique.
- Les outils de contrôle nécessitent Node.js 20. Il n’y a rien d’autre à installer, ni clé d’accès à fournir.
- Ces outils fonctionnent sur votre ordinateur et n’envoient rien. Les demandes de test passent par votre agent, comme toutes les autres.
- Les essais sont enregistrés dans un dossier `skill-work`, à côté de vos skills. Vous pouvez ensuite le supprimer.
- Ces outils ont été testés sur Mac, mais pas encore sur Windows ni sur Linux.

Pour vérifier leur bon fonctionnement, lancez `node scripts/test.mjs` dans le dossier du skill.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

If you keep giving your agent the same instructions, ask it to turn them into a skill. It writes the skill, then compares results with and without it to see whether it really helps.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-skill-creator.jpg"><img src="../../assets/exemples/detach-skill-creator.webp" alt="A folder of files and a list of checks" width="600"></picture>

The files drop into the folder, then the skill goes through three checks. The text in the picture is in French.

### Things to ask

- "Turn what we just did into a skill."
- "Review this skill. Don't change anything."
- "Why does my skill never trigger?"
- "Get this skill ready for GitHub."
- "Could I sell this skill?"

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-skill-creator
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-skill-creator` in Claude Code or `$detach-skill-creator` in Codex.

### How it works

Your agent:

1. checks that you need a skill in the first place;
2. writes only what an agent doesn't already know;
3. gives the same task to two agents, one with the skill and one without;
4. shows you both results without saying which is which, so you can pick the better one;
5. asks before publishing anything.

If you only ask for feedback, it doesn't change any files. When it fixes a skill, it can keep the old version for comparison.

### Good to know

- A comparison takes more time and credits than an ordinary request.
- The checking tools need Node.js 20. There's nothing else to install, and no access key to provide.
- These tools run on your computer and don't send anything. Test requests go through your agent, like any other request.
- Test runs are saved in a `skill-work` folder next to your skills. You can delete it afterwards.
- We've tested these tools on Mac, but not yet on Windows or Linux.

To check that everything works, run `node scripts/test.mjs` in the skill's folder.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
