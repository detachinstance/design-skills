<img src="../../assets/detach-write.svg" alt="" width="180">

# Detach-write

[Français](#français) · [English](#english)

## Français

Votre agent vous interviewe, puis rédige l’article avec vos propres mots. Les idées et les anecdotes viennent de vous : il n’en invente aucune.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-write.jpg"><img src="../../assets/exemples/detach-write.webp" alt="Les notes sont triées, l’une est écartée, et les autres forment un article." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-write
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-write` dans Claude Code ou `$detach-write` dans Codex.

### Tout ce que vous pouvez demander

#### Répondre à une interview

<img src="../../assets/exemples/detach-write-1.webp" alt="L’agent demande ce qui s’est passé le premier jour. La réponse est notée mot pour mot et numérotée." width="480">

- Vous interviewer, une ou deux questions à la fois<br><em>« Interviewe-moi pour écrire un article sur notre chantier. »</em>
- Demander un souvenir, un chiffre ou un cas précis quand une réponse reste vague
- Poser les questions qu’un lecteur débutant se poserait
- Partir de vos notes en vrac et demander seulement ce qui manque<br><em>« J’ai pris des notes en vrac, aide-moi à en tirer un tutoriel. »</em>
- Transformer la transcription d’un enregistrement en article<br><em>« Voici la transcription de mon mémo vocal, fais-en un article. »</em>
- Conserver vos réponses mot pour mot dans un carnet numéroté

#### Construire le plan

<img src="../../assets/exemples/detach-write-2.webp" alt="L’idée principale figure en tête du plan. Trois parties suivent, et celle du milieu est la plus longue." width="480">

- Résumer l’idée principale en une phrase, à valider avec vous
- Vous présenter deux idées possibles quand le sujet peut se traiter de deux façons
- Ordonner les parties selon les questions du lecteur
- Choisir la scène, le résultat ou l’objet qui ouvre le texte
- Mettre de côté ce qui s’éloigne du sujet, pour un autre texte
- Rédiger des titres qui annoncent une action ou une question
- Vérifier un plan que vous avez déjà<br><em>« J’ai déjà un plan, dis-moi s’il tient la route. »</em>

#### Rédiger avec vos mots

<img src="../../assets/exemples/detach-write-3.webp" alt="Chaque paragraphe de l’article renvoie à une réponse numérotée. Un exemple manquant reste signalé entre crochets." width="480">

- Rédiger un article, un tutoriel, un retour d’expérience ou un long post<br><em>« Je veux raconter ce que ce projet m’a appris. »</em>
- Vous demander l’exemple ou l’avis qui manque à une partie
- Livrer un premier jet où les passages manquants sont signalés entre crochets<br><em>« Je suis pressé, fais-moi un premier jet. »</em>
- Expliquer un terme technique à sa première apparition
- Chercher la source officielle d’un nom, d’une date ou d’un prix
- Vérifier que chaque chiffre et chaque anecdote vient de vos réponses
- Corriger un passage et ce qui en dépend : titre, résumé, légendes

### Déroulement

Votre agent :

1. pose une ou deux questions à la fois et note vos réponses mot pour mot ;
2. propose une idée principale et un plan, que vous validez ;
3. revient vers vous lorsqu’il manque un exemple ou un avis ;
4. rédige à partir de vos phrases, sans les répétitions ni les hésitations ;
5. vérifie que chaque chiffre et chaque anecdote figurent bien dans vos réponses.

### À savoir avant de commencer

Il n’y a rien d’autre à installer que le skill. Si [Detach-tone](../detach-tone/README.md#français) est installé, votre agent s’en sert pour une dernière relecture, mais ce n’est pas obligatoire.

- Ce skill ne transcrit pas le son : si vous partez d’un mémo vocal, faites-le d’abord transcrire, par exemple avec [Detach-subtitle](../detach-subtitle/README.md#français).
- Ce skill sert à écrire un texte qui n’existe pas encore : pour améliorer ou traduire un texte déjà écrit, choisissez Detach-tone.
- Le carnet est un fichier à part, qui peut contenir des propos que vous ne souhaitez pas rendre publics : relisez-le avant de le partager.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent interviews you, then writes the article in your own words. The ideas and stories are yours. It doesn’t make any up.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-write-en.jpg"><img src="../../assets/exemples/detach-write-en.webp" alt="The notes are sorted, one is dropped, and the others make an article." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-write
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-write` in Claude Code or `$detach-write` in Codex.

### Everything you can ask for

#### Be interviewed

<img src="../../assets/exemples/detach-write-1-en.webp" alt="The agent asks what happened on the first day. The answer is written down word for word and numbered." width="480">

- Interview you, one or two questions at a time<br><em>“Interview me for an article about our building project.”</em>
- Ask for a moment, number or real case when an answer is vague
- Ask the questions a newcomer would have
- Start from your rough notes and ask only for what’s missing<br><em>“I have some rough notes. Help me turn them into a tutorial.”</em>
- Turn the transcript of a recording into an article<br><em>“Here’s the transcript of my voice memo. Turn it into an article.”</em>
- Keep your answers word for word in a numbered notebook

#### Build the outline

<img src="../../assets/exemples/detach-write-2-en.webp" alt="The main idea sits at the top of the outline. Three parts follow, with the middle one the longest." width="480">

- Sum up the main idea in one sentence for you to approve
- Show you two possible ideas when the subject could go either way
- Order the parts by the questions a reader would ask
- Pick the scene, result or object that opens the text
- Set aside what strays from the subject, for another text
- Write headings that name an action or a question
- Check an outline you already have<br><em>“I already have an outline. Does it hold up?”</em>

#### Write in your own words

<img src="../../assets/exemples/detach-write-3-en.webp" alt="Each paragraph of the article points back to a numbered answer. A missing example is marked in square brackets." width="480">

- Write an article, a tutorial, an account of an experience or a long post<br><em>“I want to write about what this project taught me.”</em>
- Ask you for the example or opinion a part is missing
- Deliver a first draft with the gaps marked in square brackets<br><em>“I’m short on time. Give me a first draft.”</em>
- Explain a technical term the first time it appears
- Look for the official source of a name, a date or a price
- Check that every number and story comes from your answers
- Correct a passage and whatever depends on it: title, summary, captions

### How it works

Your agent:

1. asks one or two questions at a time and writes down your exact answers;
2. suggests a main idea and an outline for you to approve;
3. comes back to you when an example or an opinion is missing;
4. writes from your sentences, minus the repetition and false starts;
5. checks that every number and story can be found in your answers.

### Before you start

There’s nothing to install besides the skill. If [Detach-tone](../detach-tone/README.md#english) is installed, your agent uses it for a final read-through, but it’s optional.

- This skill doesn’t transcribe sound. If you’re starting from a voice memo, have it transcribed first, for example with [Detach-subtitle](../detach-subtitle/README.md#english).
- This skill is for a text that doesn’t exist yet. To improve or translate one you’ve already written, use Detach-tone.
- The notebook is a separate file and may include things you’d rather keep private, so read it before you share it.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
