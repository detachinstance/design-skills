<img src="../../assets/detach-ux.svg" alt="" width="180">

# Detach-ux

[Français](#français) · [English](#english)

## Français

Montrez un parcours à votre agent, ou décrivez celui que vous voulez créer. Avec ce skill, il cherche les décisions vraiment nécessaires, puis vous propose un chemin avec moins de questions et une solution pour les moments difficiles.

### Exemples de demandes

- « Trop de gens abandonnent notre inscription. Où est-ce que ça bloque ? »
- « Imagine le parcours pour réserver une salle. »
- « Que se passe-t-il si le paiement échoue ? »
- « Vérifie que les trois problèmes de la dernière fois sont réglés. »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-ux
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-ux` dans Claude Code ou `$detach-ux` dans Codex.

### Ce que fait votre agent

1. Il écrit ce que la personne doit voir à la fin.
2. Il garde les décisions utiles et retire les autres.
3. Il prévoit les erreurs, l’attente et le retour en arrière.
4. Il vous signale ce qu’il a lu sans pouvoir l’essayer.
5. Il prépare la suite : le parcours, les mots exacts et les promesses à tenir, comme « enregistré » ou « envoyé ».

Donnez-lui un accès de test si votre site existe déjà. Il s’arrête avant un vrai paiement, un envoi ou une suppression.

Il ne dessine pas les écrans et n’écrit pas le code. Pour cela, utilisez [Detach-ui](../detach-ui/README.md#français) ou [Detach-frontend](../detach-frontend/README.md#français).

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

## English

Show your agent a journey, or describe the one you want to create. With this skill, it looks for the decisions people really need to make, then suggests a path with fewer questions and a way out of difficult moments.

### Example requests

- "Too many people give up on our sign-up. Where do they get stuck?"
- "Design the journey for booking a room."
- "What happens if the payment fails?"
- "Check that the three problems from last time are solved."

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-ux
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-ux` in Claude Code or `$detach-ux` in Codex.

### What your agent does

1. It writes down what the person should see at the end.
2. It keeps the decisions that matter and removes the others.
3. It plans for errors, waiting and going back.
4. It tells you what it has read but could not try.
5. It prepares what comes next: the journey, the exact words and the promises to keep, such as "saved" or "sent".

Give it a test account if your site already exists. It stops before a real payment, message or deletion.

It does not draw the screens or write the code. For that, use [Detach-ui](../detach-ui/README.md#english) or [Detach-frontend](../detach-frontend/README.md#english).

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
