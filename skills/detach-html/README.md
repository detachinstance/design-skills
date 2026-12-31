<img src="../../assets/detach-html.svg" alt="" width="180">

# Detach-html

[Français](#français) · [English](#english)

## Français

À partir de vos notes, votre agent crée une page web prête à envoyer par e-mail. Elle tient dans un seul fichier et s’ouvre sur ordinateur comme sur téléphone, même hors connexion.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-html.jpg"><img src="../../assets/exemples/detach-html.webp" alt="Un pavé de texte devient une page où l’on fait varier le prix soi-même." width="600"></picture>

### Exemples de demandes

- « Transforme ces notes en une page à envoyer au client. »
- « Présente notre nouvelle fonctionnalité en une page. »
- « Compare ces trois offres sur une page à imprimer. »
- « Fais le bilan du projet, chiffres à l’appui. »
- « Montre l’évolution des ventes dans un graphique. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-html
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-html` dans Claude Code ou `$detach-html` dans Codex.

### Déroulement

Votre agent :

1. retient l’essentiel de vos notes, sur deux ou trois écrans ;
2. remplace le texte par un tableau, des étapes ou un aperçu d’écran quand c’est plus parlant ;
3. réunit le tout dans un seul fichier ;
4. signale les informations manquantes sans les inventer.

Indiquez-lui les couleurs de votre marque : il les applique à toute la page.

Pour un graphique, il choisit la forme d’après ce que vous voulez montrer. Les barres partent de zéro, et un mois sans données est signalé comme tel.

Deux scripts contrôlent le résultat. Le premier vérifie que la page ne dépend d’aucun autre fichier. Le second en fait des captures sur ordinateur, sur téléphone et en version imprimée. Ils nécessitent Node.js 20, ainsi que [Playwright](https://playwright.dev) pour le second.

Pour un site complet ou des diapositives, tournez-vous vers un autre outil.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent turns your notes into a web page you can email. It's a single file that opens on a computer or a phone, even offline.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-html-en.jpg"><img src="../../assets/exemples/detach-html-en.webp" alt="A wall of text becomes a page where you can try the price for yourself." width="600"></picture>

### Things to ask

- "Turn these notes into a page I can send to the client."
- "Present our new feature on one page."
- "Compare these three offers on a page I can print."
- "Sum up the project, with the numbers."
- "Show how sales have changed in a chart."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-html
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-html` in Claude Code or `$detach-html` in Codex.

### How it works

Your agent:

1. keeps the essentials of your notes, on two or three screens;
2. uses a table, steps or a picture of a screen where they're clearer than text;
3. puts everything in one file;
4. points out missing facts instead of making them up.

Give it your brand colours and it uses them throughout the page.

For a chart, it picks the form that fits what you want to show. Bars start at zero, and a month with no data is marked as such.

Two scripts check the result. The first makes sure the page doesn't depend on any other file. The second takes screenshots on desktop, on mobile and as printed. Both need Node.js 20, and the second also needs [Playwright](https://playwright.dev).

For a full website or slides, use a different tool.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
