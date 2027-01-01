<img src="../../assets/detach-design-system.svg" alt="" width="180">

# Detach-design-system

[Français](#français) · [English](#english)

## Français

Votre agent évalue le design system de votre projet et lui donne une note sur 100, expliquée ligne par ligne. Il classe ensuite les réparations, en commençant par les plus utiles, et réalise celles que vous choisissez.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-design-system.jpg"><img src="../../assets/exemples/detach-design-system.webp" alt="On change la couleur une fois, puis l’arrondi. Tous les composants suivent." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-design-system
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-design-system` dans Claude Code ou `$detach-design-system` dans Codex.

### Tout ce que vous pouvez demander

#### Évaluer et réparer

<img src="../../assets/exemples/detach-design-system-1.webp" alt="Une page affiche la note de 72 sur 100, puis trois réparations à cocher, avec les points que chacune rapporte." width="480">

- Noter le design system sur 100 et expliquer chaque point perdu<br><em>« Note notre design system et dis-moi quoi réparer en premier. »</em>
- Classer les réparations, avec le travail estimé et les points à regagner
- Créer une page où cocher les réparations à envoyer à votre agent
- Repérer les couleurs, tailles, espaces et ombres recopiés à la main
- Trouver les couleurs oubliées en mode sombre ou pour une autre marque<br><em>« Quelles couleurs n’ont pas de version sombre ? »</em>
- Repérer les composants qui font double emploi ou se contredisent<br><em>« Avons-nous des composants en double ? »</em>
- Réaliser les réparations choisies, puis mesurer de nouveau la note
- Fusionner deux couleurs proches, après avoir comparé tous leurs usages<br><em>« Ces deux blancs sont presque identiques. Peut-on les fusionner ? »</em>

#### Créer et documenter

<img src="../../assets/exemples/detach-design-system-2.webp" alt="Neuf couleurs presque identiques deviennent trois couleurs nommées : texte, action et bordure." width="480">

- Inventorier les couleurs, tailles et espaces déjà utilisés, même sans design system<br><em>« Quelles couleurs utilise-t-on vraiment sur ce site ? »</em>
- Tirer un premier petit design system d’un site existant<br><em>« Je n’ai qu’un fichier CSS : tires-en un petit design system. »</em>
- Rédiger la page d’un composant : quand l’utiliser, règles, clavier, exemples<br><em>« Les agents se trompent de composant : rédige la documentation qui leur manque. »</em>
- Comparer la documentation existante avec ce que fait vraiment le code
- Tester, avec huit questions, si un agent s’y retrouve dans le système
- Repérer les besoins sans réponse : couleurs de graphique, messages, écrans vides
- Rédiger les consignes que les agents liront avant de coder
- Améliorer les noms et l’ordre des exemples dans Storybook

#### Contrôler l’accessibilité

<img src="../../assets/exemples/detach-design-system-3.webp" alt="Trois défauts sont signalés sur une carte : une image non décrite, un texte trop pâle et un bouton trop petit." width="480">

- Contrôler le code selon les WCAG 2.2<br><em>« Nos composants respectent-ils les WCAG 2.2 ? »</em>
- Appliquer les règles de votre pays ou la norme européenne EN 301 549<br><em>« Contrôle l’accessibilité de nos composants selon le RGAA. »</em>
- Se préparer au RGAA 5, encore en version bêta
- Mesurer le contraste des couleurs nommées dans chaque mode
- Simuler trois formes de daltonisme pour repérer les couleurs confondues<br><em>« Un daltonien distingue-t-il nos couleurs de succès et d’erreur ? »</em>
- Examiner chaque composant au clavier et pour les lecteurs d’écran
- Donner, pour 30 pays, la loi, son autorité et l’amende maximale<br><em>« Que risque-t-on en Allemagne et en Espagne ? »</em>
- Calculer le meilleur taux de conformité encore possible dans chaque pays

#### Comparer avec Figma et surveiller les écarts

<img src="../../assets/exemples/detach-design-system-4.webp" alt="Le même bouton dans la maquette et dans le code : la couleur est identique, l’arrondi diffère." width="480">

- Étudier un fichier Figma seul : contrastes par mode ou marque, valeurs manuelles, focus oubliés<br><em>« Analyse les variables et les composants de ce fichier Figma. »</em>
- Comparer les couleurs, tailles et composants de Figma avec ceux du code<br><em>« Compare notre fichier Figma avec le code. »</em>
- Repérer les composants Figma sans description
- Proposer, pour chaque écart, le côté à corriger
- Signaler dans chaque pull request les seuls défauts ajoutés<br><em>« Signale les couleurs recopiées à la main dans chaque pull request. »</em>
- Prévenir votre agent dès qu’il recopie une couleur ou invente une option
- Accepter une exception, avec sa raison écrite dans le code

### Ce qu’il contrôle

- Valeurs : couleurs, textes, espaces, arrondis et ombres recopiés ou presque identiques à une valeur nommée
- Noms : ceux qui sont utilisés sans exister, ou déclarés sans servir
- Lisibilité : contraste des textes sur leur fond et contour de focus supprimé
- Modes : couleurs sans valeur dans une autre apparence
- Documentation : composants sans description, options inexpliquées ou inexistantes dans les exemples
- Accessibilité : images sans texte alternatif, boutons et champs sans nom, actions réservées à la souris, zones cliquables trop petites, zoom bloqué
- Daltonisme : paires de couleurs difficiles à distinguer
- Figma : valeurs, modes, options et composants qui diffèrent du code
- Pull requests : présence d’un contrôle automatique

### Déroulement

Votre agent :

1. lit les fichiers du projet sans les modifier ;
2. relève les valeurs écrites en dur, les textes trop pâles et les couleurs sans version sombre ;
3. examine la cohérence des composants, leur usage au clavier et la documentation ;
4. repère les besoins auxquels le système ne répond pas encore, comme les couleurs d’un graphique ;
5. crée une page avec la note, l’essentiel à retenir et les réparations proposées, dans l’ordre ;
6. corrige ce que vous avez choisi, et mesure de nouveau.

Vous obtenez la même page, sans note, après un contrôle d’accessibilité ou l’analyse d’un fichier Figma.

Chaque point perdu renvoie à un fichier, avec le numéro de ligne quand c’est possible. Le script mesure au plus 63 points sur 100. Votre agent évalue les 37 autres : cohérence des composants, usage au clavier, documentation, choix des noms et réponses aux huit questions. Ce qui n’a pas pu être examiné est signalé et ne compte pas dans la note.

Une valeur écrite à la main compte comme un défaut si elle a déjà un nom, si elle en est très proche ou si elle revient au moins trois fois. Une nouvelle couleur utilisée une seule fois n’est donc pas signalée à ce titre. Cette règle vaut aussi pour les pull requests et pour le contrôle après chaque modification, que vous pouvez activer dans Claude Code.

Pour l’accessibilité, les règles dépendent du pays : RGAA 4.1.2 en France, BITV 2.0 en Allemagne, RAWeb 1.1 au Luxembourg. Chaque défaut est accompagné du numéro des critères concernés. Les lois présentées couvrent l’Union européenne, la Norvège, la Suisse et le Royaume-Uni.

Pour Figma, donnez le lien du fichier à votre agent. Il ne modifie rien dans Figma.

Dans la documentation des composants, il n’invente pas vos règles : si seule votre équipe connaît la réponse, il vous pose la question.

#### Langages pris en charge

| | Couleurs, tailles et noms | Options des composants |
| --- | --- | --- |
| CSS, Sass, Less, Tailwind, tokens en JSON | oui | |
| HTML et modèles PHP, Blade, ERB, Twig, Liquid… | oui | |
| React et React Native en TypeScript, Vue, Svelte, Astro | oui | oui, et chaque utilisation est vérifiée |
| Angular, Lit | oui | oui |
| Swift, Kotlin, Flutter | oui | oui |

### À savoir avant de commencer

Il vous faut [Node.js 20](https://nodejs.org), ainsi que Git pour contrôler les pull requests ou chaque modification. Pour travailler avec Figma, reliez votre agent à un serveur MCP Figma ou exportez vos variables en JSON.

- Le script d’analyse fonctionne sur votre ordinateur, sans rien envoyer. La lecture de Figma passe par le serveur MCP que vous avez choisi.
- La note porte sur les fichiers lus. Elle ne dit ni si le design est réussi, ni si le produit est entièrement accessible.
- Le calcul a changé avec la version 0.4 : une note plus ancienne n’est pas comparable.
- Le contrôle d’accessibilité n’est pas un audit : certains critères se vérifient seulement sur de vraies pages, avec un clavier et un lecteur d’écran. Il ne donne pas votre taux réel et ne remplace pas un avis juridique.
- Le script ne lit ni Stylus, ni XAML, ni les valeurs calculées par un programme. Les options d’un composant échappent à la vérification si leur type est défini dans un autre fichier.
- Pour une application mobile, le contraste est mesuré entre les couleurs de la palette, pas sur les écrans.
- La comparaison avec Figma ignore les ombres, les dégradés, les images et les styles de texte.
- Ce skill ne crée pas de nouvelle identité visuelle : pour cela, tournez-vous vers [Detach-ui](../detach-ui/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent scores your design system out of 100 and shows where every point went. It ranks the repairs by how much they help, then makes the ones you pick.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-design-system-en.jpg"><img src="../../assets/exemples/detach-design-system-en.webp" alt="Change the colour once, then the corners. Every component follows." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-design-system
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-design-system` in Claude Code or `$detach-design-system` in Codex.

### Everything you can ask for

#### Score and repair

<img src="../../assets/exemples/detach-design-system-1-en.webp" alt="A page shows a score of 72 out of 100, then three repairs to tick, with the points each one gives back." width="480">

- Score the design system out of 100 and explain every lost point<br><em>“Score our design system and tell me what to fix first.”</em>
- Rank the repairs, with the estimated work and the points to win back
- Make a page where you tick the repairs to send to your agent
- Find colours, sizes, spacing and shadows copied by hand
- Find colours with no value in dark mode or for another brand<br><em>“Which colours have no dark mode value?”</em>
- Spot components that duplicate or contradict each other<br><em>“Do we have duplicate components?”</em>
- Make the repairs you choose, then measure the score again
- Merge two similar colours after comparing everywhere they are used<br><em>“These two whites are almost the same. Can we merge them?”</em>

#### Create and document

<img src="../../assets/exemples/detach-design-system-2-en.webp" alt="Nine nearly identical colours become three named ones: text, action and border." width="480">

- List the colours, sizes and spacing already in use, even without a design system<br><em>“Which colours do we actually use on this site?”</em>
- Build a first small design system from an existing site<br><em>“I only have one CSS file. Make a small design system out of it.”</em>
- Write a component page: when to use it, rules, keyboard, examples<br><em>“Agents keep picking the wrong component. Write the docs they need.”</em>
- Compare existing documentation with what the code really does
- Ask an agent eight questions to see if it can find its way around
- Spot needs with no answer yet: chart colours, messages, empty screens
- Write the instructions coding agents read before they start
- Improve the names and order of examples in Storybook

#### Check accessibility

<img src="../../assets/exemples/detach-design-system-3-en.webp" alt="Three faults are marked on a card: an image with no description, text that is too pale and a button that is too small." width="480">

- Check the code against WCAG 2.2<br><em>“Check our components against WCAG 2.2.”</em>
- Apply the rules of your country or the European standard EN 301 549<br><em>“How do we stand against the German BITV rules?”</em>
- Get ready for RGAA 5, which is still in beta
- Measure the contrast of named colours in every mode
- Simulate three types of colour blindness to find colours that look alike<br><em>“Can colour-blind users tell our success and error colours apart?”</em>
- Examine each component for keyboard and screen reader use
- Give the law, who enforces it and the highest fine in 30 countries<br><em>“What are the penalties in Germany and Spain?”</em>
- Work out the best compliance rate still possible in each country

#### Compare with Figma and watch for drift

<img src="../../assets/exemples/detach-design-system-4-en.webp" alt="The same button in the design and in the code: the colour matches, the corners do not." width="480">

- Review a Figma file on its own: contrast by mode or brand, hand-set values, missing focus<br><em>“Review the variables and components in this Figma file.”</em>
- Compare colours, sizes and components in Figma with the code<br><em>“Compare our Figma file with the code.”</em>
- Find Figma components with no description
- Suggest which side to fix for each difference
- Flag only the newly added faults in each pull request<br><em>“Flag colours copied by hand on every pull request.”</em>
- Warn your agent as soon as it copies a colour or invents an option
- Accept an exception, with its reason written in the code

### What it checks

- Values: colours, text, spacing, corners and shadows copied from a named value, or almost the same
- Names: used but never declared, or declared but never used
- Readability: contrast between text and background, and removed focus outlines
- Modes: colours with no value in another appearance
- Documentation: components with no description, options that are unexplained or used in examples but do not exist
- Accessibility: images without alt text, unnamed buttons and fields, mouse-only actions, click areas that are too small, blocked zoom
- Colour blindness: pairs of colours that are hard to tell apart
- Figma: values, modes, options and components that differ from the code
- Pull requests: whether an automatic check exists

### How it works

Your agent:

1. reads the project files without changing them;
2. finds hard-coded values, hard-to-read text and colours missing from dark mode;
3. checks that components are consistent, work with a keyboard and match their documentation;
4. spots what the system doesn’t cover yet, such as chart colours;
5. makes a page with the score, the main findings and the proposed repairs, in order;
6. fixes what you choose, then measures again.

You get the same page, without a score, after an accessibility check or the review of a Figma file.

Every lost point names a file, with the line number where possible. The script measures 63 of the 100 points at most. Your agent judges the other 37: consistent components, keyboard use, documentation, choice of names and answers to the eight questions. Anything it couldn’t examine is listed and left out of the score.

A value written by hand counts as a fault if it already has a name, if it is very close to one that does, or if it appears at least three times. So a new colour used only once isn’t flagged for that. The same rule applies to pull requests and to the check after every edit, which you can turn on in Claude Code.

For accessibility, the rules depend on the country: RGAA 4.1.2 in France, BITV 2.0 in Germany, RAWeb 1.1 in Luxembourg. Each fault comes with the numbers of the criteria it breaks. The laws covered are those of the European Union, Norway, Switzerland and the United Kingdom.

For Figma, give your agent the link to the file. It doesn’t change anything in Figma.

In component docs, it doesn’t make up your rules: if only your team knows the answer, it asks you.

#### Supported languages

| | Colours, sizes and names | Component options |
| --- | --- | --- |
| CSS, Sass, Less, Tailwind, JSON tokens | yes | |
| HTML and PHP, Blade, ERB, Twig, Liquid… templates | yes | |
| React and React Native in TypeScript, Vue, Svelte, Astro | yes | yes, and every use is checked |
| Angular, Lit | yes | yes |
| Swift, Kotlin, Flutter | yes | yes |

### Before you start

You’ll need [Node.js 20](https://nodejs.org), plus Git to check pull requests or every edit. To work with Figma, connect your agent to a Figma MCP server or export your variables as JSON.

- The analysis script runs on your computer and sends nothing. Reading Figma goes through the MCP server you chose.
- The score covers the files it read. It won’t tell you whether the design is good, or whether the whole product is accessible.
- The calculation changed in version 0.4, so older scores aren’t comparable.
- The accessibility check isn’t an audit: some criteria can only be tested on real pages, with a keyboard and a screen reader. It doesn’t give your actual rate, and it isn’t legal advice.
- The script doesn’t read Stylus, XAML or values calculated by a program. Component options aren’t checked if their type is defined in another file.
- For a mobile app, contrast is measured between the colours of the palette, not on the screens.
- The Figma comparison ignores shadows, gradients, images and text styles.
- This skill doesn’t create a new visual identity. For that, use [Detach-ui](../detach-ui/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
