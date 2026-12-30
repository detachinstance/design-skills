<img src="../../assets/detach-skill-creator.svg" alt="" width="180">

# Detach-skill-creator

[Français](#français) · [English](#english)

## Français

Si vous répétez sans cesse les mêmes consignes à votre agent, demandez-lui d’en faire un skill. Il le rédige, puis compare les résultats obtenus avec et sans, pour vérifier que le skill apporte vraiment quelque chose.

### Exemples de demandes

- « Fais un skill de ce qu’on vient de faire. »
- « Relis ce skill sans rien modifier. »
- « Pourquoi mon skill ne se déclenche-t-il jamais ? »
- « Prépare ce skill pour GitHub. »
- « Est-ce que je pourrais vendre ce skill ? »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/skills --skill detach-skill-creator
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

When you keep explaining the same thing to your agent, make it a skill. Your agent writes it, then compares the results with and without it.

### Example requests

- "Turn what we just did into a skill."
- "Review this skill without changing anything."
- "Why does my skill never trigger?"
- "Prepare this skill for GitHub."
- "Could I sell this skill?"

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-skill-creator
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-skill-creator` in Claude Code or `$detach-skill-creator` in Codex.

### What your agent does

1. It first checks that a skill would be useful.
2. It writes only what the agent lacks.
3. It gives the same request to two agents, with and without the skill.
4. It shows you both results on a page, without saying which one comes from the skill. You choose the better one.
5. It waits for your agreement before publishing.

If you only ask for an opinion, it changes no file. When it repairs a skill, it can keep the old version for comparison.

### Good to know

- The comparison uses more time and credits than a simple request.
- The checking tools need Node.js 20. You have nothing else to install, and no access key to provide.
- These tools work on your computer and send nothing. Test requests go through your agent, like your other requests.
- Trials are kept in a `skill-work` folder, next to your skills. You can delete it afterwards.
- We tested the tools on a Mac. We have not tried them on Windows or Linux yet.

To check that the tools work, run `node scripts/test.mjs` in the skill's folder.

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
