---
name: detach-subtitle
description: "Subtitle a video or a podcast: transcribe it on the user's own computer, correct names and mistakes, let them check on a page beside the video, and deliver SRT or WebVTT files or a copy of the video with subtitles in the picture. Also corrects, checks, re-cuts, converts or translates an existing subtitle file, and adds chapters. Use for subtitles, captions, transcription of a recording, burned-in text. Not for editing or cutting the video, voice-over, or summarising a meeting. — FR : Sous-titrer une vidéo ou un podcast : transcription sur l’ordinateur, correction des noms et des erreurs, relecture à côté de la vidéo, fichiers SRT ou WebVTT, ou vidéo avec sous-titres incrustés. Aussi pour corriger, vérifier, convertir ou traduire des sous-titres, et ajouter des chapitres. Pas pour le montage ni la voix off."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.1.0"
---

# Detach-subtitle

Good subtitles go unnoticed. The words are the ones spoken, names are spelled right, and each line stays long enough to be read.

Answer in the user's language. In the commands, `<skill>` is the folder of this file. `--help` lists the options of each script.

## Before starting

Find out, from the request or the files: the language spoken, the format (wide or vertical), and what is delivered. Without an answer, deliver an SRT, and offer the rest at the end. Ask one thing in any case: **the names and terms heard in the recording**, such as people, brands, tools and places. Look for them first in the project, the title and the description. Recognition gets names wrong more than anything else.

Then see what is already there:

| In hand | Start at |
| --- | --- |
| A video or a sound file | Step 1 |
| A transcript or subtitles with times, made elsewhere | Step 2, with the `.srt` or `.vtt` in place of the `.words.json` |
| Good subtitles to convert, translate or put in the picture | Step 5 |

You need Node.js 20. Transcribing also needs [uv](https://docs.astral.sh/uv/), and burning needs [ffmpeg](https://ffmpeg.org). Do not install either without agreement.

Work in a folder beside the video. Keep every version: the scripts refuse to replace a file they read, and ask for `--force` before replacing any other.

## 1. Transcribe

Put the names in a text file, one per line, then:

```sh
uv run <skill>/scripts/transcribe.py video.mp4 --language fr --terms terms.txt
```

It extracts the sound, listens and writes `video.words.json`, with the time of each word. The recording never leaves the computer. The text does reach you, and so the service behind you: say it before starting if the recording is confidential.

The first time, it stops and gives the size of the model to download: 486 MB for `small`, the default. uv also fetches about 200 MB of software. Give the user both figures, and add `--download` once they agree.

If names or whole sentences are wrong, try `--model turbo` before correcting everything by hand. [Transcribing](references/transcribing.md) compares the models and lists the errors to expect.

## 2. Proofread the whole text

```sh
node <skill>/scripts/subtitles.mjs text video.words.json --corrections corrections.txt --out video.txt
```

`--corrections` is the user's own list of repeated mistakes, if there is one. The command also prints the words that were hard to hear, with their time.

Read the text from beginning to end before changing anything, then correct a copy, `video.corrected.txt`. Context finds what a dictionary misses, such as a real word in the wrong place or a missing "not". [Proofreading](references/proofreading.md) says what to correct, what to leave, and how the list of corrections works.

Correct; do not rewrite. The viewer hears one thing and reads another if the words change. If a passage makes no sense, do not guess: note its time and ask.

## 3. Cut

```sh
node <skill>/scripts/subtitles.mjs cut video.words.json --text video.corrected.txt --out video.srt
```

Your corrected text takes the times of the words that were heard. Add `--vertical` for a video taller than wide.

The command ends with a report. ✗ must be corrected. · deserves a look: a fast speaker cannot always be slowed down. Read the subtitles once as a viewer would, and move a line break by hand if a phrase is badly split. The limits, and where they come from, are in [Reading rules](references/reading-rules.md).

## 4. Let the person check

They know the names, the subject and what was meant. Offer the page every time, and use it whenever the subtitles will be published:

```sh
node <skill>/scripts/preview.mjs video.mp4 video.srt --open
```

Add `--vertical` if you cut with it. Run it in the background: it waits until they press "Finish". They can correct a line, change its times, split, join, search and replace. The result goes to `video.corrected.srt`, and the original stays as it was. The page answers only to this computer.

Exit code 0 means they finished. With 1, they closed the page or stopped: ask before using the file.

Then look at what they changed:

```sh
node <skill>/scripts/subtitles.mjs suggest video.srt video.corrected.srt --corrections corrections.txt
node <skill>/scripts/subtitles.mjs check video.corrected.srt
```

`suggest` prints corrections that could serve again. Show them, and add to the list only the ones the person chooses. Never do it silently: a correction that is right today can spoil another recording.

## 5. Deliver

**A file beside the video** is the best choice when the platform accepts it: viewers can turn it off, enlarge it or translate it. SRT is accepted nearly everywhere; a web page needs WebVTT:

```sh
node <skill>/scripts/subtitles.mjs convert video.corrected.srt --out video.vtt
```

**Subtitles in the picture** suit social networks, where many people watch without sound. Make one picture first, show it, then the whole video:

```sh
node <skill>/scripts/subtitles.mjs burn video.mp4 video.corrected.srt --still 12 --out look.png
node <skill>/scripts/subtitles.mjs burn video.mp4 video.corrected.srt --out video.subtitled.mp4
```

The sound is copied as it is, and the original is not touched. Open at least three pictures of the result: the longest subtitle, a bright background and the end. [Burning](references/burning.md) covers size, position, vertical video, chapters and the progress bar.

**Another language** keeps the same times. Read [Translating](references/translating.md).

**Chapters** help from about ten minutes on, or when the user asks. See the same page as burning.

## Hand over

Give the files, then what is left: passages you could not make out, with their time, names to confirm, and the subtitles that are still fast to read. If nobody listened to the recording, say so: "I corrected the text without hearing the recording."

You read text, not sound. Do not claim that the subtitles match the voice unless a person checked.
