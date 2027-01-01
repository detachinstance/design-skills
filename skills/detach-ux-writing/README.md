<img src="../../assets/detach-ux-writing.svg" alt="" width="180">

# Detach-ux-writing

[Français](#français) · [English](#english)

## Français

Votre agent écrit et relit les textes de votre interface, en français et en anglais : boutons, champs, erreurs, confirmations, écrans vides, notifications. Il les corrige directement dans le code ou dans les fichiers de traduction.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux-writing.jpg"><img src="../../assets/exemples/detach-ux-writing.webp" alt="« Erreur 402 » devient un message qui explique le problème et propose une solution." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-ux-writing
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-ux-writing` dans Claude Code ou `$detach-ux-writing` dans Codex.

### Tout ce que vous pouvez demander

#### Écrire les textes d’un écran

<img src="../../assets/exemples/detach-ux-writing-1.webp" alt="« Êtes-vous sûr ? Oui, Non » devient « Supprimer 3 photos ? », avec les boutons « Supprimer » et « Garder »." width="480">

- Nommer les boutons et les liens d’après ce qu’ils font<br><em>« Que doit dire ce bouton ? »</em>
- Écrire les titres, les noms des champs et les aides à la saisie
- Expliquer une erreur et indiquer quoi faire ensuite<br><em>« Que doit dire ce message quand le paiement échoue ? »</em>
- Demander confirmation en précisant ce qui disparaît et si l’on peut le récupérer<br><em>« Écris la confirmation avant la suppression d’un projet. »</em>
- Annoncer une réussite ou faire patienter sans rien promettre de faux
- Remplir un écran vide avec une explication et une première action
- Écrire des notifications compréhensibles sans ouvrir l’application
- Accompagner la première utilisation et les demandes d’accès, comme la caméra

#### Parler d’argent et de données

<img src="../../assets/exemples/detach-ux-writing-2.webp" alt="Une demande de cookies claire : « Tout accepter » et « Tout refuser » ont la même taille, et « Choisir » est proposé." width="480">

- Présenter un prix complet : total, taxes, frais et durée
- Écrire le bouton qui engage un paiement
- Annoncer la fin d’un essai gratuit et le premier paiement<br><em>« Écris le texte de notre essai gratuit de 14 jours. »</em>
- Écrire une résiliation claire, sans culpabiliser la personne
- Écrire une demande de cookies où refuser est aussi simple qu’accepter<br><em>« Réécris notre bandeau de cookies. »</em>
- Expliquer pourquoi une donnée personnelle est demandée et qui la voit

#### Relire et harmoniser

<img src="../../assets/exemples/detach-ux-writing-3.webp" alt="Trois noms différents pour la même chose, « Résa », « Commande » et « Billet », sont remplacés par « Réservation »." width="480">

- Relire un écran et présenter chaque changement : avant, après, pourquoi<br><em>« Relis les textes de cet écran. »</em>
- Corriger les textes directement dans le code, sans toucher au fonctionnement
- Choisir un seul nom pour chaque chose et chaque action<br><em>« Nous disons “commande” et “réservation”. Il faut choisir. »</em>
- Garder « vous » ou « tu » dans tout le produit
- Reformuler les phrases qui supposent le genre de la personne
- Signaler les informations manquantes, comme un délai, sans les inventer

#### Traduire et rendre accessible

<img src="../../assets/exemples/detach-ux-writing-4.webp" alt="Deux colonnes de textes, français et anglais. La traduction de « Payer » manque et sa case est signalée." width="480">

- Écrire chaque langue à partir du sens, pas mot à mot<br><em>« Reprends fr.json, on dirait une traduction. »</em>
- Comparer deux langues et trouver les textes manquants<br><em>« Vérifie que fr.json et en.json disent la même chose. »</em>
- Accorder les phrases selon le nombre : « 0 place » en français, « 0 seats » en anglais
- Nommer les icônes et les boutons pour les lecteurs d’écran<br><em>« Donne un nom à ces icônes pour les lecteurs d’écran. »</em>
- Décrire les images utiles aux personnes qui ne les voient pas
- Rendre les erreurs et les messages compréhensibles à l’écoute

### Ce qu’il contrôle

- Boutons vagues ou trop longs, liens « cliquez ici »
- Erreurs sans solution, reproches, questions comme « Êtes-vous sûr ? »
- Refus culpabilisants et fausses urgences possibles
- Une même action sous deux noms, « tu » mélangé à « vous »
- Accords qui supposent un homme, pluriels et espaces insécables en français
- Boutons, liens et champs sans nom pour un lecteur d’écran
- Textes manquants, non traduits ou privés d’une variable entre deux langues

### Déroulement

Votre agent :

1. lit l’écran, ceux qui l’entourent et le code derrière chaque bouton ;
2. relève les mots déjà employés et propose un seul nom pour chaque chose ;
3. écrit ou corrige les textes, sans toucher au fonctionnement ;
4. présente les changements dans un tableau : avant, après, pourquoi ;
5. signale les informations qui manquent, comme un délai ou une adresse, sans les inventer.

Pour les cookies et la résiliation, le skill s’appuie sur des sources publiques, dont la CNIL, l’autorité française de protection des données. Les textes destinés aux lecteurs d’écran suivent les règles d’accessibilité internationales (WCAG 2.2) et françaises (RGAA).

### À savoir avant de commencer

Il vous faut [Node.js 20](https://nodejs.org) uniquement pour le contrôle automatique, qui est facultatif.

- Ce skill n’écrit pas les articles, les pages de présentation ni les e-mails. Pour cela, utilisez [Detach-tone](../detach-tone/README.md#français).
- Ce skill ne remplace pas un avis juridique. Les règles qu’il cite sur les prix, les cookies et la résiliation concernent la France et l’Union européenne.
- Le contrôle automatique lit les fichiers HTML, JSX, TSX, Vue, Svelte, JavaScript, TypeScript et les traductions en JSON, sans rien modifier. Il ne lit pas les fichiers de traduction PO.
- Le contrôle automatique ne sait pas si un texte est vrai : vérifiez les faits.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent writes and reviews the words in your interface, in English and French: buttons, fields, errors, confirmations, empty screens, notifications. It edits them right in your code or translation files.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-ux-writing-en.jpg"><img src="../../assets/exemples/detach-ux-writing-en.webp" alt="“Error 402” becomes a message that explains the problem and offers a way out." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-ux-writing
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-ux-writing` in Claude Code or `$detach-ux-writing` in Codex.

### Everything you can ask for

#### Write the words on a screen

<img src="../../assets/exemples/detach-ux-writing-1-en.webp" alt="“Are you sure? Yes, No” becomes “Delete 3 photos?”, with the buttons “Delete” and “Keep”." width="480">

- Name buttons and links after what they do<br><em>“What should this button say?”</em>
- Write titles, field labels and help text
- Explain an error and say what to do next<br><em>“What should we say when a payment fails?”</em>
- Ask for confirmation, saying what goes and whether it can come back<br><em>“Write the dialog people see before they delete a project.”</em>
- Announce a success or a wait without promising anything untrue
- Fill an empty screen with an explanation and a first action
- Write notifications people understand without opening the app
- Guide first use and permission requests, such as camera access

#### Talk about money and data

<img src="../../assets/exemples/detach-ux-writing-2-en.webp" alt="A clear cookie request: “Accept all” and “Reject all” are the same size, and “Choose” is also offered." width="480">

- Present a full price: total, tax, fees and duration
- Write the button that takes a payment
- Say when a free trial ends and the first payment is taken<br><em>“Write the text for our 14-day free trial.”</em>
- Write a clear cancellation that doesn’t make people feel guilty
- Write a cookie request where refusing is as easy as accepting<br><em>“Rewrite our cookie banner.”</em>
- Explain why personal data is requested and who sees it

#### Review and align

<img src="../../assets/exemples/detach-ux-writing-3-en.webp" alt="Three different names for the same thing, “Order”, “Ticket” and “Slot”, are replaced with “Booking”." width="480">

- Review a screen and show each change: before, after, why<br><em>“Review the wording on this screen.”</em>
- Fix the words right in the code and leave the behaviour alone
- Settle on one name for each thing and each action<br><em>“We say both ‘order’ and ‘booking’. Help us pick one.”</em>
- Keep one form of address throughout: “vous” or “tu” in French
- Reword sentences that assume the reader’s gender
- Point out missing facts, such as a deadline, instead of making them up

#### Translate and make accessible

<img src="../../assets/exemples/detach-ux-writing-4-en.webp" alt="Two columns of text, English and French. The translation of “Pay” is missing and its box is flagged." width="480">

- Write each language from the meaning, not word for word<br><em>“en.json reads like a translation. Rework it.”</em>
- Compare two languages and find missing text<br><em>“Check that en.json and fr.json say the same thing.”</em>
- Make sentences agree with the number: “0 seats” in English, “0 place” in French
- Name icons and buttons for screen readers<br><em>“Give these icons names for screen readers.”</em>
- Describe meaningful pictures for people who can’t see them
- Make errors and messages clear when read aloud

### What it checks

- Vague or overlong buttons, “click here” links
- Errors with no way out, blame, questions such as “Are you sure?”
- Guilt-tripping refusals and possible false urgency
- One action under two names, “tu” mixed with “vous”
- French wording that assumes a man, plurals and non-breaking spaces
- Buttons, links and fields with no name for a screen reader
- Text that is missing, untranslated or has lost a variable between languages

### How it works

Your agent:

1. reads the screen, the ones around it and the code behind each button;
2. lists the words you already use and suggests one name for each thing;
3. writes or fixes the text and leaves the behaviour alone;
4. shows the changes in a table: before, after, why;
5. points out missing facts, such as a deadline or a support address, instead of making them up.

For cookies and cancellation, the skill relies on public sources, including the CNIL, the French data protection authority. Text for screen readers follows the international accessibility rules (WCAG 2.2) and the French ones (RGAA).

### Before you start

You’ll need [Node.js 20](https://nodejs.org) only for the automatic check, which is optional.

- This skill doesn’t write articles, landing pages or emails. For those, use [Detach-tone](../detach-tone/README.md#english).
- This skill is not legal advice. The rules it cites on prices, cookies and cancellation cover France and the European Union.
- The automatic check reads HTML, JSX, TSX, Vue, Svelte, JavaScript, TypeScript and JSON translation files, and never edits them. It doesn’t read PO translation files.
- The automatic check can’t tell whether a text is true, so check the facts.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
