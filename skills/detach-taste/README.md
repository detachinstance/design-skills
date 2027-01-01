<img src="../../assets/detach-taste.svg" alt="" width="180">

# Detach-taste

[Français](#français) · [English](#english)

## Français

En fin de séance, votre agent reprend les corrections que vous lui avez faites et en tire des règles. Celles que vous acceptez sont inscrites dans votre projet : vous n’aurez plus à répéter les mêmes remarques à chaque fois.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-taste.jpg"><img src="../../assets/exemples/detach-taste.webp" alt="Vous corrigez un bouton. La correction devient une règle, et le bouton suivant la respecte." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-taste
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-taste` dans Claude Code ou `$detach-taste` dans Codex.

### Tout ce que vous pouvez demander

#### Retrouver vos corrections

<img src="../../assets/exemples/detach-taste-1.webp" alt="Deux versions d’une même carte. Dans la vôtre, le titre a perdu ses trois points d’exclamation." width="480">

- Relever les remarques que vous avez faites pendant la séance<br><em>« Retiens mes corrections pour la prochaine fois. »</em>
- Retrouver ce que vous avez modifié à la main dans les fichiers<br><em>« J’ai retouché tes textes : regarde ce que j’ai changé. »</em>
- Tenir compte des versions que vous avez choisies, refusées ou annulées
- Retenir la façon de travailler que vous attendez : questions, longueur des réponses, outils<br><em>« Arrête de me poser autant de questions, et retiens-le. »</em>
- Relire d’anciennes séances que vous désignez
- Écarter les corrections qui ne valaient que pour cette fois

#### Choisir et enregistrer les règles

<img src="../../assets/exemples/detach-taste-2.webp" alt="Une liste de trois règles numérotées. La réponse « Garde 1 et 3 » coche la première et la troisième." width="480">

- Présenter les règles proposées dans une liste numérotée, avec leur raison
- Suggérer une raison quand vous n’en avez pas donné, et vous demander confirmation
- Signaler une correction contraire à une règle existante, et vous laisser trancher
- Préciser une règle trop vague qui n’a pas été suivie<br><em>« Je te l’ai déjà dit, note-le une bonne fois pour toutes. »</em>
- Inscrire directement une règle que vous dictez<br><em>« Ajoute au guide : pas de point d’exclamation. »</em>
- Ranger chaque règle dans le document qui traite du même sujet
- Appliquer une préférence personnelle à tous vos projets<br><em>« Je veux la même chose sur tous mes projets. »</em>
- Vérifier que votre agent lit bien les documents de règles
- Proposer un contrôle automatique pour les fautes repérables par un programme<br><em>« Peut-on bloquer automatiquement les couleurs hors charte ? »</em>

#### Faire le tri dans les règles

<img src="../../assets/exemples/detach-taste-3.webp" alt="Deux règles opposées, toujours une icône et jamais d’icône, sont remplacées par une seule règle précise." width="480">

- Trouver les règles qui se contredisent, même entre plusieurs documents<br><em>« Fais le tri dans les règles du projet, certaines se contredisent. »</em>
- Réunir les règles répétées sans perdre de détail
- Repérer les règles qui concernent un fichier ou un outil disparu
- Préciser ou retirer les règles trop vagues pour être appliquées
- Déplacer les détails dans un guide lu seulement au bon moment
- Signaler les noms, clients ou clés d’accès présents dans un document partagé

### Déroulement

Votre agent :

1. relève vos corrections dans la conversation et dans les fichiers que vous avez modifiés vous-même : design, textes, code ou façon de travailler ;
2. écarte celles qui ne valaient que pour cette fois ;
3. vous présente une courte liste numérotée, avec vos mots, la règle proposée et sa raison ;
4. inscrit les règles acceptées là où votre projet garde déjà les siennes.

Répondez par exemple « garde 1 et 3, change 2 ». Aucune règle proposée n’est inscrite sans votre accord. Seule exception : si vous dictez vous-même une règle en demandant de l’ajouter au projet, elle est inscrite aussitôt.

**Confidentialité.** Votre agent n’inscrit dans les règles ni nom, ni client, ni information privée. Il ne consulte vos anciennes conversations qu’à votre demande.

### À savoir avant de commencer

Il n’y a rien d’autre à installer que le skill.

- Ce skill écrit des règles, mais ne corrige pas le travail lui-même.
- Votre agent ne juge pas vos choix et n’ajoute aucune bonne pratique que vous n’avez pas demandée.
- Si le début d’une longue séance a été résumé, votre agent n’a plus accès à vos mots exacts.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

At the end of a session, your agent goes back over the corrections you made and turns them into rules. The ones you accept are saved in your project, so you don’t have to repeat yourself next time.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-taste-en.jpg"><img src="../../assets/exemples/detach-taste-en.webp" alt="You correct one button. The correction becomes a rule, and the next button follows it." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-taste
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-taste` in Claude Code or `$detach-taste` in Codex.

### Everything you can ask for

#### Find your corrections

<img src="../../assets/exemples/detach-taste-1-en.webp" alt="Two versions of the same card. In yours, the title has lost its three exclamation marks." width="480">

- Collect the remarks you made during the session<br><em>“Remember my corrections for next time.”</em>
- Find what you changed by hand in the files<br><em>“I edited your text. Look at what I changed.”</em>
- Take into account the versions you chose, refused or undid
- Note how you like to work: questions, length of replies, tools<br><em>“Stop asking me so many questions, and remember that.”</em>
- Go through past sessions that you pick
- Leave out corrections that only mattered this time

#### Choose and save the rules

<img src="../../assets/exemples/detach-taste-2-en.webp" alt="A numbered list of three rules. The reply “Keep 1 and 3” ticks the first and the third." width="480">

- Show the suggested rules in a numbered list, each with its reason
- Suggest a reason when you didn’t give one, and ask if it’s right
- Point out a correction that contradicts an existing rule, and let you decide
- Sharpen a vague rule that wasn’t followed<br><em>“I’ve told you this before. Write it down.”</em>
- Save a rule straight away when you dictate it<br><em>“Add to the guide: no exclamation marks.”</em>
- Put each rule in the document that covers the same subject
- Apply a personal preference to all your projects<br><em>“I want the same on all my projects.”</em>
- Check that your agent actually reads the documents holding the rules
- Suggest an automatic check for mistakes a program can spot<br><em>“Can we automatically block colours that aren’t in our guide?”</em>

#### Tidy up the rules

<img src="../../assets/exemples/detach-taste-3-en.webp" alt="Two opposite rules, always use an icon and never use an icon, are replaced by one precise rule." width="480">

- Find rules that contradict each other, even across documents<br><em>“Clean up our project rules, some of them contradict each other.”</em>
- Merge repeated rules without losing any detail
- Spot rules about a file or tool that no longer exists
- Clarify or remove rules too vague to be followed
- Move details into a guide that is read only when needed
- Flag names, clients or access keys found in a shared document

### How it works

Your agent:

1. finds your corrections in the conversation and in the files you edited yourself, whether they’re about design, copy, code or the way it works;
2. drops the ones that only mattered this time;
3. shows you a short numbered list with your words, the suggested rule and the reason for it;
4. saves the rules you accept where your project already keeps its own.

You can answer “keep 1 and 3, change 2”. No suggested rule is saved without your go-ahead. There’s one exception: if you dictate a rule yourself and ask to add it to the project, it’s saved straight away.

**Privacy.** Your agent keeps names, clients and private details out of the rules. It only opens past conversations if you ask.

### Before you start

There’s nothing to install besides the skill.

- This skill writes rules but doesn’t fix the work itself.
- Your agent doesn’t judge your choices or add good practices you didn’t ask for.
- If the start of a long session was summarised, your agent can no longer see your exact words.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
