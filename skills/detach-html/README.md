<img src="../../assets/detach-html.svg" alt="" width="180">

# Detach-html

[Français](#français) · [English](#english)

## Français

Donnez vos notes à votre agent. Avec ce skill, il en fait une page web contenue dans un seul fichier. Vous l’envoyez par e-mail, et elle s’ouvre sur ordinateur ou sur téléphone, même sans connexion.

### Exemples de demandes

- « Fais une page à envoyer au client à partir de ces notes. »
- « Présente notre nouvelle fonction en une page. »
- « Compare ces trois offres sur une page que je peux imprimer. »
- « Fais le bilan du projet, avec les chiffres. »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-html
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-html` dans Claude Code ou `$detach-html` dans Codex.

### Ce que fait votre agent

1. Il garde ce dont votre lecteur a besoin, sur deux ou trois écrans.
2. Il montre un écran, une conversation, des étapes ou un tableau quand c’est plus clair qu’un texte.
3. Il met tout dans un seul fichier.
4. Il vous signale ce qui manque, sans l’inventer.

Donnez-lui les couleurs de votre marque, il les applique à toute la page.

Un premier script vérifie que la page ne dépend d’aucun autre fichier. Un second l’ouvre dans un navigateur et la photographie sur ordinateur, sur téléphone et à l’impression. Il faut Node.js 20, et [Playwright](https://playwright.dev) pour le second. Pour un site complet ou des diapositives, choisissez un autre outil.

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

## English

Give your notes to your agent. With this skill, it turns them into a web page held in a single file. You send it by email, and it opens on a computer or a phone, even offline.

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
