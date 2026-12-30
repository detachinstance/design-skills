# Scroll stories

> Read for a landing, brand, launch or exhibition page. Not for documents, articles, tools or back offices.

On top of the three movements of [Motion](motion.md), such a page has sections that arrive in a way that suits **their** content, and at least one passage where the lead really changes **with** the scroll: it grows, opens, transforms, is crossed, or hands its shape to the next. A dot along a line, or steps lighting up, is a detail and not that passage.

## Follow, or play

A movement that **follows** the finger stops and reverses with it. Use it for depth, long shots, and objects that turn or come apart. A movement that **plays on arrival** runs by itself once, and stays in place when people come back. Use it for cards, numbers and titles. Replaying is only for a pure showcase, and only once the section has completely left the screen.

## Write the plan first

In the design note, before any code. For example:

> 0–120 vh. The name of the workshop fills the screen, then shrinks into the menu. The bench is already rising behind it.
> 120–320 vh. The lamp comes apart: shade up, socket still, cable down. Three rests, one sentence at each.
> Then sections that play on arrival. Prices drop like labels on a table.

Give the reason for each technique, the lead, the direction, and when text appears. If you studied similar pages, note what each of their passages moves. Enlarging the first screen is not compulsory.

## Four passages to choose from

**The long shot** suits a product with a real process. One camera movement goes closer for a detail, further for the whole, around, through. One lead goes through it all, taken from what the product handles. One per page at most, with a way to skip a long one. If only floating shapes come to mind, choose the next passage instead.

**The door between chapters** suits almost any page. A circle opens onto the next section, an image is crossed to reach another, the ground changes colour as you read, a sentence lights up word by word. Each once per page.

**The name that becomes the logo** suits a short name with beautiful letters. It fills the first screen alone, edge to edge, on one line on phones too, with no second logo in the menu. Over 60 to 100 vh it shrinks to the exact place and size of the menu logo, measured there, and grows back on return. Move it with a transform, never with its font size, from an SVG or a size computed from the width. The next section is already coming in. Do not add an opening with depth to it. With reduced motion, the name stays and the logo is in the menu from the start.

**The opening with depth** suits a picture that already has a foreground and a background. Hold it for one or two windows of scroll, one on a phone, with at least two layers, the furthest being the slowest. Compare the first and last images side by side: if the change is not obvious at a glance, it looks like ordinary scrolling. Go further or give it up. A large title is an image and may move. The last frame prepares the next section: the image takes its new place, or the title becomes its background.

In all of them, text appears while the picture rests. Text to read, buttons and forms never move at another speed than the page.

## How sections arrive

Ask what the thing would do in the hand.

- **It has weight.** A card, an object or a price falls, settles, and draws the next one along. Metal and mechanisms are short and firm, with one tiny recoil at most. Paper and cloth come quickly, slow down a little askew, then straighten.
- **It is drawn.** A list or a series of dates unfolds in reading order, the line first and the points after. A chart or a route follows its data, and its end point swells slightly. A figure rolls to its value, large digits stopping first, starting near it if zero means nothing.
- **It is revealed.** A photograph is uncovered from its subject while it goes from 1.08 to 1. A large title rises line by line or word by word from behind an edge, letters drawing closer.

Design the important sections one by one and keep the ordinary ones discreet. Take the springs from [Motion](motion.md). Lead first, followers close behind, and everything in place within a second.

## The scroll belongs to the user

Each frame depends only on the position: going back, reloading in the middle and jumping to an anchor all show the right image. No full-screen steps, except for a small showcase or a portfolio cover. Smooth scrolling only evens out the wheel. It is not an animation, and has no place in a tool, a form or a long document.

With reduced motion, nothing is held and nothing is enlarged. Each important image follows in order as an ordinary section. On a phone, passages are shorter and smaller, but the chosen ones remain.

## Technique

Use the project's motion library. Without one, take GSAP with ScrollTrigger (`scrub` to follow, `once` to play once, `pin` to hold), SplitText and Flip. The library and its plugins are free: check the current licence. CSS `animation-timeline` can handle a simple passage where the browsers concerned support it.

For a single page without a library, or offline, one small function is enough. The section is tall, its content is `position: sticky`, and every value comes from the same number:

```js
const passage = (section, draw) => {
  let asked = 0
  const update = () => { asked = 0; const r = section.getBoundingClientRect(); draw(Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))) }
  const ask = () => { asked ||= requestAnimationFrame(update) }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); update()
}
```

`draw` only sets transforms and opacity, from 0 to 1. Beyond two passages, take the library: rests, overlaps and cleaning up are its job.

With Lenis for smooth scrolling, let GSAP's clock drive it and tell ScrollTrigger at each scroll, following its documentation. Two clocks make the image tremble. Separate normal and reduced motion with `gsap.matchMedia()`. Animate transforms, opacity and filters. The outer height of a held section is the distance of its passage. For a page that must work offline, keep a fixed version of the library beside it.

If the effect needs a film, such as a figure turning or a product coming apart, ask the user for the film or the frames. The `detach-motion` skill prepares them, if installed. Do in code what code can do.

## Check

Scroll to the end and back. Reload in the middle. Look at the phone, then at reduced motion.

```sh
node <skill>/scripts/shoot.mjs page.html --sizes desktop,phone --scroll 0,15%,30%,50%,75%,100% --sheet
node <skill>/scripts/shoot.mjs page.html --sizes desktop --frames 10 --do "scroll 700; wait 400; scroll 700; wait 400; scroll 700"
node <skill>/scripts/shoot.mjs page.html --sizes desktop:full --reduced-motion
```
