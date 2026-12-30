<img src="../../assets/detach-motion.svg" alt="" width="180">

# Detach-motion

[Français](#français) · [English](#english)

## Français

Avec ce skill, votre agent transforme une courte vidéo en animation pour votre page. Elle avance quand vos visiteurs défilent, glissent le doigt, bougent la souris ou appuient sur un bouton. Si vous n’avez pas encore de vidéo, il vous aide à la filmer ou à la créer.

### Exemples de demandes

- « Fais avancer cette vidéo quand on défile. »
- « Je veux faire tourner la chaussure avec le doigt. »
- « Enchaîne ces deux plans sans coupure. »
- « Quel plan faut-il filmer pour montrer l’ouverture ? »
- « Enlève le fond vert et pose le personnage sur ma page. »
- « Je veux que la mascotte suive la souris du regard. »

### Installer le skill

Lancez cette commande dans le dossier de votre projet :

```sh
npx skills add detachinstance/skills --skill detach-motion
```

Votre agent l’utilise quand votre demande s’y prête. Pour le choisir vous-même, tapez `/detach-motion` dans Claude Code ou `$detach-motion` dans Codex.

### Ce que fait votre agent

1. Il décrit le plan avec vous : début, fin, mouvement. Si vous n’avez pas d’idée, il vous en propose trois au plus.
2. S’il n’y a pas encore de vidéo, il écrit les consignes pour la filmer ou la faire créer par une IA.
3. Il essaie un premier plan sur la page et attend votre avis.
4. Il prépare les fichiers : fond vert enlevé, plans réunis, vidéo allégée.
5. Il garde une image fixe et vos textes si la vidéo n’arrive pas.

La préparation des vidéos demande Node.js 20 et [ffmpeg](https://ffmpeg.org).

### Commander des images et des vidéos

Votre agent peut se servir de l’outil d’images que vous avez déjà. Sinon, il passe commande à l’un de ces services. Vous choisissez lequel et vous le payez directement.

| Service | Images | Vidéos |
| --- | --- | --- |
| Magnific | Oui | Oui |
| Higgsfield | Oui, sans fond transparent | Oui |
| Gemini | Oui | Oui |
| OpenAI (ChatGPT) | Oui | Non, le service a fermé en septembre 2026 |

**Le prix.** Votre agent vous l’annonce avant chaque commande et attend votre accord. Magnific et Higgsfield donnent un prix exact. Pour Gemini et OpenAI, c’est une estimation, et la facture peut être un peu plus élevée. OpenAI ne publie pas de prix pour toutes les tailles d’image : dans ce cas, votre agent vous prévient.

**L’abonnement.** Celui de ChatGPT ou de l’application Gemini ne couvre pas ces commandes. Il faut un compte développeur, facturé à part.

**La clé d’accès.** Vous la créez sur le site du service. Enregistrez-la vous-même sur votre ordinateur en suivant [ces instructions en anglais](references/generating.md#the-key), et ne la collez jamais dans la conversation.

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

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
