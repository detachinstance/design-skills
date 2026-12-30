# Proofreading

> Read before correcting a transcript, and when dealing with the list of corrections.

## Read first

Read the whole text once. Note the subject, the names, the words that come back and the tone. The end often explains a word at the beginning. Then correct in this order:

1. **Meaning**: a lost "not", a figure, a date, a price, a word that sounds the same. One such error does more harm than ten commas.
2. **Names**: one spelling for each, checked against the project, the user's list or an official page.
3. **Sentences**: full stops where the voice stops, question marks. Good punctuation also gives better cuts, because the script prefers to cut there.
4. **Typography**: « À » and other accents on capitals, « 1 200 € ». Non-breaking spaces are put in for you in French.

Compare the words that were hard to hear with the rest of the text. A good score proves nothing: "Superbass" for Supabase can come with a high one.

## What to leave

- The speaker's words, even if yours are more elegant. Subtitles are read while hearing.
- Familiar turns: « on va voir », « c'est pas grave ». Correcting « c'est pas » to « ce n'est pas » is the author's choice, not yours.
- Mistakes with a meaning: a joke, a quote, an accent.

You may remove hesitations, false starts and words repeated by accident. Shorten a sentence only if it is much too fast to read and the user agrees.

Keep the text in the order of the recording. Line breaks do not matter: `cut` ignores them. If you replace nearly a third of the words, the script stops, since the times would no longer be right.

## The list of corrections

A text file that belongs to the user, one correction per line. Suggest keeping it outside the folder of a single video, so that it serves the next one.

```text
# wrong = right
de tâche-instance = Detach Instance
superbase = Supabase
```

- It works on whole words and ignores capitals: "superbase" also finds "Superbase", but not "superbases".
- It is applied by `text`, before you proofread. The command says what it changed.
- Put in what is always wrong. "a = à" would spoil every other sentence; `suggest` marks this kind of line "risky".
- Names from the list can also go in the terms file, to be heard correctly from the start.

## The page for the person

`preview.mjs` prints an address and waits. With `--open` it opens the browser.

- The page is in French or English, following the browser.
- Lines to review can be shown alone.
- "Save" keeps the work without closing, and "Finish" saves and stops the program. If the tab is closed, the program stops by itself after ten minutes.
- To continue later, start again from the saved file, with another name for `--out`.
- If the browser cannot play the video, which often happens with `.mkv` or some phone files, make a light copy for the page only:

```sh
ffmpeg -i original.mkv -vf "scale=-2:720" -c:v libx264 -pix_fmt yuv420p -c:a aac preview.mp4
```

Without a browser at hand, send the subtitles as text, with the time of the passages to confirm.
