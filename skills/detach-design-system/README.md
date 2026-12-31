<img src="../../assets/detach-design-system.svg" alt="" width="180">

# Detach-design-system

[Français](#français) · [English](#english)

## Français

Votre agent évalue le design system de votre projet et lui donne une note sur 100, expliquée ligne par ligne. Il classe ensuite les réparations, en commençant par les plus utiles, et réalise celles que vous choisissez.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-design-system.jpg"><img src="../../assets/exemples/detach-design-system.webp" alt="On change la couleur une fois, puis l’arrondi. Tous les composants suivent." width="600"></picture>

### Exemples de demandes

- « Note notre design system et dis-moi quoi réparer en premier. »
- « Quelles couleurs n’ont pas de version sombre ? »
- « Je n’ai qu’un fichier CSS : tires-en un petit design system. »
- « Signale les couleurs écrites en dur dans chaque pull request. »
- « Les agents se trompent de composant : rédige la documentation qui leur manque. »
- « Contrôle l’accessibilité de nos composants selon le RGAA. »
- « Analyse les variables et les composants de ce fichier Figma. »
- « Compare notre fichier Figma avec le code. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-design-system
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-design-system` dans Claude Code ou `$detach-design-system` dans Codex.

### Déroulement

Votre agent :

1. lit les fichiers du projet sans les modifier ;
2. relève les valeurs écrites en dur, les textes trop pâles et les couleurs sans version sombre ;
3. examine la cohérence des composants, leur usage au clavier et la documentation ;
4. repère les besoins auxquels le système ne répond pas encore, comme les couleurs d’un graphique ;
5. crée une page avec la note, l’essentiel à retenir et les réparations proposées, dans l’ordre ;
6. corrige ce que vous avez choisi, et mesure de nouveau.

Sur cette page, vous cochez les réparations qui vous intéressent, puis vous copiez la liste pour l’envoyer à votre agent. Il crée la même page après un contrôle d’accessibilité ou l’analyse d’un fichier Figma, sans note dans ce cas.

Pour chaque point perdu, vous savez quel fichier est en cause, avec le numéro de ligne quand c’est possible. Ce qui n’a pas pu être examiné est signalé et ne compte pas dans la note.

Votre agent peut aussi rédiger la documentation de vos composants : quand utiliser chacun, quand en choisir un autre, et quelles règles respecter. Si seule votre équipe connaît la réponse, il vous pose la question.

Avec Claude Code, vous pouvez activer un contrôle après chaque modification : l’agent est prévenu dès qu’il écrit une couleur en dur ou une option qui n’existe pas.

### Accessibilité

Votre agent contrôle le design system, puis le reste du code. Il applique les règles de votre pays : WCAG 2.2, norme européenne EN 301 549, RGAA 4.1.2 en France, BITV 2.0 en Allemagne ou RAWeb 1.1 au Luxembourg. Vous pouvez aussi vous préparer au RGAA 5, encore en version bêta.

Pour chaque pays de l’Union européenne, mais aussi pour la Norvège, la Suisse et le Royaume-Uni, il indique le meilleur taux de conformité encore possible. Si des défauts empêchent d’être totalement conforme, il rappelle la loi, l’autorité qui la fait respecter et l’amende maximale.

Il mesure d’abord le contraste entre vos couleurs, dans chaque mode. Il peut aussi simuler le daltonisme, pour repérer les couleurs que certains utilisateurs ne distinguent pas. Il examine ensuite les composants un par un : images sans texte alternatif, boutons sans nom, actions impossibles au clavier, zones cliquables trop petites. Chaque défaut est accompagné du numéro des critères concernés.

Ce contrôle n’est pas un audit : une partie des critères se vérifie seulement sur de vraies pages, avec un clavier et un lecteur d’écran. Il ne donne donc pas votre taux réel, et ne remplace pas un avis juridique.

### Figma

Si votre agent est relié à Figma par un serveur MCP, donnez-lui le lien du fichier. Il mesure le contraste des variables dans chaque mode ou chaque marque, puis relève les valeurs saisies à la main et les composants sans état de focus.

Si vous avez aussi le code, il compare les couleurs, les tailles et les composants avec ceux du code, puis signale les écarts, sans rien modifier dans Figma. À vous de décider quel côté corriger.

### Langages pris en charge

| | Couleurs, tailles et noms | Options des composants |
| --- | --- | --- |
| CSS, Sass, Less, Tailwind, tokens en JSON | oui | |
| HTML et modèles PHP, Blade, ERB, Twig, Liquid… | oui | |
| React et React Native en TypeScript, Vue, Svelte, Astro | oui | oui, et chaque utilisation est vérifiée |
| Angular, Lit | oui | oui |
| Swift, Kotlin, Flutter | oui | oui |

### Limites

La note porte sur les fichiers lus. Elle ne dit ni si le design est réussi, ni si le produit est entièrement accessible. Le calcul a changé avec la version 0.4 : une note plus ancienne n’est pas comparable.

Le script d’analyse fonctionne sur votre ordinateur, sans rien envoyer. Il nécessite Node.js 20. Il ne lit ni Stylus, ni XAML, ni les valeurs calculées par un programme. Les options d’un composant échappent à la vérification si leur type est défini dans un autre fichier. La comparaison avec Figma passe par le serveur MCP que vous avez choisi.

Pour créer une nouvelle identité visuelle, tournez-vous vers [Detach-ui](../detach-ui/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent scores your design system out of 100 and shows where every point went. It ranks the repairs by how much they help, then makes the ones you pick.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-design-system-en.jpg"><img src="../../assets/exemples/detach-design-system-en.webp" alt="Change the colour once, then the corners. Every component follows." width="600"></picture>

### Things to ask

- "Score our design system and tell me what to fix first."
- "Which colours have no dark mode value?"
- "I only have one CSS file. Make a small design system out of it."
- "Flag hard-coded colours on every pull request."
- "Agents keep picking the wrong component. Write the docs they need."
- "Check our components against WCAG 2.2."
- "Review the variables and components in this Figma file."
- "Compare our Figma file with the code."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-design-system
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-design-system` in Claude Code or `$detach-design-system` in Codex.

### How it works

Your agent:

1. reads the project files without changing them;
2. finds hard-coded values, hard-to-read text and colours missing from dark mode;
3. checks that components are consistent, work with a keyboard and match their documentation;
4. spots what the system doesn't cover yet, such as chart colours;
5. makes a page with the score, the main findings and the proposed repairs, in order;
6. fixes what you choose, then measures again.

On that page, tick the repairs you want, then copy the list and send it to your agent. You get the same page, without a score, after an accessibility check or the review of a Figma file.

Every lost point names a file, with the line number where possible. Anything it couldn't examine is listed and left out of the score.

Your agent can also write your component docs: when to use each one, when to pick another, and which rules to follow. If only your team knows the answer, it asks you.

In Claude Code, you can turn on a check after every edit. The agent gets a warning as soon as it hard-codes a colour or uses an option that doesn't exist.

### Accessibility

Your agent checks the design system, then the rest of the code. It follows the rules that apply to you: WCAG 2.2, the European standard EN 301 549, RGAA 4.1.2 in France, BITV 2.0 in Germany or RAWeb 1.1 in Luxembourg. You can also get ready for RGAA 5, which is still in beta.

For every country in the European Union, plus Norway, Switzerland and the United Kingdom, it gives the best compliance rate still possible. If faults rule out full compliance, it reminds you of the law, who enforces it and the highest fine.

It starts by measuring the contrast between your colours in every mode. It can also simulate colour blindness, to find colours some users can't tell apart. Then it goes through your components one by one: images without alt text, buttons without a name, actions a keyboard can't reach, click areas that are too small. Each problem comes with the numbers of the criteria it breaks.

This isn't an audit. Some criteria can only be tested on real pages, with a keyboard and a screen reader, so you won't get your actual rate, and none of this is legal advice.

### Figma

If your agent is connected to Figma through an MCP server, give it the link to your file. It measures the contrast of your variables in every mode or brand, then lists values set by hand and components with no focus state.

If you have the code too, it compares colours, sizes and components with the ones in your code and lists the differences, without changing anything in Figma. You decide which side to fix.

### Supported languages

| | Colours, sizes and names | Component options |
| --- | --- | --- |
| CSS, Sass, Less, Tailwind, JSON tokens | yes | |
| HTML and PHP, Blade, ERB, Twig, Liquid… templates | yes | |
| React and React Native in TypeScript, Vue, Svelte, Astro | yes | yes, and every use is checked |
| Angular, Lit | yes | yes |
| Swift, Kotlin, Flutter | yes | yes |

### Limits

The score covers the files it read. It won't tell you whether the design is good, or whether the whole product is accessible. The calculation changed in version 0.4, so older scores aren't comparable.

The analysis script runs on your computer and sends nothing. It needs Node.js 20. It doesn't read Stylus, XAML or values calculated by a program. Component options aren't checked if their type is defined in another file. The Figma comparison goes through the MCP server you chose.

To create a new visual identity, use [Detach-ui](../detach-ui/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
