# Repairs

> Read when an animation behaves badly. Find what you see, check the cause, correct it there.

"It stutters" is an impression: [put a number on it](#it-stutters-by-how-much) before and after the repair. If the user sends a film of the fault, [find its first wrong image](#a-screen-recording) before opening the code.

| Seen | Usual cause | Repair |
| --- | --- | --- |
| It stutters | `width`, `height`, `top`, `margin` or a large blur recalculated on every image | `transform` and `opacity`; blur a smaller area, or not at all |
| It stutters at the start only | An image to decode, heavy work in the click | Prepare the image; let the first image draw before the work |
| It feels slow though it is short | Starts gently (`ease-in`, or a spring from rest) | A curve that starts fast; reduce before shortening further |
| It feels hard | Same curve in and out, or a sudden stop | `ease-out` on arrival, a shorter exit |
| It flashes when loading | Hidden by a script after the first display | Put the starting state in the CSS sent with the page |
| Text goes out and returns while scrolling | The observer hides what was already visible | Hide before the first display, or leave it alone |
| It replays when scrolling back | The observer triggers on each entry | Stop observing after the first, or calculate from the position |
| It jumps on the last image | The final state differs from the end of the animation | Same values at both ends; look for rounding and `position` changes |
| Stuck half open after quick clicks | A `setTimeout` finishes the previous action | One state variable; cancel the previous one; react to the end of the right transition |
| Vanishes instead of leaving, on some devices | A timer of the same length as the exit | `visibility 0s .14s`, `allow-discrete`, or `animation.finished` |
| The panel closes but blocks the page | It is transparent and still there | `visibility: hidden` or `inert`, then remove it |
| `transitionend` never arrives | Same value, hidden element, interrupted transition | `animation.finished`, or a state that does not depend on the event |
| Quick clicks restart from the edge | Keyframes, or `animate()` with a fixed start | A transition, or read the computed style first |
| Text squeezed or stretched | Different scales on the two axes | Animate the frame or a `clip-path`; keep the content at its size |
| Words wrap while a sidebar closes | Its real width, or a grid column, is animated | Keep the inner width, slide it under its edge, fade the names first |
| Rounded corners change shape | Scale applied to the frame | Animate `clip-path: inset(… round …)`, or correct the radius |
| White edge while growing | The background does not reach that far; a frame or an `iframe` changes its real size | Extend it, or clip instead of resizing |
| The preview opens empty | The address of the `iframe` is given after the opening | Give it on the click |
| A blank moment between two pictures | The new one waits for the old one to go | Move both together |
| Cards cross each other when filtering | Leaving cards still in the flow, or old height fixed before measuring | `position: absolute` written on the copies, measure first, `align-content: start` |
| The strip jumps at each turn | Shift of `-50%` that forgets half a gap | Put the gap inside each half, or `calc(-50% - gap / 2)` |
| The strip stays paused after "Play" | `:focus-within` pauses it and the button is inside | Leave the button outside the zone |
| The strip jumps when paused | CSS `paused` and `playbackRate` used together | Only one of them drives |
| Blurred text during movement | The browser enlarges a small image of the text | Draw at the final size and reduce it at the start |
| A fixed element moves with the page | A parent has `transform` or `filter` | Take the element out of that parent |
| Hover flickers | The element moves away from the pointer | Detect hover on a still parent, move the child |
| It continues in the background | The loop is never stopped | Stop on leaving the screen and when the tab is hidden |
| It ignores reduced motion | Written in JavaScript | Read `matchMedia('(prefers-reduced-motion: reduce)')` there too, and listen for changes |
| With reduced motion everything jumps | `* { animation-duration: 0.01ms !important }` | Remove displacements one by one, keep fades of 120 to 180 ms |
| With reduced motion a text never appears, a figure stays at 0 | `animation: none` on something whose starting state is hidden and whose end exists only in the keyframes | Write the final state in the ordinary rule, and the hidden one in `from` |
| Still counted as moving with reduced motion | `scale: 1` written to cancel `scale: .97` | `scale: none` |

A repair is finished when the original steps no longer cause the fault, and quick repeated clicks do not cause another.

## It stutters: by how much?

```sh
node <skill folder>/scripts/film.mjs page.html --click "#open" --stutter 600 --playwright <folder>
```

The page's processor is made four times slower (`--cpu` changes it), because your computer hides what a phone shows. The click is a real one; `--press`, `--hover` and `--fill` work too, and without any action the opening of the page is measured. For 600 ms after it, the script counts the images the page did not have time to prepare, the longest wait, and the tasks of more than 50 ms. It gives the median of three runs.

- Choose a time a little longer than the movement, and **the same one after the repair**, with the same `--size` and `--cpu`. Otherwise the two numbers say nothing about each other.
- Read the three runs. A difference smaller than the gap between them is chance. Close what else is working on the computer, and measure again.
- One long task at the start points to the click itself: prepare the work earlier, or let one image pass before it. Images dropped all along point to what is recalculated on each one.
- A movement made of `transform` or `opacity` alone may stay smooth while the page is busy: the browser moves it apart. The number then speaks of the page, which answers late, not of the movement.
- **It does not imitate a weak graphics chip.** Large blurs, shadows and stacked layers can give a good number here and stutter on a phone. Only a real device answers that.

## A screen recording

Somebody saw the fault; you have only their film. Work on its own images, in a folder outside the project.

```sh
mkdir frames
ffmpeg -nostdin -i recording.mov -fps_mode passthrough frames/%05d.png
ffprobe -v error -select_streams v:0 -show_entries frame=best_effort_timestamp_time -of default=nw=1:nk=1 recording.mov > times.txt
```

`passthrough` keeps each image once, as it was recorded. Never give a rate (`-r`, `fps=`): a recording has an uneven one, and a regular choice can skip the only wrong image or repeat good ones. Line 74 of `times.txt` is the time of `frames/00074.png`. With an ffmpeg older than 5.1, write `-vsync 0` instead of `-fps_mode passthrough`.

1. **Follow one corner** of the thing that misbehaves, not the whole screen: a corner shows a shift of two pixels, a change of size and a flash. Open one image to read its position, then put forty crops on one sheet. `crop` takes width, height, left, top; leave room for the movement.

   ```sh
   ffmpeg -nostdin -y -start_number 41 -i frames/%05d.png -frames:v 1 -vf "crop=160:120:180:80,scale=240:-1:flags=neighbor,tile=8x5:padding=4" corner.png
   ```

   Images read from left to right, eight per row: the third of the second row is 41 + 8 + 2 = 51. Take the next forty until something is wrong.
2. **Open the images one by one** around it, at full size. Note the number and the time of the **first** wrong one, and what differs from the one before. What follows is often a consequence.
3. **Count from the action.** Find the image where the button reacts. Wrong on the very next one: the starting state. In the middle: something else took over, a timer or a second state. On the last: the two ends differ. Then look in the table above.
4. **After the repair, replay the same action**, recorded in the same way, on the same device if you can, and look at the same moment image by image. A fault of one image does not come every time: try ten times before saying it has gone. If you could never cause it yourself, say so.

