# Icons that move

> Read to make an approved icon act once when somebody points at it, reaches it with the keyboard or presses it.

The still drawing remains the reference. Movement is added to it; it does not redraw it, and it ends on exactly the same picture.

## Contents

[Should it move?](#should-it-move) · [The gesture](#the-gesture) · [Split the drawing](#split-the-drawing) · [Write the movement](#write-the-movement) · [Start, repeat, stop](#start-repeat-stop) · [In the page](#in-the-page) · [Check](#check) · [Deliver](#deliver)

## Should it move?

- **Size.** What moves must cover several pixels, not only the icon as a whole. A needle one twentieth of the icon wide is one pixel at 24 px: nobody sees it turn. For a small size, move a large part or the whole object, or leave the icon still. Look at the real size before promising anything.
- **How often it is seen.** A few large icons may act. A dense menu used all day may not: every pass of the pointer would set it off.
- **Meaning.** The still icon already says everything. If it needs its movement to be understood, correct the drawing first.
- **Ground.** On a ground the colour of its outline, an icon loses its contour, and parts that move apart look like loose pieces. Watch it on each real ground.

If only one of these is doubtful, say it and show the result at real size. If the part is too small, propose another gesture rather than enlarging the drawing.

## The gesture

The icon does once what the object does in life: a lid closes, a bell swings. Four questions give the values.

1. **What holds it?** A hinge, a nail, the ground. This point does not move; it is the centre of rotation.
2. **What starts it?** What is thrown leaves fast and slows down. What falls speeds up.
3. **What does it meet?** On the image of the contact, something else answers: the base shakes, the handle sinks. Without an answer, the object has no weight.
4. **How does it settle?** What hangs swings less and less, at a steady beat. What is heavy stops almost at once.

Choose a gesture the drawing already allows: a rigid part with a visible hold. One movement tells the story; the rest follows from it. A logo or a word printed on the object moves with it and is never bent, stretched or animated alone.

## Split the drawing

Work on a copy. Every point you add must be hidden at rest under something of the same colour, otherwise the still picture has changed.

**Clean stroked icon.** The parts are usually separate already.

1. Put each moving part in its own `<g>`.
2. Look for lines that stop where another part begins. Once the part moves, that end is bare. Continue the line under its neighbour only if the neighbour is filled and drawn above it. In an icon without fill nothing can hide: choose a gesture that keeps the ends together, turning around the point where they meet.
3. A filled part hides what passes behind it, a hollow one does not. Give a hollow part a fill only if the ground never changes.

**Traced drawing, or one single outline.** Here the split is the real work; count more time for it than for the movement.

1. List the paths, and show each in a false colour with a grid. One large dark path usually joins all the parts.
2. List the points of that path. Cut it at existing points and reuse its own curves. Never trace the shape again, and avoid masks: both leave hairlines at the joints.
3. Close each piece with a stretch hidden under its neighbour, then complete what the moving part was covering, in the same line width and colours.
4. Order the layers as in life: the arm behind the plate that holds it, the cap above the needle.
5. Tracing often leaves a light shape under the dark one. Keep it along the visible edges, so that the pixels match, and pull it back along the hidden cuts, otherwise a light thread shows there.

**Seen at an angle.** Something that turns on a tilted face must stay in it. Take the ratio, height over width, of an ellipse drawn on that face: `<g transform="translate(cx cy) scale(1 ratio)">`, inside it the group that rotates, inside that `<g transform="scale(1 1/ratio) translate(-cx -cy)">` with 1/ratio worked out.

## Write the movement

A complete file. The bell is an example: keep the structure, not its values.

```svg
<svg xmlns="http://www.w3.org/2000/svg" class="ic-bell" viewBox="0 0 48 48" role="img" aria-label="Bell" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
<style>
.ic-bell { overflow: visible }
@media (prefers-reduced-motion: no-preference) {
  .ic-bell-main, .ic-bell-tongue { transform-origin: 24px 8px }
  .ic-bell.go .ic-bell-main { animation: ic-bell-main 1s ease-in-out }
  .ic-bell.go .ic-bell-tongue { animation: ic-bell-tongue 1s ease-in-out }
}
@keyframes ic-bell-main { 0%, 100% { transform: rotate(0deg) } 18% { transform: rotate(16deg) } 42% { transform: rotate(-11deg) } 64% { transform: rotate(6deg) } 84% { transform: rotate(-2deg) } }
@keyframes ic-bell-tongue { 0%, 4%, 100% { transform: rotate(0deg) } 22% { transform: rotate(18deg) } 46% { transform: rotate(-13deg) } 68% { transform: rotate(7deg) } 87% { transform: rotate(-2deg) } }
</style>
<path class="ic-bell-tongue" d="M20 38a4 4 0 0 0 8 0"/>
<path class="ic-bell-main" d="M24 8c-7 0-11 5-11 12v7l-4 6h30l-4-6v-7c0-7-4-12-11-12z"/>
<script>(s => {
  const host = s.closest('button, a, [role=button]') || s, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let asked = 0;
  const go = e => {
    if (calm.matches) return;
    if (s.classList.contains('go')) { if (e.type === 'click') asked++; return }
    asked = e.type === 'click' ? 1 : 0;
    s.classList.add('go');
  };
  const end = e => {
    if (!e.target.matches('.ic-bell-main')) return;
    s.classList.remove('go');
    if (e.type === 'animationend') if (asked > 1) { asked = 1; s.getBoundingClientRect(); s.classList.add('go') }
  };
  if (host === s) s.setAttribute('tabindex', 0);
  host.addEventListener('pointerenter', go);
  host.addEventListener('click', go);
  host.addEventListener('focus', () => { if (host.matches(':focus-visible')) go({ type: 'focus' }) });
  s.addEventListener('animationend', end);
  s.addEventListener('animationcancel', end);
})(document.currentScript.ownerSVGElement)</script>
</svg>
```

- **First and last key images are the rest**, so the class can be removed without a jump. A wheel may end on a whole turn, or on any angle at which it looks the same.
- **One curve per stretch.** A fall and a rebound do not share a curve. Write `linear` for the whole animation, and give each key image the curve that leads to the next: `40% { transform: translateY(-7px); animation-timing-function: cubic-bezier(.5, 0, 1, .7) }` falls faster and faster.
- **A shake of the whole object** goes on a group around everything. The parts keep their own movement inside it.
- **Spokes, teeth, stripes**: between two images, turn by less than half the space from one to the next, otherwise they seem to turn backwards.
- **Same total time for every part**, and no `animation-delay`: a part that starts later waits inside its own key images. One end, one clean-up, on the part that the script names (`.ic-bell-main` here).
- **`transform-origin` in units of the `viewBox`**, not in percentages, which refer to the whole frame. A group already placed by a `transform` attribute loses its place under a CSS `transform`: animate a group around it.
- **Contact**: calculate the angle or the distance from the drawing, then correct it on the film. The two parts share the same percentage at that instant.
- **Something that appears** (a print, a spark) does so on an image where it is entirely covered, or grows from nothing.
- **Length**: start around a second for an object with a rebound, half of that for a simple one. It is a reaction, not a scene.
- No blur, shadow or glow that the still icon does not have.

## Start, repeat, stop

- **Pointer, keyboard, click**: all three, on the button that holds the icon, so that the whole button reacts. A finger has no hover: its tap arrives as an entry and a click together, and must play once.
- **It finishes what it began.** Cutting when the pointer leaves makes the object jump back to its place.
- **A click during the movement** is a decision. The file above remembers one: the click that follows an entry by the pointer is already answered by the current movement; the next one plays it once more, from rest; further ones are not stored. Restarting at once would jump, and ignoring clicks without a word looks like a fault. If the click itself does something in the page, that happens immediately and never waits for the icon. If you choose to ignore clicks instead, say so when you deliver.
- **Reduced motion**: nothing moves, the icon stays complete.
- No loop. For a wait, an icon that acts is not a loader.

## In the page

- **Several icons, several copies.** Give each icon its own prefix for classes and `@keyframes`: a `<style>` inside an SVG applies to the whole page. Avoid `id`, because two copies would share it. If a gradient or a clip needs one, make it different in each copy.
- **Name.** `aria-label` on the button when it has no text, `aria-hidden="true"` on the SVG when a text sits beside it.
- **Space.** A gesture may leave the frame. Keep `overflow: visible` and leave the margin given by the checking script around the icon, in a parent that does not clip. Do not enlarge the `viewBox`: the icon would shrink beside its still neighbours.

How the file is placed decides what works. Tried in Chromium:

| Placed as | Script, pointer, click | What to do |
| --- | --- | --- |
| SVG written in the HTML of the page | Yes | The normal case |
| SVG inserted by a program (`innerHTML`, many frameworks), or a page that forbids inline scripts | No: the script never runs | Remove the `<script>`, and put the same lines in the page's own code, once for all icons |
| `<img src>` or a CSS background | No: scripts, hover and clicks do not reach the drawing | A second file, below |
| `<object>` | Yes, inside its own frame, but a click on it never reaches the button around it | Avoid it in a button |

**For `<img>`**, make a copy without `<script>` and with the class already there: `class="ic-bell go"`. It plays once when the image loads. To play it on hover, show the still file and let the page change `src` to this one, then back to the still one; if a browser does not start it again, change the end of the address (`bell-play.svg?2`). For reduced motion, let the page choose the still file rather than count on the style inside the image: Chromium obeys it when the setting comes from the system or the browser, but not when a test tool imitates it, and the other browsers were not tried. An image far down the page plays before anybody sees it: use `loading="lazy"`, or change `src` when it comes into view. A service that cleans SVG files may remove the style too: test there.

```html
<picture><source media="(prefers-reduced-motion: reduce)" srcset="bell.svg"><img src="bell-play.svg" alt="" width="48" height="48"></picture>
```

## Check

```sh
node <skill folder>/scripts/check-animated.mjs bell-animated.svg bell.svg --out film.png --playwright <folder>
node <skill folder>/scripts/check-animated.mjs bell-animated.svg bell.svg --out joint.png --crop "16 2 16 12" --playwright <folder>
```

It compares the rest and the end with the original, looks for jumps, clipping, an endless movement and reduced motion, tries repeated clicks, and measures the margin. It needs Node.js 20 and Playwright. ✗ must be corrected; · is for you to judge.

It cannot see an ugly film. So look:

1. **At the whole sheet**: is the gesture understood? On the image of the contact, do two things move?
2. **Close up, on every joint**, with `--crop`: light threads, ends in the air, bumps, a gap that opens. These faults do not show on the whole icon.
3. **At real size**, on each real ground, light and dark. State the smallest size at which the movement reads, which may be larger than for the still icon.
4. **At normal speed, by hand**: ten quick clicks, the Tab key, a phone.

If the script reports a difference at rest, look for the piece whose hidden stretch shows. An edge that differs by a fraction of a pixel is acceptable; a missing or added spot is not.

Without Playwright, open the file in a browser and slow it down in the animation panel. Say that the measurements were not made.

## Deliver

- The animated SVG, and the still original, unchanged, beside it: design tools such as Figma do not play the CSS of an SVG, and documents, e-mails and print need the still one.
- The copy for `<img>`, only if a page needs it.
- What starts it, how long it lasts, what a second click does, the margin to leave, the smallest useful size, and what was not tested.

`check-icons.mjs` reports the `<script>` of an animated icon: keep animated files in another folder and run it on the still ones.

Three finished examples with split tracings are in `assets/animated/`: `clapperboard.svg` (a hinge and a contact), `compass.svg` (a turn on a tilted face), `stamp.svg` (something revealed under the object).
