<img src="../../assets/detach-motion.svg" alt="" width="180">

# Detach-motion

[Français](#français) · [English](#english)

## Français

Vous avez une courte vidéo, ou seulement une idée ? Avec ce skill, votre agent en fait une animation qui répond à vos visiteurs : quand ils défilent, glissent le doigt, bougent la souris ou appuient sur un bouton.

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
2. Il écrit les consignes pour filmer le plan, ou pour le créer. Il peut commander les images et la vidéo à Magnific, Higgsfield, Gemini ou OpenAI, ou se servir de l’outil que vous avez déjà.
3. Il essaie un premier plan sur la page et attend votre avis.
4. Il prépare les fichiers : fond vert enlevé, plans réunis, vidéo allégée.
5. Il garde une image fixe et vos textes si la vidéo n’arrive pas.

La préparation des vidéos demande Node.js 20 et [ffmpeg](https://ffmpeg.org).

### Commander des images et des vidéos

Ces commandes sont payantes. Vous choisissez le service et vous le payez directement, avec votre propre clé d’accès.

| Service | Images | Vidéos |
| --- | --- | --- |
| Magnific | Oui | Oui |
| Higgsfield | Oui, sans fond transparent | Oui |
| Gemini | Oui | Oui |
| OpenAI (ChatGPT) | Oui | Non, le service a fermé en septembre 2026 |

Un abonnement à ChatGPT ou à l’application Gemini ne comprend pas ces commandes : elles sont facturées à part.

Avant chaque commande, votre agent vous donne le prix et attend votre accord. Si le prix dépasse le montant accepté, rien n’est commandé. Pour Gemini et OpenAI, ce prix est une estimation : la facture peut être un peu plus élevée. Quand un service ne publie pas de prix, votre agent vous le dit. Rangez votre clé dans le trousseau de votre ordinateur : [la marche à suivre](references/generating.md#the-key) est en anglais. Ne la collez jamais dans la conversation.

### Licence

Utilisez ce skill gratuitement dans vos projets, même commerciaux. Écrivez-nous avant de le revendre ou d’en publier une version modifiée. Les conditions complètes sont dans la [licence du skill](LICENSE).

## English

Do you have a short video, or only an idea? With this skill, your agent turns it into an animation that answers your visitors: when they scroll, drag a finger, move the mouse or press a button.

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

1. It describes the shot with you: beginning, end, movement. If you have no idea yet, it suggests three at most.
2. It writes the instructions to film the shot, or to create it. It can order the images and the video from Magnific, Higgsfield, Gemini or OpenAI, or use the tool you already have.
3. It tries a first shot on the page and waits for your opinion.
4. It prepares the files: green background removed, shots joined, video made lighter.
5. It keeps a still image and your text if the video does not arrive.

Preparing videos needs Node.js 20 and [ffmpeg](https://ffmpeg.org).

### Order images and videos

These orders cost money. You choose the service and pay it directly, with your own access key.

| Service | Images | Videos |
| --- | --- | --- |
| Magnific | Yes | Yes |
| Higgsfield | Yes, without a transparent background | Yes |
| Gemini | Yes | Yes |
| OpenAI (ChatGPT) | Yes | No, the service closed in September 2026 |

A ChatGPT or Gemini app subscription does not include these orders: they are billed separately.

Before each order, your agent gives you the price and waits for your agreement. If the price is above the amount you accepted, nothing is ordered. For Gemini and OpenAI, this price is an estimate: the bill may be slightly higher. When a service publishes no price, your agent tells you. Keep your key in your computer's keychain: [how to do it](references/generating.md#the-key). Never paste it in the conversation.

### Licence

Use this skill for free in your projects, including commercial ones. Write to us before selling it or publishing a modified version. The full terms are in the [skill licence](LICENSE).
