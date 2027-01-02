<img src="../../assets/detach-skill-creator.svg" alt="" width="180">

# Detach-skill-creator

[Français](#français) · [English](#english)

## Français

Si vous répétez sans cesse les mêmes consignes à votre agent, demandez-lui d’en faire un skill. Il le rédige, puis compare les résultats obtenus avec et sans, pour vérifier que le skill apporte vraiment quelque chose.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-skill-creator.jpg"><img src="../../assets/exemples/detach-skill-creator.webp" alt="Les fichiers entrent dans le dossier, puis le skill passe trois contrôles." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-skill-creator
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-skill-creator` dans Claude Code ou `$detach-skill-creator` dans Codex.

### Tout ce que vous pouvez demander

#### Créer un skill

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-skill-creator-1.jpg"><img src="../../assets/exemples/detach-skill-creator-1.webp" alt="Trois demandes presque identiques, envoyées trois mois de suite, deviennent une seule commande. Elle range les factures par mois et fait les totaux." width="480"></picture>

- Déterminer si un skill est utile, ou si une consigne suffit<br><em>« Est-ce que cette tâche mérite un skill ? »</em>
- Transformer une tâche répétée ou la conversation en cours en skill<br><em>« Fais un skill de ce qu’on vient de faire. »</em>
- Préparer le dossier du skill, avec un aperçu avant la création
- Organiser la première utilisation et les choix proposés à chaque étape
- Ajouter une page de réglages quand il faut choisir à l’œil
- Prévoir un aperçu et votre accord avant toute suppression ou dépense<br><em>« Ce skill supprime des fichiers, rends-le plus sûr. »</em>
- Garder les clés d’accès hors du skill et de la conversation
- Adapter un skill à d’autres agents, d’autres systèmes ou de petits modèles d’IA<br><em>« Je veux que mon skill marche aussi sur Windows. »</em>

#### Vérifier qu’il aide vraiment

<img src="../../assets/exemples/detach-skill-creator-2.webp" alt="Deux résultats sans nom, A et B. Le B, mieux rangé, est choisi." width="480">

- Comparer les résultats obtenus avec et sans le skill<br><em>« Prouve-moi que ce skill sert à quelque chose. »</em>
- Choisir le meilleur résultat sur une page, sans savoir lequel utilise le skill
- Mesurer la réussite, la durée et la consommation de chaque essai
- Comparer une nouvelle version à l’ancienne
- Tester si le skill s’ouvre au bon moment et améliorer sa description<br><em>« Pourquoi mon skill ne se déclenche-t-il jamais ? »</em>
- Tester la vigilance d’un agent qui évalue, avec un résultat volontairement mauvais

#### Vérifier que le bon skill s’ouvre

<img src="../../assets/exemples/detach-skill-creator-5.webp" alt="Trois demandes et le skill ouvert pour chacune. Les deux premiers choix sont bons, le troisième est mauvais." width="480">

- Mélanger les demandes destinées à tous vos skills et compter les bons choix<br><em>« Pourquoi est-ce toujours le mauvais skill qui s’ouvre ? »</em>
- Montrer quels skills sont confondus, et dans quel sens
- Repérer les descriptions qui se ressemblent trop

#### Relire et réparer un skill

<img src="../../assets/exemples/detach-skill-creator-3.webp" alt="Trois défauts d’un skill, classés de bloquant à mineur." width="480">

- Relire un skill sans rien modifier et classer ses défauts par gravité<br><em>« Relis ce skill sans rien modifier. »</em>
- Trouver la cause d’un mauvais résultat et corriger la règle en question<br><em>« Ce skill donne de mauvais résultats, trouve pourquoi. »</em>
- Conserver l’ancienne version avant une réparation
- Réorganiser un skill devenu trop long<br><em>« Mon skill est trop long, réorganise-le. »</em>

#### Publier ou vendre un skill

<img src="../../assets/exemples/detach-skill-creator-4.webp" alt="La page publique d’un skill, avec son nom, sa version et un bouton pour l’installer." width="480">

- Préparer la page de présentation, la licence et le dépôt GitHub<br><em>« Prépare ce skill pour GitHub. »</em>
- Choisir le numéro de version selon ce qui a changé
- Créer une archive à envoyer, une fois les contrôles passés<br><em>« Fais-moi un fichier à envoyer à un client. »</em>
- Tester l’installation depuis l’adresse publique
- Évaluer si un skill peut se vendre<br><em>« Est-ce que je pourrais vendre ce skill ? »</em>
- Répartir le contenu entre une version gratuite et une version payante
- Planifier la page de vente, le paiement, l’accès et les mises à jour
- Contrôler un skill déjà en vente, du point de vue du client

### Ce qu’il contrôle

- Nom, description et en-tête du skill conformes au format attendu
- Liens cassés et fichiers que l’agent n’ouvrirait jamais
- Chemins personnels, clés d’accès et fichiers à ne pas partager
- Paragraphes répétés, pages trop longues, passages à compléter, dépendance à un seul agent
- Avant publication : licence, installation, prérequis et exemple de demande présents
- Comparaison valable : même modèle d’IA, même version du skill et preuve pour chaque point contrôlé
- Changements entre deux versions, avec un avertissement si le numéro n’a pas changé

### Déroulement

Votre agent :

1. vérifie d’abord qu’un skill est utile ;
2. se limite à ce que l’agent ne sait pas déjà ;
3. confie la même demande à deux agents, l’un avec le skill, l’autre sans ;
4. vous présente les deux résultats à l’aveugle pour que vous choisissiez le meilleur ;
5. attend votre accord avant toute publication.

Les outils du skill fonctionnent sur votre ordinateur et n’envoient rien. Vos demandes de test passent par votre agent, comme toutes les autres. Chaque essai est enregistré dans un dossier `skill-work`, à côté de vos skills, que vous pouvez ensuite supprimer.

Pour vérifier que ces outils fonctionnent, lancez `node scripts/test.mjs` dans le dossier du skill.

### À savoir avant de commencer

Il vous faut Node.js 20 pour les outils de contrôle, sans autre logiciel à installer ni clé d’accès à fournir. Pour comparer les résultats avec et sans le skill, votre agent doit aussi pouvoir lancer deux agents séparés.

- Si votre agent ne peut pas lancer d’autres agents, il livre le skill comme « non prouvé », avec deux demandes à essayer vous-même.
- Une comparaison demande plus de temps et de crédits qu’une demande classique. Pour un nouveau skill, elle porte sur au moins trois demandes.
- Pour mesurer si un skill s’ouvre au bon moment, il faut envoyer chaque demande plusieurs fois dans de nouvelles séances : les outils calculent seulement les scores.
- Pour vérifier que le bon skill s’ouvre, un agent répond à toutes les demandes à la suite. Confirmez les cas importants dans de nouvelles séances.
- Les outils ont été testés sur Mac, mais pas encore sur Windows ni sur Linux.
- La recherche de clés d’accès ne couvre ni les images, ni les archives, ni les anciennes versions du dépôt.
- Pour la vente, votre agent conseille et planifie : il ne fournit ni code de paiement ni avis juridique.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

If you keep giving your agent the same instructions, ask it to turn them into a skill. It writes the skill, then compares results with and without it to see whether it really helps.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-skill-creator-en.jpg"><img src="../../assets/exemples/detach-skill-creator-en.webp" alt="The files drop into the folder, then the skill goes through three checks." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-skill-creator
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-skill-creator` in Claude Code or `$detach-skill-creator` in Codex.

### Everything you can ask for

#### Create a skill

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-skill-creator-1-en.jpg"><img src="../../assets/exemples/detach-skill-creator-1-en.webp" alt="Three almost identical requests, sent three months in a row, become a single command. It sorts the invoices by month and works out the totals." width="480"></picture>

- Work out whether you need a skill or just a short instruction<br><em>“Is this task worth a skill?”</em>
- Turn a repeated task or the current conversation into a skill<br><em>“Turn what we just did into a skill.”</em>
- Set up the skill’s folder, with a preview before anything is created
- Plan the first use and the options offered at each stage
- Add a settings page for choices best made by eye
- Build in a preview and your approval before anything is deleted or spent<br><em>“This skill deletes files. Make it safer.”</em>
- Keep access keys out of the skill and the conversation
- Adapt a skill to other agents, other systems or smaller AI models<br><em>“I want my skill to work on Windows too.”</em>

#### Find out whether it really helps

<img src="../../assets/exemples/detach-skill-creator-2-en.webp" alt="Two unnamed results, A and B. The tidier one, B, is picked." width="480">

- Compare the results with and without the skill<br><em>“Show me that this skill makes a difference.”</em>
- Pick the better result on a page, without knowing which used the skill
- Measure the success, time and usage of each run
- Compare a new version with the old one
- Test whether the skill opens at the right time, and improve its description<br><em>“Why does my skill never trigger?”</em>
- Test how alert a judging agent is by slipping in a flawed result

#### Check that the right skill opens

<img src="../../assets/exemples/detach-skill-creator-5-en.webp" alt="Three requests and the skill opened for each one. The first two choices are right, the third is wrong." width="480">

- Mix the requests meant for all your skills and count the right choices<br><em>“Why does the wrong skill keep opening?”</em>
- Show which skills get mixed up, and in which direction
- Find descriptions that are too much alike

#### Review and repair a skill

<img src="../../assets/exemples/detach-skill-creator-3-en.webp" alt="Three faults in a skill, ranked from blocking to minor." width="480">

- Review a skill without changing it, and rank its faults by severity<br><em>“Review this skill. Don’t change anything.”</em>
- Find the cause of a poor result and fix the rule behind it<br><em>“This skill gives poor results. Find out why.”</em>
- Keep the old version before a repair
- Reorganise a skill that has grown too long<br><em>“My skill is too long. Reorganise it.”</em>

#### Publish or sell a skill

<img src="../../assets/exemples/detach-skill-creator-4-en.webp" alt="The public page of a skill, with its name, its version and an install button." width="480">

- Prepare the introduction page, the licence and the GitHub repository<br><em>“Get this skill ready for GitHub.”</em>
- Choose the version number based on what changed
- Create an archive to send once the checks have passed<br><em>“Make me a file I can send to a client.”</em>
- Test the installation from the public address
- Assess whether a skill could be sold<br><em>“Could I sell this skill?”</em>
- Divide the content between a free version and a paid one
- Plan the sales page, payment, access and updates
- Check a skill already on sale, from the customer’s side

### What it checks

- Name, description and header that follow the expected format
- Broken links, and files the agent would never open
- Personal paths, access keys and files that shouldn’t be shared
- Repeated paragraphs, overlong pages, unfinished passages, dependence on a single agent
- Before publishing: licence, installation, requirements and an example request are there
- A fair comparison: same AI model, same version of the skill and proof for each point checked
- Changes between two versions, with a warning if the number stayed the same

### How it works

Your agent:

1. checks that you need a skill in the first place;
2. writes only what an agent doesn’t already know;
3. gives the same task to two agents, one with the skill and one without;
4. shows you both results without saying which is which, so you can pick the better one;
5. asks before publishing anything.

The skill’s tools run on your computer and don’t send anything. Test requests go through your agent, like any other request. Test runs are saved in a `skill-work` folder next to your skills. You can delete it afterwards.

To check that these tools work, run `node scripts/test.mjs` in the skill’s folder.

### Before you start

You’ll need Node.js 20 for the checking tools, with nothing else to install and no access key to provide. To compare results with and without the skill, your agent must also be able to start two separate agents.

- If your agent can’t start other agents, it delivers the skill as “not proven”, with two requests for you to try yourself.
- A comparison takes more time and credits than an ordinary request. For a new skill, it covers at least three requests.
- To measure whether a skill opens at the right time, each request has to be sent several times in new sessions. The tools only work out the scores.
- To check that the right skill opens, an agent answers all the requests in a row. Confirm the cases that matter in new sessions.
- The tools have been tested on Mac, but not yet on Windows or Linux.
- The search for access keys doesn’t cover images, archives or the repository’s past versions.
- For selling, your agent advises and plans. It provides no payment code and no legal advice.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
