<img src="../../assets/detach-motion.svg" alt="" width="180">

# Detach-motion

[Français](#français) · [English](#english)

## Français

Votre agent transforme une courte vidéo en animation qui réagit aux gestes de vos visiteurs : défilement, glissement du doigt, mouvement de la souris ou clic. Si vous n’avez pas de vidéo, il vous aide à la filmer ou à la créer.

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
npx skills add detachinstance/skills --skill detach-motion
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

With this skill, your agent turns a short video into an animation for your page. It moves when your visitors scroll, drag a finger, move the mouse or press a button. If you don't have a video yet, your agent helps you film or create one.

### Example requests

- "Make this video move as people scroll."
- "I want to turn the shoe with a finger."
- "Join these two shots without a cut."
- "What shot should I film to show it opening?"
- "Remove the green background and put the character on my page."
- "I want the mascot to follow the mouse with its eyes."

### Install the skill

Run this command in your project folder:

```sh
npx skills add detachinstance/skills --skill detach-motion
```

Your agent uses it when your request calls for it. To choose it yourself, type `/detach-motion` in Claude Code or `$detach-motion` in Codex.

### What your agent does

1. It describes the shot with you: beginning, end, movement. If you have no idea yet, it suggests up to three.
2. If there is no video yet, it writes the instructions to film it or have an AI create it.
3. It tries a first shot on the page and waits for your opinion.
4. It prepares the files: green background removed, shots joined, video made lighter.
5. It keeps a still image and your text if the video does not arrive.

Preparing videos needs Node.js 20 and [ffmpeg](https://ffmpeg.org).

### Order images and videos

Your agent can use the image tool you already have. Otherwise, it orders from one of these services. You choose which one and pay it directly.

| Service | Images | Videos |
| --- | --- | --- |
| Magnific | Yes | Yes |
| Higgsfield | Yes, without a transparent background | Yes |
| Gemini | Yes | Yes |
| OpenAI (ChatGPT) | Yes | No, the service closed in September 2026 |

**The price.** Your agent tells you before each order and waits for your agreement. Magnific and Higgsfield give an exact price. For Gemini and OpenAI it is an estimate, and the bill may be slightly higher. OpenAI does not publish a price for every image size. When there is none, your agent tells you.

**Subscriptions.** A ChatGPT or Gemini app subscription does not cover these orders. You need a developer account, billed separately.

**The access key.** You create it on the service's site. Save it yourself on your computer by following [these instructions](references/generating.md#the-key), and never paste it in the conversation.

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
