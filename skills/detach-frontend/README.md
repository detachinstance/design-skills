<img src="../../assets/detach-frontend.svg" alt="" width="180">

# Detach-frontend

[Français](#français) · [English](#english)

## Français

Page qui déborde, formulaire en panne, accueil trop lent : décrivez le problème à votre agent. Il en cherche la cause, la corrige, puis vérifie le résultat à l’écran.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-frontend.jpg"><img src="../../assets/exemples/detach-frontend.webp" alt="La même page passe du téléphone à l’ordinateur, et chaque bloc se range à sa place." width="600"></picture>

### Exemples de demandes

- « Ce formulaire nous fait perdre des inscriptions. Trouve pourquoi et corrige-le. »
- « La page déborde sur mon téléphone. »
- « Ajoute une confirmation avant la suppression. »
- « La page d’accueil met trop de temps à s’afficher. »
- « Le bouton se décale juste au moment où je clique. »
- « Essaie cet écran avec des noms très longs, des photos manquantes et une liste vide. »
- « Relis ce code et dis-moi ce qui risque de poser problème, sans rien modifier. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-frontend
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-frontend` dans Claude Code ou `$detach-frontend` dans Codex.

### Déroulement

Votre agent :

1. reproduit le problème avant de toucher au code ;
2. corrige la cause sans modifier le reste ;
3. contrôle la page sur plusieurs tailles d’écran ;
4. vous signale ce qu’il n’a pas pu vérifier.

Les règles d’écriture du français sont prises en compte : prix, dates, pluriels, accents et espaces.

Avant une mise en ligne, il peut aussi remplir un écran avec des données difficiles, mais réalistes : nom interminable, montant négatif, image absente, prénom arabe ou chinois. Vous passez des données normales aux données difficiles pendant le développement, jamais sur le site en ligne.

Pour créer une identité visuelle ou configurer un serveur, tournez-vous vers un autre outil.

### Contrôler une page vous-même

Le skill comprend un script qui repère les défauts visibles d’une page. Il nécessite Node.js 20 et [Playwright](https://playwright.dev), l’outil qui pilote le navigateur. Ses messages sont en anglais.

Avec Claude Code, lancez cette commande depuis votre projet :

```sh
node .claude/skills/detach-frontend/scripts/check.mjs https://exemple.fr
```

Avec un autre agent, remplacez le début du chemin par le dossier où le skill est installé.

Le script signale :

- les blocs et les textes qui débordent, sont coupés ou se chevauchent ;
- les boutons masqués, trop petits ou sans nom ;
- les images manquantes et les erreurs JavaScript ;
- les espaces insécables oubliées.

Il relève aussi les éléments presque alignés, les écarts irréguliers et les arrondis mal assortis. Ce sont des points à regarder, pas forcément des défauts.

Cinq options permettent d’aller plus loin :

| Option | Effet |
| --- | --- |
| `--long-text` | Teste la page avec des textes plus longs |
| `--large-text` | Teste la page avec des caractères deux fois plus grands |
| `--spacing` | Teste la page avec des lettres et des lignes plus espacées, un réglage prévu par les règles d’accessibilité |
| `--edges` | Teste la page aux largeurs où la mise en page change, sur un téléphone à l’horizontale et avec un zoom de 400 % |
| `--screenshots images` | Enregistre une capture de chaque écran dans le dossier `images` |

Un second script, `jumps.mjs`, mesure ce qui bouge tout seul sur une page. Il l’ouvre avec une connexion lente, sur téléphone et sur ordinateur, puis indique les éléments déplacés et de combien de pixels :

```sh
node .claude/skills/detach-frontend/scripts/jumps.mjs https://exemple.fr --images avant
```

Le dossier `avant` reçoit des images de la page avant et après chaque grand décalage. Pour tester aussi un clic, ajoutez par exemple `--do "click #menu"`. La mesure se fait dans Chrome : Safari et Firefox ne fournissent pas cette information.

Les scripts ne modifient aucun fichier et n’envoient aucun formulaire. Certains défauts peuvent leur échapper : jetez toujours un œil à la page.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Tell your agent what's wrong: a page that overflows, a broken form, a slow home page. It finds the cause, fixes it and checks the result on screen.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-frontend-en.jpg"><img src="../../assets/exemples/detach-frontend-en.webp" alt="The same page goes from phone to desktop, and every block finds its place." width="600"></picture>

### Things to ask

- "This form is losing us sign-ups. Find out why and fix it."
- "The page overflows on my phone."
- "Ask for confirmation before deleting."
- "The home page takes too long to load."
- "The button moves just as I'm about to press it."
- "Try this screen with very long names, missing photos and an empty list."
- "Review this code and tell me what could break. Don't change anything."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-frontend
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-frontend` in Claude Code or `$detach-frontend` in Codex.

### How it works

Your agent:

1. reproduces the problem before touching the code;
2. fixes the cause and leaves everything else alone;
3. checks the page at several screen sizes;
4. tells you what it couldn't check.

It also knows how French is written: prices, dates, plurals, accents and spacing.

Before a release, it can also fill a screen with awkward but realistic data: an endless name, a negative amount, a missing image, a name in Arabic or Chinese. You switch between normal and difficult data during development, never on the live site.

To create a visual identity or set up a server, use a different tool.

### Check a page yourself

The skill comes with a script that spots visible problems on a page. It needs Node.js 20 and [Playwright](https://playwright.dev), which controls the browser.

In Claude Code, run this from your project:

```sh
node .claude/skills/detach-frontend/scripts/check.mjs https://example.com
```

With another agent, replace the start of the path with the folder where the skill is installed.

The script reports:

- blocks and text that overflow, get cut off or overlap;
- buttons that are covered, too small or unnamed;
- missing images and JavaScript errors;
- missing non-breaking spaces in French text.

It also lists items that are almost aligned, uneven gaps and rounded corners that don't match. These are things to look at, not necessarily faults.

Five options go further:

| Option | Effect |
| --- | --- |
| `--long-text` | Tests the page with longer text |
| `--large-text` | Tests the page with text twice the size |
| `--spacing` | Tests the page with wider letter and line spacing, which accessibility rules expect pages to handle |
| `--edges` | Tests the page at the widths where its layout changes, on a phone held sideways and at 400% zoom |
| `--screenshots images` | Saves a screenshot of each screen in the `images` folder |

A second script, `jumps.mjs`, measures what moves by itself on a page. It opens the page on a slow connection, on mobile and desktop, then tells you which elements moved and by how many pixels:

```sh
node .claude/skills/detach-frontend/scripts/jumps.mjs https://example.com --images before
```

The `before` folder gets pictures of the page before and after each of the biggest jumps. To test a click as well, add something like `--do "click #menu"`. It measures in Chrome, because Safari and Firefox don't report this information.

The scripts never change your files or submit a form. They can miss things, so always look at the page too.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
