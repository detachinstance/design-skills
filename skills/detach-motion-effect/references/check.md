# Look slowly, then judge

> Read before using `scripts/film.mjs` for more than one click, or when you need to understand one of its remarks.

It needs Node.js 20 and Playwright (`--playwright <folder>` if it is not in the project). It opens the page in a new browser each time and blocks every request that would change data. It looks for accidents, not for taste: it says nothing about your curves.

## Which film to take

| Your question | Command |
| --- | --- |
| Is anything broken on this page? | `film.mjs page.html --audit`, then again with `--size 390x844` |
| How does this one movement look? | `film.mjs page.html --click "#open"`; repeat `--click`, `--press Escape`, `--hover`, `--fill "#q=text"` for a sequence, the last action is filmed eight times slower (`--slow`). `--crop ".card"` keeps one element, for something small |
| And the first display? | No action: `film.mjs page.html --frames 16` |
| Does it survive an impatient hand? | `--rapid ".toggle"`: five clicks, 70 ms apart |
| Is this section really a function of the scroll? | `--scroll ".story"`: eleven images from 0 to 100 %, back at 50 %, then a direct arrival at 50 %. The three pictures of the middle must agree |
| It stutters: by how much, and is the repair better? | `--click "#open" --stutter 600`: dropped images and long tasks on a slower processor. [How to read it](repairs.md#it-stutters-by-how-much) |
| What do people see who asked for less movement? | Add `--reduced` to any of these films except `--audit` and `--stutter`. Compare the two sheets: nothing that the first one tells may be missing from the second |
| What happens in real time? | `--timeline 2000@".strip"`: loops, timers, scripts, cropped on one element |

`--out` names the sheet, `--json` gives the result to another program. The script ends with 0, with 1 if there is a problem (✗), or 2 if it could not run. A remark with a dot does not change the exit code: read it, it may be intended.

`--audit` finds buttons that open something, tabs and folds by their attributes and names, and tries each on a fresh page. It skips "Log out", and tries two of a kind when many buttons look the same. Write proper HTML (`aria-expanded`, `aria-controls`, `role="tab"`, `popovertarget`) and it finds everything; people with a screen reader will too. It lists under "Not tried" the ordinary buttons and the sliders it has seen: use `--click` for the first, your hand and the arrow keys for the second.

## Remarks that need a word

- **is closed but blocks clicks / can be reached with Tab.** Transparent is not absent. `visibility: hidden` at the end, or `inert`.
- **opened again during its exit, it ends closed.** The end of the first exit hides the second opening. Cancel it, or let CSS handle both.
- **a timer hides it before its exit has ended.** Seen by slowing only the animations. On your machine both last 200 ms; on a loaded phone the timer wins.
- **the focus does not return to its button.** Keep the button in a variable when opening.
- **was visible, disappears and returns.** The starting state came too late. It belongs in the first CSS.
- **stretches its content.** The two axes have different scales on something that holds text or a picture. `travel()` or `clip-path`.
- **grows from almost nothing.** From .95 it comes from nearby; from 0 it comes from nowhere.
- **is not the same picture when arriving directly at 50 %.** The section remembers something. Calculate all of it from the position.
- **cannot be done with reduced motion.** An action that works in the normal version finds nothing to click in the other. A rule has probably hidden the element together with its movement.
- **is visible normally and missing with reduced motion.** A text, a picture with a name or a button that people lose, at rest or after the action. Decoration marked `aria-hidden` and a pause button may go. A text that changes by itself can be named wrongly.
- **goes past its edge and uncovers the page behind.** The spring carries a docked panel too far. Use a curve without overshoot, or extend its background beyond the edge.
- **recalculates the page.** Acceptable for a small fold, not for a table or a large frame.
- **opens with no transition.** Often right: a palette used all day needs none.

## Read the sheet

Go through it with three questions. **Where does it come from?** The first image after the click must already differ and point to the thing that was touched. **Is the middle clean?** Look for a white edge, squeezed letters, two copies, an empty instant. **Does it end?** The last two images are identical.

## What it cannot see

Canvas and script loops give no list of animations, only images. An `iframe` is a page of its own: film its address. Style sheets from another origin cannot be read. Images come from a fast computer without a finger, so speed on a phone, the feel of a throw and the tenth repetition remain yours. Say so when you hand over.
