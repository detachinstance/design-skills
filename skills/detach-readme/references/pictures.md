# Pictures

> Read before making a title image, a diagram or a set of screenshots.

## Start from the project

A title image takes its material from the thing itself: its interface, its output, its code, its drawings. Test: cover the name. Could this image open another project's README? Then start again.

| The project | Material to look for |
| --- | --- |
| Command-line tool | A real command and its real output |
| Application | The screen where the main action happens |
| Library | The few lines that show why it is pleasant to use |
| Design resource | The pieces themselves, large |
| Data or research | One result, with its unit and its limits |
| Text, course, method | A page, a sentence, an exercise |

Then fix a few things and keep them for every picture: three to five colours with a job each, one or two sizes of title, one corner radius, one line width, and one detail that belongs to the project.

## Compositions that work

- **Name beside the proof**: one strong screenshot or output.
- **Name inside the material**: when the pieces are the project.
- **Name alone**: for a small project with nothing to show. Honest, and quick to load.
- **Name, then the proof below at full width**: when the screenshot would be unreadable next to a title.

## A diagram that tells the truth

A diagram is believed more easily than a paragraph, and checked less often. So it needs more care.

- **One question each.** Write it down first: "What happens to a file after I send it?" What does not answer it goes out. Two questions make two diagrams, or one diagram and a sentence.
- **Show where it turns.** Boxes in a row teach little. The useful part is the condition that decides, written on the arrow ("over 5 MB"), or what happens when it fails ("no answer: three tries, then an email"). If everything always goes straight on, a sentence is enough.
- **Check each arrow.** For every one, find the line of code, the setting or the document that proves it, in the direction drawn. Keep the list for the hand-over. An arrow you cannot prove is removed, or asked about. Never draw what is planned as if it existed.
- **Read it at its real size**, in the width of the README and on a phone, as [Size](#size) explains. Over eight boxes or so, cut before you shrink.
- **Say what is left out**, in the sentence below it: "Sign-in and logs are not shown." Otherwise readers take the diagram for the whole.

Use the names of the project, spelled as in the code. When the code changes, the diagram becomes false without anyone noticing: a small one is easier to keep true.

## Which format

| Picture | Format |
| --- | --- |
| Title, diagram, simple drawing | SVG |
| Screenshot | PNG, or WebP if it is heavy |
| Photo, painting, generated image with text added | PNG or WebP, with the source kept |
| Movement | GIF, with a still version |

GitHub shows an SVG as an image. So inside it: no script, no HTML (`foreignObject`), no web font, no link to another image. Text uses system fonts, or is converted to outlines. Animation inside an SVG is not reliable there.

## Size

GitHub shows the picture in a column of about 900 px, and about 360 px on a phone. An SVG 1200 wide is reduced to three quarters, then to less than a third.

    size on screen = size in the file × width shown ÷ width of the file

- In a 1200-wide picture, text people must read needs 24 or more. Under 20, treat it as decoration.
- If the text matters on a phone, make the picture taller and simpler, or say it in the page.
- Give the picture its own background, or check it on both light and dark pages. For two versions, GitHub accepts `<picture>` with `prefers-color-scheme`.
- Aim for less than 500 KB per picture, and never over 5 MB.

## Description

`alt` says what the picture tells: "The checker lists two broken links and their lines", not "screenshot". A purely decorative image has an empty `alt=""`.

## Files

Keep them in `assets/`, with names that say what they show. Keep the source of anything composed. Delete the trials.
