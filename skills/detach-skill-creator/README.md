<img src="../../assets/detach-skill-creator.svg" alt="" width="180">

# Detach-skill-creator

[Français](#français) · [English](#english)

## Français

Vous expliquez souvent la même chose à votre agent ? Avec ce skill, il en fait un skill réutilisable, puis compare les résultats avec et sans lui.

### Exemples de demandes

- « Fais un skill de ce que nous venons de faire. »
- « Relis ce skill, sans rien modifier. »
- « Pourquoi mon skill ne se déclenche-t-il jamais ? »
- « Prépare ce skill pour GitHub. »
- « Est-ce que je pourrais vendre ce skill ? »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-skill-creator
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-skill-creator` dans Claude Code ou `$detach-skill-creator` dans Codex.

### Ce que fait votre agent

1. Il vérifie d’abord qu’un skill est utile.
2. Il écrit seulement ce qui manque à l’agent.
3. Il donne la même demande à deux agents, avec et sans le skill.
4. Il vous montre les deux résultats sur une page, sans dire lequel vient du skill. Vous choisissez le meilleur.
5. Il attend votre accord avant de publier.

Si vous demandez seulement un avis, il ne modifie aucun fichier. S’il répare un skill, il peut garder l’ancienne version pour comparer.

### Bon à savoir

- La comparaison utilise plus de temps et de crédits qu’une demande simple.
- Les outils de contrôle demandent Node.js 20. Vous n’avez rien d’autre à installer, ni clé d’accès à fournir.
- Ces outils travaillent sur votre ordinateur et n’envoient rien. Les demandes de test passent par votre agent, comme vos autres demandes.
- Les essais sont rangés dans un dossier `skill-work`, à côté de vos skills. Vous pouvez le supprimer après.
- Nous avons testé les outils sur Mac. Nous ne les avons pas encore essayés sur Windows ni sur Linux.

Pour vérifier que les outils fonctionnent, lancez `node scripts/test.mjs` dans le dossier du skill.

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

## English

Do you often explain the same thing to your agent? With this skill, it turns it into a reusable skill, then compares the results with and without it.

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
