# Checking

> Read before showing the first shot, before handing over, or when an animation shows a fault.

Go from the source to the page, in this order: contract, key images, shot, prepared file, page. When one fails, stop and repair it there. A fault hidden further down always comes back.

## What the scripts tell you

They return figures; a pass means only "no known fault".

| Command | Catches |
| --- | --- |
| `images.mjs check` | Painted "transparency", empty image, too few pixels |
| `look.mjs footage` | Flashes, pauses, jumps of size or place, empty images |
| `pilot.mjs relay` and `look.mjs join` | A shot that was not started from the real last image; a visible join |
| `prepare.mjs` | Uneven or remaining background, loop that jumps, incomplete images, weight |
| `pilot.mjs check` | Something changed since the approval |

Both comparisons of a join are needed. The first proves that the tool received the right image, the second that it respected it. Then compare the real last image with the planned one: small differences add up over five shots. If it has moved away, make the shot again or correct the next key images.

## What only eyes can tell

Put the contract and the identity sheet beside the sheet of images. Count: subjects, parts, fingers, buttons. Read the marks. Look at the face at the beginning, in the middle and at the end of every shot. Then play each shot whole, once for the subject and once for everything else: shadow, contact with the ground, light, horizon. Is anything there that nobody asked for?

For the first shot, the person must see it at its final place in the real page, at 100 % zoom, with the real text. Their yes concerns that, not a video in a folder.

## What only hands can tell

Open the page with an empty cache, on the real hosting or an equivalent. Do these six things, and compare with what this film promises:

| You do | It follows the hand | It goes by steps | It plays alone |
| --- | --- | --- | --- |
| Start | Answers at the first move | Leaves at once, without waiting for the page | Starts, or shows how to start it |
| Let go | Stops there | Ends on the exact image, without going past it | Goes on |
| Change your mind | Comes back at once | Turns back from the image on screen, no flash | Pauses and restarts at the same place |
| Go very fast | Skips images, never lags | Five quick gestures: goes to the last request. One trackpad gesture: one step | – |
| Reach the end | Stays on the last image; a circle crosses its join; a grid reaches its corners | Gives the scroll back to the page | The join of the loop cannot be found |
| Take the film away | Still image and text | Sections still work | Still image and text |

For the last line, block the film in the network panel, then slow the connection, then ask for reduced motion. No green may appear, even for a moment. Then change the size of the window, turn the phone, leave the tab and come back, and do everything with the keyboard alone.

## From the symptom to the cause

First ask **when** you see it.

**Even when the film is stopped**, the fault is in a file. Look for the first file that has it, from the shot to the finished film: compression mixes neighbours, so a clean shot does not prove a clean film. Green or grey around the subject: follow the order in [Preparing the files](preparing.md); changing limits in the page is not in it. Blur: compare the sizes at each stage. Usual suspects are a small source, images created in between, or a cell smaller than the display times the density.

**Only while it moves**, note the number of the image with `each` and look at it alone. If the image itself is wrong, go back to the case above. If it is right, the page is at fault. A flash means that two files are being exchanged or that the still image left too early. An image that drags behind has two smoothings, or a film whose images are not all complete. A film that arrives and then takes a small step back is being stopped by the page itself, with `timeupdate` or times typed by hand: let `stepFilm` and `film.json` do it. Two steps for one gesture: another script listens to the wheel, or the smooth scroll of the page is counted because `quiet()` is missing.

**Only online**, look at partial requests, capital letters in a file name, or a cache that keeps the old film with the new `film.json`. Change the name of the folder when you publish a new version.
