<img src="../../assets/detach-tone.svg" alt="" width="180">

# Detach-tone

[Français](#français) · [English](#english)

## Français

Confiez à votre agent un texte trop raide ou qui sent l’IA. Il le réécrit en français ou en anglais, en conservant vos chiffres, vos noms et vos citations. Il peut aussi rédiger un texte à partir de vos notes.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-tone.jpg"><img src="../../assets/exemples/detach-tone.webp" alt="Les mots creux tombent. Il reste une phrase claire." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-tone
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-tone` dans Claude Code ou `$detach-tone` dans Codex.

### Tout ce que vous pouvez demander

#### Réécrire un texte

<img src="../../assets/exemples/detach-tone-1.webp" alt="« Il convient de procéder à la fermeture du portail » devient « Fermez le portail »." width="480">

- Réécrire un texte trop raide ou qui sent l’IA<br><em>« Ce texte sent l’IA, réécris-le. »</em>
- Corriger uniquement les fautes<br><em>« Corrige les fautes, mais ne touche pas au reste. »</em>
- Alléger les phrases sans changer l’ordre ni les idées
- Clarifier un texte confus en réorganisant ses paragraphes et ses titres<br><em>« On ne comprend rien à cette page, rends-la plus claire. »</em>
- Raccourcir un texte et indiquer les idées retirées<br><em>« Raccourcis ce texte de moitié. »</em>
- Retrouver votre style à partir d’un texte que vous aimez
- Corriger les tournures calquées sur l’anglais ou sur le français<br><em>« Mon anglais sonne français, tu peux le reprendre ? »</em>

#### Rédiger à partir de vos notes

<img src="../../assets/exemples/detach-tone-2.webp" alt="La même annonce prend quatre formes : page web, e-mail, post et diapositive." width="480">

- Mettre au propre des notes ou une interview<br><em>« Mets mes notes au propre pour le blog. »</em>
- Rédiger une page web ou une page produit
- Rédiger un article ou un tutoriel
- Rédiger un e-mail, un post ou une annonce<br><em>« Préviens nos clients que l’atelier est reporté. »</em>
- Rédiger une bio<br><em>« Rédige ma bio en cinq lignes. »</em>
- Écrire un discours ou une voix off, à lire à voix haute
- Rédiger le texte de diapositives, avec une idée par diapositive

#### Passer du français à l’anglais, ou l’inverse

<img src="../../assets/exemples/detach-tone-3.webp" alt="Une date, une heure et un prix, écrits à la française puis à l’anglaise." width="480">

- Adapter un texte d’une langue à l’autre, sans traduire mot à mot<br><em>« Adapte cette page en anglais. »</em>
- Écrire les dates, heures, nombres et prix selon l’usage de chaque langue
- Remplacer une blague, une expression ou une référence par son équivalent
- Garder un seul anglais, britannique ou américain, dans tout le texte<br><em>« Passe ce texte en anglais américain. »</em>
- Appliquer la typographie française : espaces, guillemets, accents sur les capitales
- Comparer les deux versions, information par information

#### Rester fidèle aux faits

<img src="../../assets/exemples/detach-tone-4.webp" alt="« La salle peut ouvrir jeudi » est devenu « La salle ouvre jeudi ». La disparition de « peut » est signalée." width="480">

- Comparer la réécriture à l’original pour voir les faits perdus ou ajoutés<br><em>« Vérifie que tu n’as perdu aucun chiffre. »</em>
- Conserver les nuances : « peut réduire » ne devient pas « réduit »
- Signaler les informations manquantes au lieu de les inventer
- Signaler les contradictions dans vos documents, sans trancher à votre place
- Contrôler un texte vous-même, sans qu’il soit modifié

### Ce qu’il contrôle

- Formules toutes faites, exagérations, tournures lourdes et calques de l’autre langue
- Oppositions artificielles du type « ce n’est pas X, c’est Y » et questions qui contiennent leur réponse
- Phrases de plus de 32 mots, trois débuts de phrase identiques à la suite, abus de tirets
- Nombres, dates, heures, liens, citations et noms perdus ou ajoutés par rapport à l’original, même d’une langue à l’autre
- Mots de nuance perdus ou ajoutés : « peut », « environ », « certains », « selon »

### Déroulement

Votre agent :

1. cherche à qui s’adresse le texte et ce que le lecteur doit en retenir ;
2. supprime les formules toutes faites ;
3. vérifie que vos chiffres, vos noms et vos citations sont intacts ;
4. signale les informations manquantes sans les inventer.

#### Contrôler un texte vous-même

Le skill comprend un script de contrôle. Avec Claude Code, lancez cette commande depuis votre projet :

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs texte.md
```

Après une réécriture, comparez le nouveau texte à l’original :

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs texte.md --against original.md
```

Avec un autre agent, remplacez le début du chemin par le dossier où le skill est installé.

### À savoir avant de commencer

Il ne vous faut rien de plus que le skill pour réécrire ou rédiger. Node.js 20 est nécessaire uniquement pour le script de contrôle.

- Ce skill part d’un texte ou de notes : si vous n’avez encore rien écrit et préférez être interviewé, choisissez [Detach-write](../detach-write/README.md#français).
- Les textes d’une interface, comme les boutons et les erreurs, relèvent de [Detach-ux-writing](../detach-ux-writing/README.md#français).
- Votre agent écrit en français et en anglais uniquement, à partir des informations que vous fournissez : il n’en recherche pas d’autres.
- Le contrôle peut se tromper : si une formule vous convient, gardez-la. Ses messages sont en anglais.
- Le contrôle ne voit pas un chiffre attribué à la mauvaise personne. Après une traduction, comparez vous-même les citations.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Give your agent copy that feels stiff or sounds like AI. It rewrites it in French or English and keeps your numbers, names and quotes. It can also turn your notes into a finished text.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-tone-en.jpg"><img src="../../assets/exemples/detach-tone-en.webp" alt="The empty words fall away. A clear sentence is left." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-tone
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-tone` in Claude Code or `$detach-tone` in Codex.

### Everything you can ask for

#### Rewrite a text

<img src="../../assets/exemples/detach-tone-1-en.webp" alt="“It is necessary to proceed with the closure of the gate” becomes “Close the gate”." width="480">

- Rewrite a text that feels stiff or sounds like AI<br><em>“This sounds like AI. Rewrite it.”</em>
- Fix the mistakes and nothing else<br><em>“Fix the mistakes and leave the rest alone.”</em>
- Lighten the sentences without changing the order or the ideas
- Clarify a confusing text by reordering its paragraphs and headings<br><em>“Nobody understands this page. Make it clearer.”</em>
- Shorten a text and say which ideas were removed<br><em>“Cut this text in half.”</em>
- Match your style, based on a text you like
- Fix phrases carried over from French or from English<br><em>“My English sounds French. Can you fix it?”</em>

#### Write from your notes

<img src="../../assets/exemples/detach-tone-2-en.webp" alt="The same announcement takes four forms: web page, email, post and slide." width="480">

- Clean up notes or an interview<br><em>“Clean up my notes for the blog.”</em>
- Write a web page or a product page
- Write an article or a tutorial
- Write an email, a post or an announcement<br><em>“Tell our customers the workshop is postponed.”</em>
- Write a bio<br><em>“Write my bio in five lines.”</em>
- Write a talk or a voice-over to be read aloud
- Write the text for slides, one idea per slide

#### Move between French and English

<img src="../../assets/exemples/detach-tone-3-en.webp" alt="A date, a time and a price, written the English way and then the French way." width="480">

- Adapt a text from one language to the other, not word for word<br><em>“Adapt this page into French.”</em>
- Write dates, times, numbers and prices the way each language does
- Replace a joke, an idiom or a reference with its equivalent
- Stick to British or American English throughout the text<br><em>“Switch this text to American English.”</em>
- Apply French typography: spaces, quotation marks, accents on capitals
- Compare both versions, fact by fact

#### Stay true to the facts

<img src="../../assets/exemples/detach-tone-4-en.webp" alt="“We may open today” has become “We open today”. The missing “may” is pointed out." width="480">

- Compare the rewrite with the original to see facts lost or added<br><em>“Check that you haven’t lost any numbers.”</em>
- Keep the nuances: “may reduce” doesn’t become “reduces”
- Point out missing facts instead of making them up
- Point out contradictions in your material, without deciding for you
- Check a text yourself without changing it

### What it checks

- Stock phrases, exaggeration, heavy wording and phrases carried over from the other language
- “It’s not X, it’s Y” formulas, and questions asked only to be answered
- Sentences over 32 words, three sentences in a row with the same opening, too many dashes
- Numbers, dates, times, links, quotes and names lost or added since the original, even across languages
- Hedging words lost or added: “may”, “about”, “some”, “according to”

### How it works

Your agent:

1. works out who will read the text and what they should take away;
2. cuts stock phrases;
3. checks that your numbers, names and quotes haven’t changed;
4. points out missing facts instead of making them up.

#### Check a text yourself

The skill comes with a checking script. In Claude Code, run this from your project:

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs text.md
```

After a rewrite, compare the new text with the original:

```sh
node .claude/skills/detach-tone/scripts/check-text.mjs text.md --against original.md
```

With another agent, replace the start of the path with the folder where the skill is installed.

### Before you start

You don’t need anything besides the skill to rewrite or write. Node.js 20 is only required for the checking script.

- This skill starts from a text or notes. If you have nothing written yet and would rather be interviewed, use [Detach-write](../detach-write/README.md#english).
- For words inside an interface, such as buttons and errors, use [Detach-ux-writing](../detach-ux-writing/README.md#english).
- Your agent writes in French and English only, from the facts you provide. It doesn’t look up others.
- The check can be wrong, so if a phrase works, keep it. Its messages are in English.
- The check can’t see a number given to the wrong person. After a translation, compare the quotes yourself.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
