<img src="../../assets/detach-subtitle.svg" alt="" width="180">

# Detach-subtitle

[Français](#français) · [English](#english)

## Français

Votre agent sous-titre vos vidéos et vos podcasts, en français ou en anglais. La transcription se fait sur votre ordinateur : l’enregistrement n’est envoyé à aucun service de transcription. Votre agent ne lit que le texte.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-subtitle.jpg"><img src="../../assets/exemples/detach-subtitle.webp" alt="« La » se retrouvait séparé de « salle ». La coupure est corrigée." width="600"></picture>

### Installation

Dans le dossier de votre projet, lancez cette commande :

```sh
npx skills add detachinstance/design-skills --skill detach-subtitle
```

Formulez ensuite vos demandes comme d’habitude : votre agent fait appel au skill quand le besoin se fait sentir. Pour le lancer vous-même, tapez `/detach-subtitle` dans Claude Code ou `$detach-subtitle` dans Codex.

### Tout ce que vous pouvez demander

#### Transcrire un enregistrement

<img src="../../assets/exemples/detach-subtitle-1.webp" alt="Un enregistrement audio devient trois phrases, chacune précédée du moment où elle est dite." width="480">

- Transcrire une vidéo ou un enregistrement audio sur votre ordinateur<br><em>« Sous-titre cette vidéo de formation. »</em>
- Obtenir le texte corrigé d’un podcast, avec ou sans sous-titres<br><em>« Transcris cet épisode de podcast. »</em>
- Fournir une liste de noms et de termes pour qu’ils soient mieux reconnus
- Choisir parmi six modèles de transcription, selon l’enregistrement et le temps disponible<br><em>« Il y a trop d’erreurs, essaie un modèle plus précis. »</em>
- Lister les mots mal entendus, avec le moment où ils sont prononcés
- Repartir d’une transcription minutée ou de sous-titres faits avec un autre outil
- Caler sur la voix un texte que vous avez déjà<br><em>« Voici le texte exact de la vidéo, cale-le sur la voix. »</em>

#### Corriger le texte

<img src="../../assets/exemples/detach-subtitle-2.webp" alt="Une page montre la vidéo à gauche et ses sous-titres à droite. Un nom mal orthographié y est corrigé." width="480">

- Corriger les mots mal compris, les noms, les chiffres et la ponctuation<br><em>« Corrige les noms propres dans ce fichier SRT. »</em>
- Retirer les hésitations, les faux départs et les répétitions involontaires
- Corriger vous-même chaque ligne sur une page, à côté de la vidéo<br><em>« Ouvre la page pour que je relise les sous-titres. »</em>
- Ajuster le minutage d’un sous-titre, le couper, le joindre au suivant ou le supprimer
- Remplacer un mot partout, ou n’afficher que les lignes à revoir
- Enregistrer la relecture et la reprendre plus tard
- Réutiliser vos corrections habituelles d’une vidéo à l’autre

#### Rendre les sous-titres lisibles

<img src="../../assets/exemples/detach-subtitle-3.webp" alt="À gauche, cinq lignes de texte masquent l’image d’une vidéo verticale. À droite, deux lignes courtes la laissent visible." width="480">

- Découper le texte en une ou deux lignes, sans séparer les mots liés
- Raccourcir les lignes pour une vidéo verticale<br><em>« C’est pour une vidéo verticale, fais des lignes courtes. »</em>
- Régler la longueur des lignes et la vitesse de lecture selon votre public<br><em>« Ralentis les sous-titres, la vidéo est pour des enfants. »</em>
- Ajouter, pour les personnes sourdes ou malentendantes, les bruits et les noms que vous indiquez
- Contrôler la lisibilité de sous-titres existants<br><em>« Vérifie que ces sous-titres restent affichés assez longtemps. »</em>

#### Livrer et traduire

<img src="../../assets/exemples/detach-subtitle-4.webp" alt="La même image, au même moment, avec un sous-titre en français puis en anglais." width="480">

- Livrer un fichier de sous-titres SRT ou WebVTT
- Convertir un fichier SRT en WebVTT, ou l’inverse<br><em>« Convertis ce SRT pour notre site. »</em>
- Incruster les sous-titres dans une copie de la vidéo, sans toucher au son<br><em>« Incruste les sous-titres dans ma vidéo verticale. »</em>
- Choisir la police, la taille, la position et le fond sur une image d’essai<br><em>« Mets les sous-titres un peu plus haut et plus gros. »</em>
- Traduire les sous-titres en conservant leur minutage<br><em>« Traduis ces sous-titres en anglais. »</em>
- Proposer des chapitres et les ajouter à la vidéo<br><em>« Ajoute des chapitres à cette formation. »</em>
- Afficher une barre de progression avec le titre du chapitre en cours

### Ce qu’il contrôle

- Longueur des lignes et nombre de lignes : 2 lignes de 42 caractères, ou de 24 en vertical
- Temps de lecture : durée de 1 à 7 secondes, vitesse maximale de 17 caractères par seconde en français et de 20 en anglais
- Sous-titres vides, qui se chevauchent, trop rapprochés ou dont la fin précède le début
- Lignes qui se terminent sur un petit mot lié au suivant, en français et en anglais
- Espaces manquants avant la ponctuation française
- Traduction comparée à l’original : sous-titres manquants, minutages décalés, chiffres modifiés, lignes non traduites
- Vidéo incrustée : caractères absents de la police et couleurs HDR qui peuvent changer

### Déroulement

Votre agent :

1. transcrit l’enregistrement en s’aidant des noms propres que vous lui indiquez ;
2. relit tout le texte et corrige les erreurs de transcription ;
3. découpe les sous-titres pour qu’on ait le temps de les lire ;
4. ouvre une page où vous corrigez chaque ligne à côté de la vidéo ;
5. livre un fichier SRT ou WebVTT, ou une copie de la vidéo avec les sous-titres incrustés.

La vidéo d’origine reste intacte. Si vous corrigez un nom, votre agent vous propose de l’ajouter à la liste de vos corrections habituelles. Il n’y ajoute rien sans votre accord.

Relisez toujours les noms, les chiffres et les dates : la transcription peut se tromper, même quand la voix est claire.

### À savoir avant de commencer

Il vous faut Node.js 20, ainsi que [uv](https://docs.astral.sh/uv/) pour transcrire et [ffmpeg](https://ffmpeg.org) pour incruster les sous-titres. La première transcription télécharge, avec votre accord, un modèle de 486 Mo par défaut et environ 200 Mo de logiciels : tout est gratuit, sans compte à créer.

- Le texte transcrit est transmis à votre agent, donc au service d’IA qu’il utilise : tenez-en compte si l’enregistrement est confidentiel.
- Votre agent n’entend pas le son : c’est à vous de vérifier que les sous-titres correspondent à la voix.
- Ce skill ne distingue pas les voix et attend une seule langue par enregistrement.
- La page de correction ne peut pas lire toutes les vidéos, notamment certains fichiers MKV : il faut alors une copie en MP4.
- Les règles de coupure des lignes ne couvrent que le français et l’anglais, et l’incrustation de textes écrits de droite à gauche n’a pas été testée.
- Les sous-titres incrustés ne peuvent plus être retirés de la vidéo.
- Ce skill ne fait ni montage ni voix off.

### Licence

Ce skill est gratuit, y compris pour un usage commercial. Pour le revendre ou en publier une version modifiée, contactez-nous au préalable. Les conditions complètes figurent dans la [licence](LICENSE).

## English

Your agent subtitles your videos and podcasts, in French or English. Transcription runs on your computer, so the recording isn’t sent to any transcription service. Your agent only reads the text.

<picture><source media="(prefers-reduced-motion: reduce)" srcset="../../assets/exemples/detach-subtitle-en.jpg"><img src="../../assets/exemples/detach-subtitle-en.webp" alt="“The” was cut off from “room”. The line break is fixed." width="600"></picture>

### Install

Run this command in your project folder:

```sh
npx skills add detachinstance/design-skills --skill detach-subtitle
```

Then talk to your agent as usual. It picks up the skill when your request calls for it. To start it yourself, type `/detach-subtitle` in Claude Code or `$detach-subtitle` in Codex.

### Everything you can ask for

#### Transcribe a recording

<img src="../../assets/exemples/detach-subtitle-1-en.webp" alt="A sound recording becomes three sentences, each with the time it is spoken." width="480">

- Transcribe a video or an audio recording on your own computer<br><em>“Subtitle this training video.”</em>
- Get the corrected text of a podcast, with or without subtitles<br><em>“Transcribe this podcast episode.”</em>
- Provide a list of names and terms so they are recognised better
- Choose from six transcription models, depending on the recording and your time<br><em>“There are too many mistakes. Try a more accurate model.”</em>
- List the words that were hard to hear, with the time of each
- Start from a timed transcript or subtitles made with another tool
- Match a text you already have to the timing of the voice<br><em>“Here’s the exact script. Match it to the voice.”</em>

#### Correct the text

<img src="../../assets/exemples/detach-subtitle-2-en.webp" alt="A page shows the video on the left and its subtitles on the right, where a misspelled name is corrected." width="480">

- Fix misheard words, names, figures and punctuation<br><em>“Fix the names in this SRT file.”</em>
- Remove hesitations, false starts and accidental repetitions
- Correct each line yourself on a page, next to the video<br><em>“Open the page so I can check the subtitles.”</em>
- Change a subtitle’s timing, split it, join it to the next or delete it
- Replace a word everywhere, or show only the lines that need attention
- Save your review and come back to it later
- Reuse your usual corrections from one video to the next

#### Make subtitles easy to read

<img src="../../assets/exemples/detach-subtitle-3-en.webp" alt="On the left, five lines of text hide the picture of a vertical video. On the right, two short lines leave it visible." width="480">

- Split the text into one or two lines, keeping linked words together
- Use shorter lines for a vertical video<br><em>“It’s a vertical video, so keep the lines short.”</em>
- Set line length and reading speed to suit your audience<br><em>“Slow the subtitles down, the video is for children.”</em>
- Add the sounds and speakers’ names you point out, for deaf and hard-of-hearing viewers
- Check how readable existing subtitles are<br><em>“Check that these subtitles stay on screen long enough.”</em>

#### Deliver and translate

<img src="../../assets/exemples/detach-subtitle-4-en.webp" alt="The same picture at the same moment, with a subtitle in English and then in French." width="480">

- Deliver an SRT or WebVTT subtitle file
- Convert an SRT file to WebVTT, or the other way round<br><em>“Convert this SRT for our website.”</em>
- Burn subtitles into a copy of the video, leaving the sound untouched<br><em>“Burn the subtitles into my vertical video.”</em>
- Choose the font, size, position and background on a test frame<br><em>“Make the subtitles bigger and move them up a little.”</em>
- Translate subtitles while keeping their timing<br><em>“Translate these subtitles into French.”</em>
- Suggest chapters and add them to the video<br><em>“Add chapters to this course.”</em>
- Show a progress bar with the title of the current chapter

### What it checks

- Line length and number of lines: 2 lines of 42 characters, or 24 for vertical video
- Reading time: 1 to 7 seconds on screen, at most 20 characters per second in English and 17 in French
- Subtitles that are empty, overlap, sit too close together or end before they start
- Lines that end on a small word belonging with the next one, in French and English
- Missing spaces before French punctuation
- Translation compared with the original: missing subtitles, shifted times, changed figures, untranslated lines
- Burned-in video: characters missing from the font, and HDR colours that may change

### How it works

Your agent:

1. transcribes the recording, with the help of the names you give it;
2. proofreads the whole text and fixes transcription errors;
3. splits the subtitles so there’s time to read them;
4. opens a page where you correct each line next to the video;
5. delivers an SRT or WebVTT file, or a copy of the video with the subtitles burned in.

Your original video stays as it is. When you fix a name, your agent offers to add it to your list of usual corrections. It adds nothing without your approval.

Always check names, numbers and dates, because transcription makes mistakes even when the voice is clear.

### Before you start

You’ll need Node.js 20, plus [uv](https://docs.astral.sh/uv/) to transcribe and [ffmpeg](https://ffmpeg.org) to burn in subtitles. With your approval, the first transcription downloads a model, 486 MB by default, and about 200 MB of software. Everything is free, with no account to create.

- The transcribed text goes to your agent, and so to the AI service behind it. Keep this in mind if the recording is confidential.
- Your agent can’t hear the sound, so it’s up to you to check that the subtitles match the voice.
- This skill can’t tell speakers apart and expects one language per recording.
- The correction page can’t play every video, such as some MKV files. You then need an MP4 copy.
- The line-break rules cover French and English only, and burning in right-to-left text hasn’t been tested.
- Burned-in subtitles can’t be removed from the video.
- This skill doesn’t edit videos or create voice-overs.

### Licence

This skill is free to use, including in commercial projects. Contact us before you resell it or publish a modified version. The full terms are in the [licence](LICENSE).
