<img src="../../assets/detach-motion.svg" alt="" width="180">

# Detach-motion

[Français](#français) · [English](#english)

## Français

Votre agent transforme une courte vidéo en animation qui réagit aux gestes de vos visiteurs : défilement, glissement du doigt, mouvement de la souris ou clic. Si vous n’avez pas de vidéo, il vous aide à la filmer ou à la créer.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion.jpg"><img src="../../assets/exemples/detach-motion.webp" alt="Le doigt fait défiler la page, et la boîte d’allumettes s’ouvre." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-motion
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-motion` dans Claude Code ou `$detach-motion` dans Codex.

### Tout ce que vous pouvez demander

#### Préparer le plan

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-1.jpg"><img src="../../assets/exemples/detach-motion-1.webp" alt="Un coquelicot s’ouvre entre deux images choisies à l’avance : le bouton fermé et la fleur ouverte." width="480"></picture>

- Proposer jusqu’à trois idées de plan à partir de votre objectif<br><em>« Je voudrais quelque chose de vivant en haut de l’accueil. »</em>
- Distinguer ce qu’il faut filmer de ce que le code peut animer
- Définir avec vous le début, la fin et ce qui ne doit pas changer
- Découper une longue scène en plans courts qui s’enchaînent sans coupure visible<br><em>« Enchaîne ces deux plans sans coupure visible. »</em>
- Décrire un personnage ou un produit pour qu’il reste identique partout
- Expliquer comment filmer, photographier ou réaliser en 3D le sujet pour le web<br><em>« Que faut-il filmer pour montrer l’ouverture du produit ? »</em>

#### Obtenir les images et les vidéos

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-2.jpg"><img src="../../assets/exemples/detach-motion-2.webp" alt="Une vidéo de cinq secondes est proposée à 40 crédits, avec un maximum de 50. Après un clic sur Je valide, la fleur s’ouvre." width="480"></picture>

- Rédiger les instructions qui génèrent les images et la vidéo
- Commander des images et des vidéos chez Magnific, Higgsfield, Gemini ou OpenAI<br><em>« Génère l’image de départ, mais donne-moi d’abord le prix. »</em>
- Créer une image sur fond transparent, à partir de vos photos
- Placer le même sujet au départ et à l’arrivée d’un trajet
- Tester un premier plan dans la page avant de commander les suivants
- Récupérer le résultat d’une commande interrompue

#### Préparer la vidéo

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-3.jpg"><img src="../../assets/exemples/detach-motion-3.webp" alt="Une chouette en feutre filmée sur fond vert se retrouve détourée sur une page qui annonce des contes." width="480"></picture>

- Examiner une vidéo existante et repérer flashs, pauses et sauts<br><em>« Dis-moi si cette vidéo est utilisable. »</em>
- Retirer un fond vert ou magenta<br><em>« Retire le fond vert et place le personnage sur ma page. »</em>
- Couper une vidéo au bon endroit pour qu’elle tourne en boucle
- Assembler plusieurs plans et signaler un raccord visible
- Corriger le léger décalage d’un sujet qui devrait rester en place
- Ajouter des images intermédiaires quand le mouvement saute
- Choisir le format adapté à la page, puis alléger les fichiers<br><em>« Cette vidéo est trop lourde pour le téléphone. »</em>

#### Faire réagir la vidéo

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-4.jpg"><img src="../../assets/exemples/detach-motion-4.webp" alt="Une chouette en feutre tourne la tête et suit le curseur dans huit directions." width="480"></picture>

- Faire avancer la vidéo au fil du défilement<br><em>« Fais avancer cette vidéo au fil du défilement. »</em>
- Tourner un objet avec le doigt, la souris ou les flèches du clavier<br><em>« Je veux pouvoir faire tourner la chaussure avec le doigt. »</em>
- Faire suivre la souris du regard à un personnage<br><em>« Je veux que la mascotte suive la souris du regard. »</em>
- Faire réagir l’image à l’inclinaison du téléphone
- Relier l’image à un son, un chiffre ou un état du produit
- Avancer d’une étape à chaque geste ou à chaque clic
- Lancer la vidéo quand elle est visible, en boucle ou une fois
- Afficher une légende à un moment précis de la vidéo
- Prévoir une image fixe si la vidéo ne se charge pas
- Créer une page qui explique l’animation, image par image<br><em>« Montre à mes étudiants comment cette animation fonctionne. »</em>

### Ce qu’il contrôle

- Images : vraie transparence, sujet présent, nombre de pixels suffisant
- Vidéo : images vides, flashs, pauses, sauts de taille ou de position
- Raccords : ressemblance entre la fin d’un plan et le début du suivant
- Fichiers préparés : restes de fond vert, sujet troué, boucle qui saute, poids
- Plan technique : taille, mémoire et nombre d’images pour la longueur du défilement
- Commandes : réglages acceptés par le service, prix sous votre maximum, essai déjà validé

### Déroulement

Votre agent :

1. définit le plan avec vous : début, fin et mouvement ;
2. rédige les instructions pour filmer la vidéo ou la faire générer par une IA, si elle n’existe pas encore ;
3. intègre un premier plan à la page et attend votre avis ;
4. prépare les fichiers : retrait du fond vert, assemblage des plans, compression de la vidéo ;
5. prévoit une image fixe, affichée avec vos textes si la vidéo ne se charge pas.

#### Générer des images et des vidéos

Votre agent peut utiliser l’outil dont vous disposez déjà ou passer par l’un des services payants ci-dessous. Vous choisissez le service et le réglez directement.

| Service | Images | Vidéos |
| --- | --- | --- |
| Magnific | Oui | Oui |
| Higgsfield | Oui, mais sans fond transparent | Oui |
| Gemini | Oui | Oui |
| OpenAI (ChatGPT) | Oui | Non, service fermé en septembre 2026 |

**Prix.** Votre agent vous l’indique avant chaque commande et attend votre accord. Magnific et Higgsfield communiquent un prix exact. Pour Gemini et OpenAI, il s’agit d’une estimation : la facture peut être légèrement plus élevée. OpenAI ne publie pas de tarif pour toutes les tailles d’image : s’il en manque un, votre agent vous prévient.

**Abonnement.** Un abonnement à ChatGPT ou à l’application Gemini ne couvre pas ces commandes. Il faut un compte développeur, facturé séparément.

**Clé d’accès.** Elle se crée sur le site du service. Enregistrez-la vous-même sur votre ordinateur en suivant [ces instructions, en anglais](references/generating.md#the-key), et ne la collez jamais dans la conversation.

**Commande interrompue.** Si la réponse du service s’est perdue, vérifiez sur votre compte si la commande a été facturée avant de la relancer.

### À savoir avant de commencer

Il vous faut Node.js 20 et [ffmpeg](https://ffmpeg.org) pour préparer les vidéos. Un compte payant n’est utile que pour générer des images ou des vidéos, si vous n’avez pas déjà un outil pour le faire.

- Chez Magnific et Higgsfield, une vidéo générée dure au moins cinq secondes : votre agent peut ensuite la raccourcir.
- Votre agent ne peut pas réparer un sujet qui change de forme ou d’identité au cours de la vidéo : il faut refaire le plan.
- Les cheveux, le verre, la fumée et les flous prononcés se détachent mal d’un fond vert.
- Ce skill ne remplace pas un logiciel de montage. Pour animer un bouton, un menu ou un changement de page, utilisez [Detach-motion-effect](../detach-motion-effect/README.md#français).

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent turns a short video into an animation that responds to your visitors as they scroll, drag, move the mouse or click. If you don’t have a video, it helps you film or generate one.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-en.jpg"><img src="../../assets/exemples/detach-motion-en.webp" alt="A finger scrolls the page, and the matchbox opens." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-motion
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-motion` in Claude Code or `$detach-motion` in Codex.

### Everything you can ask for

#### Plan the shot

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-1.jpg"><img src="../../assets/exemples/detach-motion-1.webp" alt="A poppy opens between two pictures chosen in advance: the closed bud and the open flower." width="480"></picture>

- Suggest up to three shots based on your goal<br><em>“I’d like something alive at the top of the home page.”</em>
- Tell what needs filming from what code can animate
- Agree with you on the start, the end and what mustn’t change
- Split a long scene into short shots with no visible cut<br><em>“Join these two shots without a visible cut.”</em>
- Describe a character or product so it stays the same throughout
- Explain how to film, photograph or render the subject for the web<br><em>“What should I film to show the product opening?”</em>

#### Get the pictures and videos

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-2-en.jpg"><img src="../../assets/exemples/detach-motion-2-en.webp" alt="A five-second video is offered for 40 credits, with a limit of 50. After a click on Approve, the flower opens." width="480"></picture>

- Write the prompts that generate the pictures and the video
- Order pictures and videos from Magnific, Higgsfield, Gemini or OpenAI<br><em>“Generate the first picture, but tell me the price first.”</em>
- Create a picture with a transparent background from your photos
- Place the same subject at the start and end of a journey
- Try the first shot on the page before ordering the others
- Collect the result of an interrupted order

#### Prepare the video

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-3-en.jpg"><img src="../../assets/exemples/detach-motion-3-en.webp" alt="A felt owl filmed on a green screen ends up cut out on a page announcing night-time stories." width="480"></picture>

- Go through existing footage and find flashes, pauses and jumps<br><em>“Tell me whether this footage is usable.”</em>
- Remove a green or magenta background<br><em>“Remove the green screen and put the character on my page.”</em>
- Trim a video at the right point so it loops
- Join several shots and flag any visible join
- Correct the slight drift of a subject that should stay put
- Add in-between frames when the movement jumps
- Choose the right format for the page, then make the files lighter<br><em>“This video is too heavy for phones.”</em>

#### Make the video respond

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion-4.jpg"><img src="../../assets/exemples/detach-motion-4.webp" alt="A felt owl turns its head and follows the pointer in eight directions." width="480"></picture>

- Play the video as people scroll<br><em>“Play this video as people scroll.”</em>
- Turn an object with a finger, the mouse or the arrow keys<br><em>“I want to spin the shoe with my finger.”</em>
- Make a character’s eyes follow the mouse<br><em>“I want the mascot’s eyes to follow the mouse.”</em>
- Make the picture respond to the tilt of a phone
- Link the picture to a sound, a figure or a product state
- Move one step forward with each gesture or click
- Play the video once it’s in view, looping or just once
- Show a caption at an exact moment of the video
- Show a still image if the video doesn’t load
- Make a page that explains the animation, frame by frame<br><em>“Show my students how this animation works.”</em>

### What it checks

- Pictures: real transparency, a visible subject, enough pixels
- Footage: empty frames, flashes, pauses, jumps of size or position
- Joins: likeness between the end of one shot and the start of the next
- Prepared files: leftover green, holes in the subject, a loop that jumps, weight
- Technical plan: size, memory and number of frames for the scroll length
- Orders: settings the service accepts, price under your limit, first shot already approved

### How it works

Your agent:

1. plans the shot with you: start, end and movement;
2. writes the instructions to film the video or generate it with AI, if you don’t have one yet;
3. puts a first shot on the page and waits for your feedback;
4. prepares the files: removes the green screen, joins the shots and compresses the video;
5. adds a still image, shown with your text if the video doesn’t load.

#### Generate images and videos

Your agent can use a tool you already have, or one of the paid services below. You choose the service and pay it directly.

| Service | Images | Videos |
| --- | --- | --- |
| Magnific | Yes | Yes |
| Higgsfield | Yes, but no transparent background | Yes |
| Gemini | Yes | Yes |
| OpenAI (ChatGPT) | Yes | No, closed in September 2026 |

**Price.** Your agent gives you the price before each order and waits for your go-ahead. Magnific and Higgsfield give an exact price. For Gemini and OpenAI it’s an estimate, so the bill may be slightly higher. OpenAI doesn’t publish a price for every image size. If there isn’t one, your agent tells you.

**Subscription.** A ChatGPT or Gemini app subscription doesn’t cover these orders. You need a developer account, which is billed separately.

**Access key.** Create it on the service’s website. Save it on your computer yourself by following [these instructions](references/generating.md#the-key), and never paste it into the chat.

**Interrupted order.** If the service’s answer was lost, check your account to see whether you were charged before ordering again.

### Before you start

You’ll need Node.js 20 and [ffmpeg](https://ffmpeg.org) to prepare videos. A paid account is only useful for generating images or videos, if you don’t already have a tool for that.

- Videos generated with Magnific or Higgsfield last at least five seconds. Your agent can trim them afterwards.
- Your agent can’t repair a subject that changes shape or identity during the video. The shot has to be made again.
- Hair, glass, smoke and heavy blur are hard to separate from a green screen.
- This skill doesn’t replace a video editor. To animate a button, a menu or a page change, use [Detach-motion-effect](../detach-motion-effect/README.md#english).

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
