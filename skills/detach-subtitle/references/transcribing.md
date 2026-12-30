# Transcribing

> Read when choosing a model, when the transcription is poor, or when the user already has a transcript.

## Choose the model

The script uses [faster-whisper](https://github.com/SYSTRAN/faster-whisper), which runs OpenAI's Whisper models on an ordinary processor. Both are under the MIT licence. The models come from huggingface.co and stay in its usual cache folder, `~/.cache/huggingface` unless the user moved it.

| `--model` | Download | When |
| --- | --- | --- |
| `tiny`, `base` | 78 MB, 148 MB | To try the steps, not to publish |
| `small` | 486 MB | The default |
| `medium` | 1.5 GB | Between the two |
| `turbo` | 1.6 GB | Difficult names, French, a noisy recording |
| `large` | 3.1 GB | When `turbo` is not enough and time does not matter |

On the same 36-second French clip and an Apple Silicon Mac, `small` heard "Play or Rift" for Playwright, "Superbase" for Supabase and "Villorban" for Villeurbanne. `turbo` still missed Playwright and got the other two right. In English, `turbo` returned most of the text without capitals or full stops, where `small` punctuated it well. Bigger is not always better: if the text has no punctuation, compare with `small`.

These were clean synthetic voices. A real room, an accent or two people talking at once gives more errors.

## Help it with names

`--terms` takes one name per line; lines starting with `#` are ignored. In the same test it corrected Whisper, Playwright, Supabase and Villeurbanne at once. It did not manage "Detach Instance" in French, heard as "de Tach Instance".

- Give the names that are really spoken, spelled as they should appear. Twenty useful ones do more than two hundred.
- It can also do harm. In English it produced the word "together" twice. Repeated words with a very low score, near 0 %, are the sign.
- It is a hint, not a rule. Proofread all the same.

## Errors to expect

- **Silence and music**: invented sentences, often thanks or credits. The script skips passages without a voice, but check the beginning and the end.
- **Numbers**: « 1200 » where French writes « 1 200 », or a digit for a spoken "one".
- **Lists**: "One, the text" becomes "1. The text".
- **Hesitations and repeated words** are often missing. That is usually welcome in subtitles, not in a verbatim transcript.
- **Two languages** in one recording: the script expects one. Cut the file, or transcribe it twice and keep the good parts.
- **Several speakers** are not told apart. Ask who speaks when it matters.

Give `--language` whenever you know it. Otherwise the language is guessed from the beginning, and a musical opening can mislead it.

## A transcript made elsewhere

An `.srt` or `.vtt` from a video platform, an editing program or another service can replace the `.words.json` in every command. Its times are for whole subtitles, so the time of each word is estimated by length: check a few cuts by ear.

Plain text without times is not enough by itself. Transcribe the recording, then give that text to `cut --text`: it takes the times and keeps the author's words. If the two differ too much, the script refuses.

If the user prefers an online service, remind them that the recording then leaves their computer, and let them send it themselves.
