<img src="../../assets/detach-taste.svg" alt="" width="180">

# Detach-taste

[Français](#français) · [English](#english)

## Français

En fin de séance, votre agent reprend les corrections que vous lui avez faites et en tire des règles. Celles que vous acceptez sont inscrites dans votre projet : vous n’aurez plus à répéter les mêmes remarques à chaque fois.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-taste.jpg"><img src="../../assets/exemples/detach-taste.webp" alt="Vous corrigez un bouton. La correction devient une règle, et le bouton suivant la respecte." width="600"></picture>

### Exemples de demandes

- « Retiens mes corrections pour la prochaine fois. »
- « J’ai retouché tes textes à la main : regarde ce que j’ai changé et tires-en des règles. »
- « Je te l’ai déjà dit, note-le une bonne fois pour toutes. »
- « Fais le tri dans les règles du projet, certaines se contredisent. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-taste
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-taste` dans Claude Code ou `$detach-taste` dans Codex.

### Déroulement

Votre agent :

1. relève vos corrections dans la conversation et dans les fichiers que vous avez modifiés vous-même : design, textes, code ou façon de travailler ;
2. écarte celles qui ne valaient que pour cette fois ;
3. vous présente une courte liste numérotée, avec vos mots, la règle proposée et sa raison ;
4. inscrit les règles acceptées là où votre projet garde déjà les siennes.

Répondez par exemple « garde 1 et 3, change 2 ». Aucune règle n’est inscrite sans votre accord.

Si vous n’avez pas donné de raison, votre agent en suggère une et vous demande si c’est la bonne. Si une correction contredit une règle existante, c’est vous qui tranchez.

**Confidentialité.** Votre agent n’inscrit dans les règles ni nom, ni client, ni information privée. Il ne consulte vos anciennes conversations qu’à votre demande, et seulement celles que vous désignez.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

At the end of a session, your agent goes back over the corrections you made and turns them into rules. The ones you accept are saved in your project, so you don't have to repeat yourself next time.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-taste-en.jpg"><img src="../../assets/exemples/detach-taste-en.webp" alt="You correct one button. The correction becomes a rule, and the next button follows it." width="600"></picture>

### Things to ask

- "Remember my corrections for next time."
- "I edited your CSS by hand. Look at what I changed and learn from it."
- "I've told you this before. Write it down."
- "Clean up our project rules, some of them contradict each other."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-taste
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-taste` in Claude Code or `$detach-taste` in Codex.

### How it works

Your agent:

1. finds your corrections in the conversation and in the files you edited yourself, whether they're about design, copy, code or the way it works;
2. drops the ones that only mattered this time;
3. shows you a short numbered list with your words, the suggested rule and the reason for it;
4. saves the rules you accept where your project already keeps its own.

You can answer "keep 1 and 3, change 2". No rule is saved without your go-ahead.

If you didn't give a reason, your agent suggests one and asks if it's right. If a correction goes against an existing rule, you decide which one wins.

**Privacy.** Your agent keeps names, clients and private details out of the rules. It only opens past conversations if you ask, and only the ones you pick.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
