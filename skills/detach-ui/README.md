<img src="../../assets/detach-ui.svg" alt="" width="180">

# Detach-ui

[Français](#français) · [English](#english)

## Français

Votre agent cherche un concept adapté à votre sujet, puis choisit les couleurs, les polices et la mise en page qui en découlent. Il contrôle le rendu sur ordinateur et sur téléphone, et corrige les défauts.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ui.jpg"><img src="../../assets/exemples/detach-ui.webp" alt="Un formulaire tassé devient lisible : titre plus grand, espaces, couleur et vrai bouton." width="600"></picture>

### Exemples de demandes

- « Conçois la page d’accueil de notre atelier. »
- « Cette page est fade, donne-lui du caractère. »
- « Montre-moi trois pistes côte à côte. »
- « J’aime cette affiche : inspire-toi de son style pour notre page d’accueil. »
- « Fenêtre ou panneau latéral ? Fais-moi essayer les deux. »
- « Simplifie la page des réglages en gardant tous les boutons. »
- « Cette page est illisible sur téléphone. »
- « Que penses-tu de cet écran ? Ne modifie rien. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-ui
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

Si vous aimez le style d’une affiche, d’un site ou d’une vidéo, montrez-le à votre agent. Il en relève les couleurs, le style des lettres et les proportions, puis en tire quelques principes qu’il applique à votre sujet. Le résultat s’en inspire sans copier ni le logo, ni les textes, ni les images.

Quand vous hésitez sur un menu ou un formulaire, il en construit plusieurs versions dans votre application. Vous passez de l’une à l’autre avec les touches 1, 2 et 3. Une fois votre choix fait, il intègre la version retenue et supprime les autres.

Lorsque des images payantes sont nécessaires, il vous indique leur nombre, ainsi que leur prix s’il le connaît, et attend votre accord.

### Prérequis

Les captures et la préparation des images nécessitent Node 20, Playwright et un navigateur comme Chrome. Votre agent peut vous aider à les installer. Sans eux, il peut construire la page, mais vous prévient qu’il n’a pas pu contrôler le rendu.

Pour définir d’abord les étapes d’un parcours, commencez par [Detach-ux](../detach-ux/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent finds a concept that fits your subject, then chooses the colours, fonts and layout to match. It checks the page on desktop and mobile, and fixes what looks wrong.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ui-en.jpg"><img src="../../assets/exemples/detach-ui-en.webp" alt="A cramped form gets clear sizes, room to breathe, a colour and a proper button." width="600"></picture>

### Things to ask

- "Design the home page for our workshop."
- "This page is bland. Give it some character."
- "Show me three directions side by side."
- "I like this poster. Use its style as inspiration for our home page."
- "Window or side panel? Let me try both."
- "Simplify the settings page, but keep every button."
- "This page is unreadable on a phone."
- "What do you think of this screen? Don't change anything."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-ui
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-ui` in Claude Code or `$detach-ui` in Codex.

### How it works

Your agent:

1. studies your brand and your current pages;
2. sums up its concept in one sentence and explains its choices;
3. builds the page with your real copy;
4. checks screenshots, fixes problems and removes clutter;
5. for a new page, gets a second opinion from an agent that wasn't involved.

If you'd like to compare, it puts several directions on one page and lets you choose.

If you like the style of a poster, a website or a video, show it to your agent. It notes the colours, lettering and proportions, then draws out a few principles and applies them to your subject. The result takes inspiration from the original without copying its logo, text or images.

Can't decide how a menu or a form should work? It builds several versions inside your app, and you switch between them with the 1, 2 and 3 keys. Once you've picked one, it builds that version in for real and removes the rest.

If it needs paid images, it tells you how many, and the price if it knows it, then asks before going ahead.

### Requirements

Taking screenshots and preparing images requires Node 20, Playwright and a browser such as Chrome. Your agent can help you install them. Without them, it can still build the page, but it will tell you it hasn't seen it.

To work out the steps of a flow first, start with [Detach-ux](../detach-ux/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
