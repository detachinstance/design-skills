<img src="../../assets/detach-frontend.svg" alt="" width="180">

# Detach-frontend

[Français](#français) · [English](#english)

## Français

Page qui déborde, formulaire en panne, accueil trop lent : décrivez le problème à votre agent. Il en cherche la cause, la corrige, puis vérifie le résultat à l’écran.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-frontend.jpg"><img src="../../assets/exemples/detach-frontend.webp" alt="La même page passe du téléphone à l’ordinateur, et chaque bloc se range à sa place." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-frontend
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-frontend` dans Claude Code ou `$detach-frontend` dans Codex.

### Tout ce que vous pouvez demander

#### Réparer ce qui ne marche pas

<img src="../../assets/exemples/detach-frontend-1.webp" alt="À gauche, une adresse e-mail et un bouton dépassent du téléphone. À droite, tout tient dans l’écran." width="480">

- Trouver la cause d’un défaut et chercher les autres pages touchées
- Réparer un formulaire qui perd des envois, les double ou ne répond pas<br><em>« Ce formulaire nous fait perdre des inscriptions. Trouve pourquoi et corrige-le. »</em>
- Corriger une page qui déborde ou se dérègle sur téléphone<br><em>« La page déborde sur mon téléphone. »</em>
- Réparer un menu, une fenêtre ou un bouton, sur ordinateur, téléphone ou au clavier
- Corriger des données affichées trop tôt, en retard ou dépassées
- Empêcher deux personnes d’écraser leurs modifications, avec l’aide du serveur
- Accélérer une page lente à s’afficher<br><em>« La page d’accueil met trop de temps à s’afficher. »</em>
- Stabiliser une page dont les éléments se décalent tout seuls<br><em>« Le bouton se décale juste au moment où je clique. »</em>

#### Construire ou modifier une interface

<img src="../../assets/exemples/detach-frontend-2.webp" alt="Le même bouton « Envoyer » dans six états : repos, survol, clavier, attente, réussite, erreur." width="480">

- Créer un élément d’interface ou en modifier un, avec le style du projet<br><em>« Ajoute une confirmation avant la suppression. »</em>
- Transformer une maquette en page, avec les cas qu’elle ne montre pas<br><em>« Code cette maquette avec nos composants. »</em>
- Prévoir chaque état d’un bouton : survol, clavier, attente, indisponible
- Afficher l’attente, l’absence de résultat et les erreurs, avec une solution
- Conserver filtres, recherche et onglet dans l’adresse de la page<br><em>« Je veux pouvoir envoyer le lien d’une liste déjà filtrée. »</em>
- Enregistrer un brouillon et prévenir avant de quitter un formulaire
- Ajouter, régler ou retirer une animation
- Remplacer une ancienne version sans rien en laisser dans le projet
- Écrire ou réparer les tests des actions importantes

#### Contrôler avant la mise en ligne

<img src="../../assets/exemples/detach-frontend-3.webp" alt="Une liste de membres remplie de données difficiles : nom arabe, photo absente, montant négatif. Un nom trop long est signalé." width="480">

- Remplir un écran de données difficiles : noms longs, liste vide, photos manquantes<br><em>« Essaie cet écran avec des noms très longs, des photos manquantes et une liste vide. »</em>
- Vérifier qu’ouvrir puis enregistrer une fiche ne modifie pas son contenu
- Contrôler une page sur téléphone, tablette et ordinateur, captures à l’appui
- Contrôler la page après chaque modification et signaler seulement les nouveaux défauts<br><em>« Contrôle la page après chaque modification. »</em>
- Tester une page avec des textes plus longs, plus grands ou plus espacés
- Tester les largeurs où la mise en page change et un zoom de 400 %
- Mesurer ce qui se décale avec une connexion lente, images à l’appui
- Relire du code et classer les problèmes par gravité, sans rien modifier<br><em>« Relis ce code et dis-moi ce qui risque de poser problème, sans rien modifier. »</em>

#### Ne rien perdre dans une refonte

<img src="../../assets/exemples/detach-frontend-5.webp" alt="La page avant et après sa refonte. Le lien « Accès » et le champ « Téléphone » ont disparu." width="480">

- Relever les liens, les boutons et les champs avant la refonte, puis signaler ceux qui ont disparu<br><em>« Refais cette page sans perdre un lien ni un champ. »</em>
- Comparer l’ancienne et la nouvelle version quand la refonte est déjà faite<br><em>« Qu’est-ce qui a disparu dans la nouvelle version ? »</em>

#### Faire le bilan avant de publier

<img src="../../assets/exemples/detach-frontend-6.webp" alt="Cinq notes sur 4 : accessibilité 1, vitesse 3, mode sombre 2, téléphone 2, mise en ligne 1. Trois corrections suivent, dans l’ordre." width="480">

- Noter une page sur cinq points : accessibilité, vitesse, mode sombre, écrans, mise en ligne<br><em>« Fais-moi un bilan de cette page avant de la publier. »</em>
- Repérer les liens morts, les adresses d’essai et les textes provisoires oubliés
- Classer les corrections, de la plus urgente à la moins gênante

#### Adapter une interface au français

<img src="../../assets/exemples/detach-frontend-4.webp" alt="Trois corrections : « 1234.5€ » devient « 1 234,50 € », « 1 mars » devient « 1er mars », « 0 places » devient « 0 place »." width="480">

- Afficher les prix, les dates et les nombres au format français<br><em>« Affiche les prix et les dates au format français. »</em>
- Accorder les pluriels, y compris après zéro
- Trier et rechercher des noms accentués : « elodie » trouve « Élodie »
- Accepter une virgule décimale ou un téléphone écrit de plusieurs façons
- Retrouver les textes oubliés par la traduction, même ceux lus à voix haute

### Ce qu’il contrôle

- Blocs et textes qui débordent, sont coupés ou se chevauchent
- Boutons, liens et champs recouverts, trop petits ou sans nom
- Images manquantes et erreurs JavaScript
- Boutons et liens qui déplacent leurs voisins au passage de la souris
- Lignes trop longues (plus de 90 caractères), titres plus proches du texte précédent que du leur
- Espaces insécables oubliées dans les textes en français
- Éléments presque alignés, écarts irréguliers, groupes trop proches, arrondis mal assortis
- Graisses absentes de la police, textes qui ignorent la taille choisie par l’utilisateur
- Éléments qui se décalent, de combien de pixels et à quel moment

### Déroulement

Votre agent :

1. reproduit le problème avant de toucher au code ;
2. corrige la cause sans modifier le reste ;
3. contrôle la page sur plusieurs tailles d’écran ;
4. vous signale ce qu’il n’a pas pu vérifier.

Les données difficiles restent réalistes : un montant négatif, ou un prénom arabe ou chinois, par exemple. Vous passez des données normales aux données difficiles pendant le développement, jamais sur le site en ligne.

#### Contrôler une page vous-même

Vous pouvez aussi lancer deux des scripts vous-même. Leurs messages sont en anglais. Avec Claude Code, lancez cette commande depuis votre projet :

```sh
node .claude/skills/detach-frontend/scripts/check.mjs https://exemple.fr
```

Avec un autre agent, remplacez le début du chemin par le dossier où le skill est installé.

Les petits boutons, les espaces insécables oubliées, les alignements, les écarts et les arrondis apparaissent comme des remarques : ce sont des points à regarder, pas forcément des défauts.

Cinq options permettent d’aller plus loin :

| Option | Effet |
| --- | --- |
| `--long-text` | Allonge les textes |
| `--large-text` | Double la taille des caractères |
| `--spacing` | Espace davantage les lettres et les lignes, un réglage prévu par les règles d’accessibilité |
| `--edges` | Ajoute les largeurs où la mise en page change, un téléphone à l’horizontale et un zoom de 400 % |
| `--screenshots images` | Enregistre une capture de chaque écran dans le dossier `images` |

Le second script, `jumps.mjs`, ouvre la page sur téléphone et sur ordinateur pour mesurer les décalages :

```sh
node .claude/skills/detach-frontend/scripts/jumps.mjs https://exemple.fr --images avant
```

Le dossier `avant` reçoit des images de la page avant et après les plus grands décalages. Pour tester aussi un clic, ajoutez par exemple `--do "click #menu"`.

### À savoir avant de commencer

Il vous faut [Node.js 20](https://nodejs.org) et [Playwright](https://playwright.dev), l’outil qui pilote le navigateur, pour les contrôles automatiques.

- Ce skill ne crée pas d’identité visuelle et ne configure pas de serveur. Pour définir un style, utilisez [Detach-ui](../detach-ui/README.md#français).
- Le contrôle après chaque modification est facultatif. Il ajoute quelques lignes aux réglages du projet, avec votre accord, et prend quelques secondes à chaque fois. Il surveille une page à la fois.
- Les scripts ne modifient pas vos fichiers, ne se connectent à aucun compte et n’envoient aucun formulaire.
- Le bilan porte sur une page à la fois. La note 4 en accessibilité ne garantit pas que la page est accessible : essayez-la aussi au clavier et avec un lecteur d’écran.
- Les contrôles s’exécutent dans Chrome ou Chromium : un défaut propre à Safari ou à Firefox peut leur échapper. Ces deux navigateurs ne signalent d’ailleurs pas les décalages.
- Les scripts ne jugent pas l’esthétique et peuvent manquer un défaut : regardez toujours la page.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Tell your agent what’s wrong: a page that overflows, a broken form, a slow home page. It finds the cause, fixes it and checks the result on screen.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-frontend-en.jpg"><img src="../../assets/exemples/detach-frontend-en.webp" alt="The same page goes from phone to desktop, and every block finds its place." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-frontend
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-frontend` in Claude Code or `$detach-frontend` in Codex.

### Everything you can ask for

#### Fix what’s broken

<img src="../../assets/exemples/detach-frontend-1-en.webp" alt="On the left, an email address and a button stick out of the phone. On the right, everything fits the screen." width="480">

- Find what causes a problem and look for other pages it affects
- Fix a form that loses entries, sends them twice or doesn’t respond<br><em>“This form is losing us sign-ups. Find out why and fix it.”</em>
- Fix a page that overflows or breaks on phones<br><em>“The page overflows on my phone.”</em>
- Fix a menu, window or button for mouse, touch and keyboard
- Fix data that appears too early, arrives late or is out of date
- Stop two people overwriting each other’s changes, with the server’s help
- Speed up a page that is slow to appear<br><em>“The home page takes too long to load.”</em>
- Steady a page whose content moves by itself<br><em>“The button moves just as I’m about to press it.”</em>

#### Build or change an interface

<img src="../../assets/exemples/detach-frontend-2-en.webp" alt="The same Send button in six states: rest, hover, keyboard, waiting, done, error." width="480">

- Create or change an interface element in the project’s own style<br><em>“Ask for confirmation before deleting.”</em>
- Turn a mock-up into a page, including the cases it doesn’t show<br><em>“Build this mock-up with our components.”</em>
- Cover every state of a button: hover, keyboard, waiting, unavailable
- Show waiting, no results and errors, with a way forward
- Keep filters, search and tab in the page address<br><em>“I want to share a link to a list that’s already filtered.”</em>
- Save a draft and warn people before they leave a form
- Add, adjust or remove an animation
- Replace an old version and leave nothing of it behind
- Write or repair tests for the actions that matter

#### Check before release

<img src="../../assets/exemples/detach-frontend-3-en.webp" alt="A member list filled with difficult data: an Arabic name, a missing photo, a negative amount. A name that is too long is flagged." width="480">

- Fill a screen with difficult data: long names, empty lists, missing photos<br><em>“Try this screen with very long names, missing photos and an empty list.”</em>
- Check that opening and saving a record doesn’t change its content
- Check a page on phone, tablet and desktop, with screenshots
- Check the page after every change and report only new faults<br><em>“Check the page after every change.”</em>
- Test a page with longer, larger or more widely spaced text
- Test the widths where the layout changes, and 400% zoom
- Measure what moves on a slow connection, with before and after pictures
- Review code and rank the problems by severity, without changing anything<br><em>“Review this code and tell me what could break. Don’t change anything.”</em>

#### Lose nothing in a redesign

<img src="../../assets/exemples/detach-frontend-5-en.webp" alt="The page before and after its redesign. The Directions link and the Phone field are gone." width="480">

- Record links, buttons and fields before the redesign, then report the ones that are gone<br><em>“Redesign this page without losing a single link or field.”</em>
- Compare the old and new versions when the redesign is already done<br><em>“What’s missing from the new version?”</em>

#### Get one report before publishing

<img src="../../assets/exemples/detach-frontend-6-en.webp" alt="Five marks out of 4: accessibility 1, speed 3, dark mode 2, phone 2, launch 1. Three fixes follow, in order." width="480">

- Mark a page on five points: accessibility, speed, dark mode, screens, launch<br><em>“Give me a report on this page before we publish it.”</em>
- Find dead links, test addresses and placeholder text left behind
- Put the fixes in order, from most urgent to least

#### Get French right

<img src="../../assets/exemples/detach-frontend-4-en.webp" alt="Three fixes to French text: 1234.5€ becomes 1 234,50 €, “1 mars” becomes “1er mars”, “0 places” becomes “0 place”." width="480">

- Show prices, dates and numbers the French way<br><em>“Show prices and dates in French format.”</em>
- Get French plurals right, including after zero
- Sort and search accented names: “elodie” finds “Élodie”
- Accept decimal commas and phone numbers written in different ways
- Find text the translation missed, including what screen readers say

### What it checks

- Blocks and text that overflow, are cut off or overlap
- Buttons, links and fields that are covered, too small or unnamed
- Missing images and JavaScript errors
- Buttons and links that push their neighbours when you hover over them
- Lines that are too long (over 90 characters), titles closer to the text above than to their own
- Missing non-breaking spaces in French text
- Near-miss alignment, uneven gaps, groups too close together, mismatched corners
- Font weights that don’t exist, text that ignores the user’s size setting
- What moves, by how many pixels and when

### How it works

Your agent:

1. reproduces the problem before touching the code;
2. fixes the cause and leaves everything else alone;
3. checks the page at several screen sizes;
4. tells you what it couldn’t check.

The difficult data stays realistic: a negative amount, or a name in Arabic or Chinese, for example. You switch between normal and difficult data during development, never on the live site.

#### Check a page yourself

You can also run two of the scripts yourself. Their messages are in English. In Claude Code, run this from your project:

```sh
node .claude/skills/detach-frontend/scripts/check.mjs https://example.com
```

With another agent, replace the start of the path with the folder where the skill is installed.

Small buttons, missing non-breaking spaces, alignment, gaps and rounded corners appear as notes: they are things to look at, not necessarily faults.

Five options go further:

| Option | Effect |
| --- | --- |
| `--long-text` | Makes the text longer |
| `--large-text` | Doubles the text size |
| `--spacing` | Widens letter and line spacing, which accessibility rules expect pages to handle |
| `--edges` | Adds the widths where the layout changes, a phone held sideways and 400% zoom |
| `--screenshots images` | Saves a screenshot of each screen in the `images` folder |

The second script, `jumps.mjs`, opens the page on mobile and desktop to measure what moves:

```sh
node .claude/skills/detach-frontend/scripts/jumps.mjs https://example.com --images before
```

The `before` folder gets pictures of the page before and after the biggest jumps. To test a click as well, add something like `--do "click #menu"`.

### Before you start

You’ll need [Node.js 20](https://nodejs.org) and [Playwright](https://playwright.dev), which controls the browser, for the automatic checks.

- This skill doesn’t create a visual identity or set up a server. To define a style, use [Detach-ui](../detach-ui/README.md#english).
- The check after every change is optional. It adds a few lines to the project’s settings, with your approval, and takes a few seconds each time. It watches one page at a time.
- The scripts never change your files, sign in to an account or submit a form.
- The report covers one page at a time. A 4 for accessibility doesn’t mean the page is accessible: try it with a keyboard and a screen reader too.
- The checks run in Chrome or Chromium, so a problem specific to Safari or Firefox can slip through. Those two browsers don’t report layout jumps at all.
- The scripts don’t judge looks and can miss things, so always look at the page too.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
