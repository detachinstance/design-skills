<img src="../../assets/detach-frontend.svg" alt="" width="180">

# Detach-frontend

[Français](#français) · [English](#english)

## Français

Décrivez ce qui ne va pas dans votre interface. Votre agent cherche la cause, la corrige et vérifie le résultat à l’écran.

### Exemples de demandes

- « Ce formulaire perd des inscriptions. Trouve pourquoi et répare-le. »
- « La page déborde sur mon téléphone. »
- « Ajoute une fenêtre de confirmation avant la suppression. »
- « L’accueil met trop de temps à s’afficher. »
- « Relis ce code et dis-moi ce qui peut casser, sans rien modifier. »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-frontend
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-frontend` dans Claude Code ou `$detach-frontend` dans Codex.

### Ce que fait votre agent

1. Il reproduit le problème avant de toucher au code.
2. Il corrige la cause, sans modifier le reste.
3. Il vérifie la page à plusieurs tailles d’écran.
4. Il vous dit ce qu’il n’a pas pu vérifier.

Il soigne aussi les détails du français : prix, dates, pluriels, accents et espaces.

Pour créer une identité visuelle ou régler un serveur, choisissez un autre outil.

### Contrôler une page vous-même

Le skill contient un script qui cherche les défauts visibles. Il faut Node.js 20 et [Playwright](https://playwright.dev), l’outil qui ouvre le navigateur. Les messages du script sont en anglais.

Dans Claude Code, lancez depuis votre projet :

```sh
node .claude/skills/detach-frontend/scripts/check.mjs https://exemple.fr
```

Avec un autre agent, remplacez le début du chemin par le dossier où le skill est installé.

Le script signale :

- les blocs et les textes qui débordent, se coupent ou se superposent ;
- les boutons recouverts, trop petits ou sans nom ;
- les images absentes et les erreurs JavaScript ;
- les espaces insécables oubliées en français.

Ajoutez une option pour aller plus loin :

| Option | Effet |
| --- | --- |
| `--long-text` | Essaie la page avec des textes plus longs |
| `--large-text` | Essaie la page avec un texte deux fois plus grand |
| `--screenshots images` | Enregistre une image de chaque écran dans le dossier `images` |

Le script ne modifie pas vos fichiers et n’envoie aucun formulaire. Regardez quand même la page : il ne voit pas tous les défauts.

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

## English

Describe what is wrong with your interface. Your agent finds the cause, fixes it and checks the result on screen.

### Example requests

- "This form loses sign-ups. Find out why and fix it."
- "The page overflows on my phone."
- "Add a confirmation window before deleting."
- "The home page takes too long to appear."
- "Review this code and tell me what could break, without changing anything."

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-frontend
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-frontend` in Claude Code or `$detach-frontend` in Codex.

### What your agent does

1. It reproduces the problem before touching the code.
2. It fixes the cause and leaves the rest alone.
3. It checks the page at several screen sizes.
4. It tells you what it could not check.

It also handles interfaces in French: prices, dates, plurals, accents and spaces.

To create a visual identity or set up a server, choose another tool.

### Check a page yourself

The skill includes a script that looks for visible faults. You need Node.js 20 and [Playwright](https://playwright.dev), the tool that opens the browser.

In Claude Code, run this from your project:

```sh
node .claude/skills/detach-frontend/scripts/check.mjs https://example.com
```

With another agent, replace the start of the path with the folder where the skill is installed.

The script reports:

- blocks and text that overflow, get cut or overlap;
- buttons that are covered, too small or have no name;
- missing images and JavaScript errors;
- missing non-breaking spaces in French text.

Add an option to go further:

| Option | Effect |
| --- | --- |
| `--long-text` | Tries the page with longer text |
| `--large-text` | Tries the page with text twice as large |
| `--screenshots images` | Saves an image of each screen in the `images` folder |

The script does not change your files or send any form. Look at the page all the same: it does not see every fault.

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
