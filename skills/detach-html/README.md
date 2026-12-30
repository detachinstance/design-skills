<img src="../../assets/detach-html.svg" alt="" width="180">

# Detach-html

[Français](#français) · [English](#english)

## Français

À partir de vos notes, votre agent crée une page web prête à envoyer par e-mail. Elle tient dans un seul fichier et s’ouvre sur ordinateur comme sur téléphone, même hors connexion.

### Exemples de demandes

- « Transforme ces notes en une page à envoyer au client. »
- « Présente notre nouvelle fonctionnalité en une page. »
- « Compare ces trois offres sur une page à imprimer. »
- « Fais le bilan du projet, chiffres à l’appui. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/skills --skill detach-html
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-html` dans Claude Code ou `$detach-html` dans Codex.

### Déroulement

Votre agent :

1. retient l’essentiel de vos notes, sur deux ou trois écrans ;
2. remplace le texte par un tableau, des étapes ou un aperçu d’écran quand c’est plus parlant ;
3. réunit le tout dans un seul fichier ;
4. signale les informations manquantes sans les inventer.

Indiquez-lui les couleurs de votre marque : il les applique à toute la page.

Deux scripts contrôlent le résultat. Le premier vérifie que la page ne dépend d’aucun autre fichier. Le second en fait des captures sur ordinateur, sur téléphone et en version imprimée. Ils nécessitent Node.js 20, ainsi que [Playwright](https://playwright.dev) pour le second.

Pour un site complet ou des diapositives, tournez-vous vers un autre outil.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Give your notes to your agent. With this skill, it turns them into a web page in a single file. You send it by email, and it opens on a computer or a phone, even offline.

### Example requests

- "Turn these notes into a page I can send to the client."
- "Present our new feature on one page."
- "Compare these three offers on a page I can print."
- "Write up the project with its numbers."

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-html
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-html` in Claude Code or `$detach-html` in Codex.

### What your agent does

1. It keeps what your reader needs, on two or three screens.
2. It shows a screen, a conversation, steps or a table when that is clearer than text.
3. It puts everything in a single file.
4. It tells you what is missing, without making it up.

Give it your brand colours and it applies them to the whole page.

A first script checks that the page depends on no other file. A second one opens it in a browser and takes pictures of it on a computer, on a phone and in print. You need Node.js 20, and [Playwright](https://playwright.dev) for the second. For a full website or slides, choose another tool.

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
