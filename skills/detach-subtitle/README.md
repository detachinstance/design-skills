<img src="../../assets/detach-subtitle.svg" alt="" width="180">

# Detach-subtitle

[Français](#français) · [English](#english)

## Français

Votre agent sous-titre vos vidéos et vos podcasts, en français ou en anglais. La transcription se fait sur votre ordinateur : l’enregistrement n’est envoyé à aucun service de transcription. Votre agent ne lit que le texte.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-subtitle.jpg"><img src="../../assets/exemples/detach-subtitle.webp" alt="« La » se retrouvait séparé de « salle ». La coupure est corrigée." width="600"></picture>

### Exemples de demandes

- « Sous-titre cette vidéo de formation. »
- « Transcris cet épisode de podcast. »
- « Incruste les sous-titres dans ma vidéo verticale. »
- « Corrige les noms propres dans ce fichier SRT. »
- « Traduis ces sous-titres en anglais. »

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-subtitle
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-subtitle` dans Claude Code ou `$detach-subtitle` dans Codex.

### Déroulement

Votre agent :

1. transcrit l’enregistrement en s’aidant des noms propres que vous lui indiquez ;
2. relit tout le texte et corrige les erreurs de transcription ;
3. découpe les sous-titres pour qu’on ait le temps de les lire ;
4. ouvre une page où vous corrigez chaque ligne à côté de la vidéo ;
5. livre un fichier SRT ou WebVTT, ou une copie de la vidéo avec les sous-titres incrustés.

La vidéo d’origine reste intacte, et le son de la copie est identique.

### Vos corrections

Si vous corrigez un nom, votre agent vous propose de l’ajouter à une liste, réutilisable pour les vidéos suivantes. Il n’y ajoute rien sans votre accord.

Relisez toujours les noms, les chiffres et les dates : la transcription peut se tromper, même quand la voix est claire. Les bruits importants pour les personnes sourdes ou malentendantes sont à ajouter à la main.

### Prérequis

Les scripts nécessitent Node.js 20. La transcription demande aussi [uv](https://docs.astral.sh/uv/), et l’incrustation [ffmpeg](https://ffmpeg.org).

À la première transcription, il faut télécharger un modèle de 486 Mo et environ 200 Mo de logiciels. Votre agent vous prévient avant de commencer. Tout est gratuit, sans compte à créer.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent subtitles your videos and podcasts, in French or English. Transcription runs on your computer, so the recording isn't sent to any transcription service. Your agent only reads the text.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-subtitle-en.jpg"><img src="../../assets/exemples/detach-subtitle-en.webp" alt="“The” was cut off from “room”. The line break is fixed." width="600"></picture>

### Things to ask

- "Subtitle this training video."
- "Transcribe this podcast episode."
- "Burn the subtitles into my vertical video."
- "Fix the names in this SRT file."
- "Translate these subtitles into French."

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-subtitle
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-subtitle` in Claude Code or `$detach-subtitle` in Codex.

### How it works

Your agent:

1. transcribes the recording, with the help of the names you give it;
2. proofreads the whole text and fixes transcription errors;
3. splits the subtitles so there's time to read them;
4. opens a page where you correct each line next to the video;
5. delivers an SRT or WebVTT file, or a copy of the video with the subtitles burned in.

Your original video stays as it is, and the copy has exactly the same sound.

### Your corrections

When you fix a name, your agent offers to add it to a list you can reuse for your next videos. It adds nothing without your approval.

Always check names, numbers and dates, because transcription makes mistakes even when the voice is clear. Sounds that matter to deaf and hard-of-hearing viewers have to be added by hand.

### Requirements

The scripts need Node.js 20. Transcription also needs [uv](https://docs.astral.sh/uv/), and burning in subtitles needs [ffmpeg](https://ffmpeg.org).

The first transcription downloads a 486 MB model and about 200 MB of software. Your agent tells you before it starts. Everything is free, with no account to create.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
