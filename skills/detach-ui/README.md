<img src="../../assets/detach-ui.svg" alt="" width="180">

# Detach-ui

[Français](#français) · [English](#english)

## Français

Dites à votre agent ce que vous voulez présenter. Avec ce skill, il cherche une idée visuelle liée à votre sujet. Il en tire les couleurs, les polices et la mise en page. Il regarde ensuite le résultat sur ordinateur et sur téléphone, et corrige ce qui gêne.

### Exemples de demandes

- « Dessine la page d’accueil de notre atelier. »
- « Cette page est fade. Donne-lui du caractère. »
- « Montre-moi trois directions côte à côte. »
- « Simplifie la page des réglages, garde tous les boutons. »
- « Sur téléphone, cette page est illisible. »
- « Que penses-tu de cet écran ? Ne change rien. »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-ui
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-ui` dans Claude Code ou `$detach-ui` dans Codex.

### Ce que fait votre agent

1. Il regarde votre marque et vos écrans actuels.
2. Il vous propose une idée en une phrase, avec les choix qui en découlent. Si vous voulez comparer, il réunit plusieurs directions sur une même page et vous choisissez.
3. Il construit la page avec vos vrais textes.
4. Il regarde des captures, corrige et enlève ce qui ne sert pas.
5. Pour une nouvelle page, il demande un avis à un autre agent, qui n’a pas suivi le travail.

S’il a besoin d’images payantes, il vous dit combien, et à quel prix quand il le connaît, puis attend votre accord.

### Ce qu’il faut sur votre ordinateur

Les captures et la préparation des images demandent Node 20, Playwright et un navigateur comme Chrome. Votre agent peut vous aider à les installer. Sans eux, il peut construire la page, mais il vous dira qu’il ne l’a pas vue.

Pour décider des étapes d’un parcours, commencez par [Detach-ux](../detach-ux/README.md#français).

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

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
