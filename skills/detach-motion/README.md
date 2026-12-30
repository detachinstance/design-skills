<img src="../../assets/detach-motion.svg" alt="" width="180">

# Detach-motion

[Français](#français) · [English](#english)

## Français

Votre agent transforme une courte vidéo en animation qui réagit aux gestes de vos visiteurs : défilement, glissement du doigt, mouvement de la souris ou clic. Si vous n’avez pas de vidéo, il vous aide à la filmer ou à la créer.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion.jpg"><img src="../../assets/exemples/detach-motion.webp" alt="Un téléphone et une boîte d’allumettes qui s’ouvre" width="600"></picture>

Le doigt fait défiler la page, et la boîte d’allumettes s’ouvre.

### Exemples de demandes

- « Fais avancer cette vidéo au fil du défilement. »
- « Je veux pouvoir faire tourner la chaussure avec le doigt. »
- « Enchaîne ces deux plans sans coupure visible. »
- « Que faut-il filmer pour montrer l’ouverture du produit ? »
- « Retire le fond vert et place le personnage sur ma page. »
- « Je veux que la mascotte suive la souris du regard. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-motion
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-motion` dans Claude Code ou `$detach-motion` dans Codex.

### Déroulement

Votre agent :

1. définit le plan avec vous : début, fin et mouvement ;
2. rédige les instructions pour filmer la vidéo ou la faire générer par une IA, si elle n’existe pas encore ;
3. intègre un premier plan à la page et attend votre avis ;
4. prépare les fichiers : retrait du fond vert, assemblage des plans, compression de la vidéo ;
5. prévoit une image fixe, affichée avec vos textes si la vidéo ne se charge pas.

Si vous manquez d’inspiration, il vous propose jusqu’à trois idées de plan.

La préparation des vidéos nécessite Node.js 20 et [ffmpeg](https://ffmpeg.org).

### Générer des images et des vidéos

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

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent turns a short video into an animation that responds to your visitors as they scroll, drag, move the mouse or click. If you don't have a video, it helps you film or generate one.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-motion.jpg"><img src="../../assets/exemples/detach-motion.webp" alt="A phone and a matchbox opening" width="600"></picture>

A finger scrolls the page, and the matchbox opens. The text in the picture is in French.

### Things to ask

- "Play this video as people scroll."
- "I want to spin the shoe with my finger."
- "Join these two shots without a visible cut."
- "What should I film to show the product opening?"
- "Remove the green screen and put the character on my page."
- "I want the mascot's eyes to follow the mouse."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-motion
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-motion` in Claude Code or `$detach-motion` in Codex.

### How it works

Your agent:

1. plans the shot with you: start, end and movement;
2. writes the instructions to film the video or generate it with AI, if you don't have one yet;
3. puts a first shot on the page and waits for your feedback;
4. prepares the files: removes the green screen, joins the shots and compresses the video;
5. adds a still image, shown with your text if the video doesn't load.

If you're short of ideas, it suggests up to three shots.

Preparing videos requires Node.js 20 and [ffmpeg](https://ffmpeg.org).

### Generate images and videos

Your agent can use a tool you already have, or one of the paid services below. You choose the service and pay it directly.

| Service | Images | Videos |
| --- | --- | --- |
| Magnific | Yes | Yes |
| Higgsfield | Yes, but no transparent background | Yes |
| Gemini | Yes | Yes |
| OpenAI (ChatGPT) | Yes | No, closed in September 2026 |

**Price.** Your agent gives you the price before each order and waits for your go-ahead. Magnific and Higgsfield give an exact price. For Gemini and OpenAI it's an estimate, so the bill may be slightly higher. OpenAI doesn't publish a price for every image size. If there isn't one, your agent tells you.

**Subscription.** A ChatGPT or Gemini app subscription doesn't cover these orders. You need a developer account, which is billed separately.

**Access key.** Create it on the service's website. Save it on your computer yourself by following [these instructions](references/generating.md#the-key), and never paste it into the chat.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
