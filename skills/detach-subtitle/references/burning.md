# Burning

> Read before putting subtitles in the picture, for vertical video, chapters or a progress bar.

## Look at one picture first

`--still 12` writes the picture at 12 seconds, in a moment. Choose the longest subtitle, then a bright passage. Reduce it to the width of a phone, about 390 px, before judging the size.

| Option | Default | Notes |
| --- | --- | --- |
| `--style` | `box` | White letters on a dark box, readable on any background. `outline` hides less of the picture |
| `--size` | 6 | In % of the shorter side. Try 7 for a wide video seen on phones held upright |
| `--bottom` | 7 wide, 25 vertical | In % of the height |
| `--font` | Arial | A font installed on this computer. The command says which one was really used |

A font replaced by another shows in that message. An empty square in the picture means that a character is missing from the font.

## Vertical video

Cut with `--vertical`: a wide video's lines do not fit. The default position leaves the bottom quarter free, because applications put their buttons and captions there. They change it often, so check in the application's own preview, and raise the text with `--bottom 35` if needed. Look also at the face: subtitles across a mouth are worse than subtitles a little low.

A phone sometimes stores a vertical video lying down, with a note to turn it. The script reads that note.

## What changes in the file

- The sound is copied bit for bit.
- The picture is encoded again in H.264, at a quality chosen to show no difference to the eye. The file can be larger or smaller than the original.
- If the output format refuses the original sound, the command fails and says why. Write a `.mov` or `.mkv` instead.
- An HDR original is announced: its colours may change. Compare on a phone, or export the original as SDR.
- The name of the output must differ from the original, even with `--force`.

The subtitles cannot be removed afterwards. Deliver the SRT as well.

A podcast without a picture cannot be burned. Deliver the SRT or WebVTT, or the corrected text.

## Chapters

Read the whole text and find where the subject changes. Aim for titles of two to five words that say what is learned there. Write them in a file, the first at 0:00:

```text
0:00 Welcome
1:45 Prepare the recording
12:30 Correct the names
```

Show it before using it. The same lines can be pasted in the description of a video on most platforms. To place them in the video file, so that players can jump to them:

```sh
node <skill>/scripts/subtitles.mjs burn video.mp4 video.srt --chapters chapters.txt --out video.subtitled.mp4
```

`--progress` also draws a thin bar at the top, marked at each chapter, with the title of the current one. It suits a long lesson. Leave it out of a short clip, and out of a video whose top is already busy. On a vertical video it sits lower, clear of the application's header.
