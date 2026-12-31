# Checking

> Read when a version is recorded: what each remark means, what to look at yourself, and how to get an outside view.

## What the review says

| Remark | What to do |
| --- | --- |
| `flashes` | A zone of the picture changes brightness more than three times in a second. Slow it down or remove it: accept no exception. The test is simple and can miss a small or faint flash. For television, use a certified test |
| `wrong picture` | One or two pictures have nothing to do with their neighbours: a scene shown too early, a missing image, a white page. Take stills around that second. If you wanted a flash of one picture, keep it knowingly |
| `font` | The page asks for a family that is nowhere, often a spelling mistake, and a default one is shown. `record.mjs` says it too, with the families that come from this computer only: fine for you, different on another machine |
| `covered`, `partly covered` | At that moment, the picture is the same with and without the text: something is in front of it, or it has the colour of its background. Three moments are tried, so a brief passage in front can be missed |
| `weak contrast` | Measured in the finished film, blur included: the letters are too close to their background, or out of focus. Over a photograph the measure is too kind: look |
| `never readable` | The text is never whole and visible inside the picture. Often the camera is too close or the word enters too late |
| `small on a phone` | Under 9 px on an upright phone 390 px wide. In a 1920-wide film, that's text under about 45 px. Enlarge it, bring the camera closer or shorten it |
| `too short to read` | It allows about three words a second, plus a moment to find the text, and one second at least. Shorten the sentence first, then lengthen the scene |
| `nothing moves` | More than 2.5 s without any change. Fine to let people read the end. Elsewhere, look for what could live |
| `black` | A cut, or a scene that forgot to start |
| `silence` | More than two seconds without sound. Fine if you wanted a rest |
| `quiet`, `loud`, `clipped sound` | See the levels in [Sound](sound.md). For a film made elsewhere, the remedy is in its own project |
| `size` | Expected for a rough version |

`data-read` goes on an HTML element or an SVG `<text>`. Words painted on a canvas aren't measured, except those that a filmed screen announces with `read`.

The review also lists the numbers written in the page, with the second at which each one settles. Compare them one by one with the facts agreed on the direction page: a wrong price is not a fault that a script can see. Numbers inside pictures, clips and captures are not in the list.

Without `--page`, the text isn't measured: read it on `phone.jpg`, at 100% on your screen.

## What to look at yourself

Open `sheet.jpg`, then take stills at the moments that matter: the first second, the middle of a camera move, just after each click, the last second.

1. **Without a word.** Does the row of pictures tell the story?
2. **The subject.** Do you know in each picture where to look? Is it large enough?
3. **The edges.** Is a word touching the frame or cut by it? On social networks, is something important under the buttons, at the bottom or on the right?
4. **Contrast.** Is the text readable over everything that passes behind it, not only at rest?
5. **The joins.** Two texts on top of each other, an object that jumps, a colour that changes for no reason.
6. **The truth.** Do the figures agree with each other and with their source? Is the label on the invented ones readable?
7. **Clips made by AI.** See [Pictures and facts](pictures.md#clips-made-by-ai).
8. **Resemblance.** Does it look like the starter? Like slides? Does a shape recall a known logo?

For a suspicious movement, a row of close moments says more than one picture. `sheet.jpg` puts them side by side:

```sh
node <skill folder>/scripts/record.mjs my-film --still 4.0,4.1,4.2,4.3,4.4 --out my-film/closer
```

## Does it answer the request?

Go back to the user's message and the direction page. List each thing they asked for, in their words, apart from what you proposed yourself. For each one, name the second where it can be seen, and open that picture. A line in the storyboard proves nothing.

| Asked for | Seen at | Verdict |
| --- | --- | --- |
| The price is readable | 9.2 s | good |
| The product is the blue one | 3.0 s: it looks grey | to fix |
| The voice sounds cheerful | | can't tell |

Use only these three verdicts. Stills don't show whether a movement is smooth, and you probably can't hear: that is "can't tell", not "good". Pass those lines to the user when you hand over, with the second to look at. One "to fix" means the film isn't ready.

## The joins between scenes

For each change of scene, take the last picture of one and the first of the next, and look at them side by side:

```sh
node <skill folder>/scripts/record.mjs my-film --still 4.9,5.1,8.9,9.1 --out my-film/joins
```

What should stay the same: the place and size of an object that continues, its colour, the clothes, the light, the time on a clock. What changes must have been decided. A film with five scenes has four joins: look at all four.

## What someone could understand wrongly

Look at each picture as if it were the only one.

- An object cut by the frame, or too close, becomes a shapeless stain. Show enough of it to be named, or remove it.
- A line that passes behind a head or a neck, or an object that seems to grow out of someone.
- Colours or symbols that evoke a country, a party or a brand by accident.
- A sad or violent reading of a harmless scene: a fall, a rope, a red stain.
- A small detail that contradicts the season, the hour or the place.

## Three weak points, three times

The first version is rarely the good one. For each round:

1. Record stills of about ten moments and look at them together, then two of them at full size.
2. Write down the three weakest points, precisely. "The nose is square and its edge is a staircase" can be corrected. "It could be better" can't.
3. Correct those three. If the same point comes back, build that part another way instead of adjusting it again.

Do at least three rounds before showing the rough version, and more while the film improves clearly. Then check the fastest passage with close moments, as above: a row of distant stills hides jumps.

## Someone who knows nothing

You know what the film means, so you'll understand it. When no person is available, start a separate agent and give it only the contact sheet, or the storyboard pictures in order. Ask:

> What happens? What would you remember tomorrow? Where did you lose the thread, and what did you think was going on?

Don't explain the intention, and don't defend the film. The answer tells you where people get lost, not how to repair it. Correct the picture before adding a sentence. One round is usually enough.

If you couldn't ask anyone, say so when you hand over.

## Correct only what is wrong

Fix the page, record the passage with `--from` and `--to`, then review the whole film again: a correction often moves its neighbour. Whole seconds are recorded, so a passage from 5.4 to 6.2 redoes seconds 5 and 6.
