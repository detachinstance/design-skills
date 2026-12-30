# Loading a page

> Read when a page is slow to appear, jumps, or responds badly at first.

## Measure the right wait

"It's slow" covers three different complaints:

| The person says | Look at |
| --- | --- |
| "I can't see anything" | The delay before the main content (LCP) |
| "It moves when I try to click" | Layout shifts (CLS) |
| "I click and nothing happens" | The response to interactions (INP) |

Measure before and after under the same conditions: production build, slowed network and processor, empty cache. Repeat, because a single measurement varies too much. A fast development machine hides almost everything.

## The main content

- Put it in the HTML you send, so no script is needed to discover it.
- Do not set `loading="lazy"` on the image visible at the start. Keep it for those further down.
- Serve the image at the size it is displayed, in a modern compressed format.
- Do not hide it behind an entrance animation: visitors wait for the animation on top of the network.

## What makes the page jump

- Give images, videos and frames a `width` and `height`, or an `aspect-ratio`.
- Reserve space for a banner or block that arrives later, or lay it over the page.
- Limit fonts and weights. Choose a fallback font of similar width.

## Scripts

- Put `defer` or `type="module"` on scripts, so they stop blocking the reading of the HTML.
- Load an editor, a map or a 3D scene when the person gets near it.
- Split a long calculation to let clicks through.
- Weigh a new library against what it brings. A few lines or the browser may be enough.

## A failure at the start

If an outside service does not answer, the page must stay readable. Block its address in the browser tools and look at what is left.

A welcome animation must never be the only way in: let people skip it, and open the page anyway if a file is missing.
