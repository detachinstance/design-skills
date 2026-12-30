<img src="../../assets/detach-ux.svg" alt="" width="180">

# Detach-ux

[Français](#français) · [English](#english)

## Français

Lorsque des utilisateurs abandonnent une inscription ou se perdent avant de payer, votre agent refait le parcours à leur place. Il repère ce qui les bloque et propose une version plus simple. Il peut aussi concevoir un parcours de zéro.

### Exemples de demandes

- « Trop d’utilisateurs abandonnent l’inscription. Où est-ce que ça bloque ? »
- « Conçois le parcours de réservation d’une salle. »
- « Que se passe-t-il si le paiement échoue ? »
- « Vérifie que les trois problèmes de la dernière fois sont résolus. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/skills --skill detach-ux
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-ux` dans Claude Code ou `$detach-ux` dans Codex.

### Déroulement

Votre agent :

1. définit ce que l’utilisateur doit voir à la fin du parcours ;
2. supprime les questions et les étapes inutiles ;
3. prévoit les erreurs, les temps d’attente et les retours en arrière ;
4. distingue ce qu’il a testé de ce qu’il a seulement lu ;
5. décrit le nouveau parcours, avec les textes exacts et les conditions à remplir avant d’afficher « enregistré » ou « envoyé ».

Si votre site est déjà en ligne, fournissez-lui un compte de test. Il s’arrête avant de valider un paiement, un envoi ou une suppression.

Ce skill ne dessine pas les écrans et n’écrit pas le code. Pour cela, utilisez [Detach-ui](../detach-ui/README.md#français) et [Detach-frontend](../detach-frontend/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Show your agent a journey, or describe the one you want to create. With this skill, it finds the questions nobody needs, then suggests a shorter journey. It also plans what happens when something fails or takes time.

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
