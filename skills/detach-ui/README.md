<img src="../../assets/detach-ui.svg" alt="" width="180">

# Detach-ui

[Français](#français) · [English](#english)

## Français

Votre agent cherche un concept adapté à votre sujet, puis choisit les couleurs, les polices et la mise en page qui en découlent. Il contrôle le rendu sur ordinateur et sur téléphone, et corrige les défauts.

### Exemples de demandes

- « Conçois la page d’accueil de notre atelier. »
- « Cette page est fade, donne-lui du caractère. »
- « Montre-moi trois pistes côte à côte. »
- « Simplifie la page des réglages en gardant tous les boutons. »
- « Cette page est illisible sur téléphone. »
- « Que penses-tu de cet écran ? Ne modifie rien. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/skills --skill detach-ui
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-ui` dans Claude Code ou `$detach-ui` dans Codex.

### Déroulement

Votre agent :

1. étudie votre marque et vos pages actuelles ;
2. résume son concept en une phrase et explique ses choix ;
3. construit la page avec vos vrais textes ;
4. contrôle le rendu sur des captures d’écran, corrige et retire le superflu ;
5. demande, pour une nouvelle page, l’avis d’un autre agent qui n’a pas participé au travail.

Si vous souhaitez comparer, il réunit plusieurs pistes sur une même page et vous laisse choisir.

Lorsque des images payantes sont nécessaires, il vous indique leur nombre, ainsi que leur prix s’il le connaît, et attend votre accord.

### Prérequis

Les captures et la préparation des images nécessitent Node 20, Playwright et un navigateur comme Chrome. Votre agent peut vous aider à les installer. Sans eux, il peut construire la page, mais vous prévient qu’il n’a pas pu contrôler le rendu.

Pour définir d’abord les étapes d’un parcours, commencez par [Detach-ux](../detach-ux/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Tell your agent what you want to present. With this skill, it looks for a visual idea linked to your subject. It takes the colours, fonts and layout from that idea. Then it looks at the result on a computer and on a phone, and corrects what gets in the way.

### Example requests

- "Design the home page of our workshop."
- "This page is dull. Give it some character."
- "Show me three directions side by side."
- "Simplify the settings page, keep every button."
- "This page is unreadable on a phone."
- "What do you think of this screen? Don't change anything."

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-ui
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-ui` in Claude Code or `$detach-ui` in Codex.

### What your agent does

1. It looks at your brand and your current screens.
2. It suggests an idea in one sentence, with the choices that follow from it. If you want to compare, it puts several directions on one page and you choose.
3. It builds the page with your real text.
4. It looks at screenshots, corrects and removes what is not needed.
5. For a new page, it asks another agent, who has not followed the work, for an opinion.

If it needs paid images, it tells you how many, and the price when it knows it, then waits for your agreement.

### What you need on your computer

Screenshots and image preparation need Node 20, Playwright and a browser such as Chrome. Your agent can help you install them. Without them, it can build the page, but it will tell you that it has not seen it.

To decide the steps of a journey, start with [Detach-ux](../detach-ux/README.md#english).

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
