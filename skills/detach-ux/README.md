<img src="../../assets/detach-ux.svg" alt="" width="180">

# Detach-ux

[Français](#français) · [English](#english)

## Français

Lorsque des utilisateurs abandonnent une inscription ou se perdent avant de payer, votre agent refait le parcours à leur place. Il repère ce qui les bloque et propose une version plus simple. Il peut aussi concevoir un parcours de zéro.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux.jpg"><img src="../../assets/exemples/detach-ux.webp" alt="La réservation passe de cinq étapes à deux." width="600"></picture>

### Exemples de demandes

- « Trop d’utilisateurs abandonnent l’inscription. Où est-ce que ça bloque ? »
- « Conçois le parcours de réservation d’une salle. »
- « Que se passe-t-il si le paiement échoue ? »
- « Est-il aussi simple de résilier que de s’abonner ? »
- « Comment font les autres sites pour l’annulation ? Regarde avant de concevoir la nôtre. »
- « Vérifie que les trois problèmes de la dernière fois sont résolus. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-ux
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-ux` dans Claude Code ou `$detach-ux` dans Codex.

### Déroulement

Votre agent :

1. définit ce que l’utilisateur doit voir à la fin du parcours ;
2. supprime les questions et les étapes inutiles ;
3. prévoit les erreurs, les temps d’attente et les retours en arrière ;
4. distingue ce qu’il a testé de ce qu’il a seulement lu ;
5. décrit le nouveau parcours, avec les textes exacts et les conditions à remplir avant d’afficher « enregistré » ou « envoyé ».

Il peut aussi étudier la façon dont quatre à six autres produits traitent le même besoin. Il en tire une recommandation adaptée au vôtre, et précise ce qu’il a essayé lui-même.

Si votre site est déjà en ligne, fournissez-lui un compte de test. Il s’arrête avant de valider un paiement, un envoi ou une suppression.

Ce skill ne dessine pas les écrans et n’écrit pas le code. Pour cela, utilisez [Detach-ui](../detach-ui/README.md#français) et [Detach-frontend](../detach-frontend/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

When users drop out of a sign-up or get lost before they pay, your agent goes through the flow in their place. It finds what stops them and suggests a simpler version. It can also design a flow from scratch.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux-en.jpg"><img src="../../assets/exemples/detach-ux-en.webp" alt="Booking a room goes from five steps to two." width="600"></picture>

### Things to ask

- "Too many users drop out of our sign-up. Where do they get stuck?"
- "Design the flow for booking a room."
- "What happens if the payment fails?"
- "Is it as easy to cancel as it is to subscribe?"
- "How do other sites handle cancellations? Take a look before we design ours."
- "Check that the three problems from last time are fixed."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-ux
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-ux` in Claude Code or `$detach-ux` in Codex.

### How it works

Your agent:

1. defines what the user should see at the end;
2. removes questions and steps nobody needs;
3. plans for errors, waiting and going back;
4. separates what it tested from what it only read;
5. describes the new flow, with the exact wording and what must be true before the page says "saved" or "sent".

It can also look at how four to six other products handle the same need. You get one recommendation for your product, and it says which ones it tried itself.

If your site is already live, give it a test account. It stops before confirming a payment, sending a message or deleting anything.

This skill doesn't design screens or write code. For that, use [Detach-ui](../detach-ui/README.md#english) and [Detach-frontend](../detach-frontend/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
