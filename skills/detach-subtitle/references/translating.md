# Translating

> Read when subtitles are wanted in another language.

Translate the corrected and approved subtitles, never the raw transcript: an error in the original becomes two.

1. Read the whole original. Settle the names, the terms and the form of address (« vous » or « tu ») before the first line.
2. Copy the file under a name with its language: `video.en.srt`. Change only the text. Numbers and times stay as they are, so that both files match the picture.
3. Translate by sentence, then share the sentence between its subtitles. Each one should say about what is heard at that moment. The word order may differ; the meaning on screen should not run ahead of the voice.
4. Condense. A reader follows the picture too, and French is often longer than English. Drop repetitions before dropping facts.
5. Compare:

```sh
node <skill>/scripts/subtitles.mjs compare video.srt video.en.srt
```

It reports a missing subtitle, a time that moved, a figure that changed, a line left in the original language, and everything `check` reports. Figures are compared as written, so "2:30 pm" for « 14 h 30 » is announced: look, and leave it if it is right.

Keep brand names, and the text of buttons the viewer sees on screen in the original language: give the translation after it if there is room.

If you know a skill for the target language, such as `detach-tone`, use it for the last reading. Then let somebody who speaks the language check on the page:

```sh
node <skill>/scripts/preview.mjs video.mp4 video.en.srt --out video.en.corrected.srt --open
```

For a language that you handle less surely, or one read from right to left, say so. The line-break rules cover French and English only, and right-to-left text in the picture has not been tested.
