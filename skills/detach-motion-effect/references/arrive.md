# Content arrives

> Read for a first screen, a loading, a picture, a result, an empty screen. For answers written by a model, read [Conversation](conversation.md); for things met while scrolling, [With the page](scroll.md).

The person has come for the content. Movement may show where to look first, or cover a wait. It may never add one.

## What to choose

| People are… | Then |
| --- | --- |
| discovering a public page | A first screen in three beats, once |
| waiting less than 150 ms | Nothing at all |
| waiting, and the shape of the result is known | A placeholder of exactly that shape |
| waiting for one picture | An empty frame of the final size, then the picture opens |
| back in a tool they open every morning | Everything is simply there |
| facing an empty result | One quiet fade, then silence |

## They are waiting

### A placeholder gives way

```css
.slot { display: grid; } .slot > * { grid-area: 1/1; }
.slot > .ghost { animation: breathe 1.1s ease-in-out infinite alternate; transition: opacity .14s; }
.slot.ready > .ghost { animation: none; opacity: 0; visibility: hidden; transition: opacity .14s, visibility 0s .14s; }
.slot > .real { opacity: 0; transition: opacity .22s var(--arrive); } .slot.ready > .real { opacity: 1; }
@keyframes breathe { from { opacity: .55 } }
@media (prefers-reduced-motion: reduce) { .slot > .ghost { animation: none } }
```

It breathes between 55 and 100 % in about 1.1 s. Once the data is here, it stops and leaves in 140 ms, and the content fades in over 220, moving by 4 px at most: people have waited enough. Shown at all, it stays 300 ms, otherwise it blinks. Put `aria-busy` on the zone. **Calm:** it does not breathe. **Avoid** 80 px of placeholder for 140 px of content, and a breathing that continues unseen for ever.

### A picture

```js
for (const img of document.querySelectorAll('img.reveal')) {
  const seen = () => img.classList.add('ready')
  if (img.complete) seen()                         // from the cache: no wait
  else img.decode().then(seen, seen)               // also on error: the alternative text must be readable
}
```
```css
img.reveal { transition: opacity .36s, scale .7s var(--slow-settle); }
.js img.reveal:not(.ready) { opacity: 0; scale: 1.04; }                /* .js is set in <head>: hide only when scripts run */
@media (prefers-reduced-motion: reduce) { img.reveal { scale: none !important; } }
```

The frame has its size from the start (`aspect-ratio`, or `width` and `height`), so the text below does not jump. Once decoded, the picture fades in over 360 ms and settles from 1.04 to 1 in 700. To open in one direction, animate the frame from `inset(0 100% 0 0)` to `inset(0)` while the picture settles from 1.06. **Calm:** the fade alone. **Avoid** 1.25, which feels like a camera thrown backwards, and an animation that ends before the picture is there.

### Nothing to show

Picture and sentence fade in over 240 ms from 6 px, the useful button 50 ms later, then rest. If results arrive meanwhile, they replace it at once. A magnifier that floats for ever, or a joyful bounce to announce nothing, tires people.

## They are discovering: the first screen

Beat one is the main subject, beat two the sentence at 60 ms, beat three the button at 120. Each rises by 8 to 12 px over 420 ms; the picture is still by 600 ms, 800 at the very latest. The menu bar takes no part.

```css
.hero > * { animation: come .42s var(--slow-settle) backwards; animation-delay: calc(60ms * (sibling-index() - 1)); }
.hero > :nth-child(2) { animation-delay: 60ms } .hero > :nth-child(3) { animation-delay: 120ms }   /* where sibling-index() is unknown */
@keyframes come { from { opacity: 0; translate: 0 10px } }
@media (prefers-reduced-motion: reduce) { .hero > * { animation-name: none } }
```

This lives in the CSS sent with the page. A script would show the text, hide it, and show it again. `backwards` holds the starting state during the delay and leaves nothing behind.

Play it once, not at each return inside the site: with a client router, add the class on a real load only, or leave a mark in `sessionStorage` read in `<head>`. The button works during its own entrance. The largest element must not wait: search engines time it. **Calm:** all is there. **Avoid** twelve elements queueing for two seconds, and a page that stays empty when the script fails.

### Its title

Two ways, for two to four lines at most, one title per page, never a paragraph, a list or an answer in a chat.

- **By lines.** Each rises by its own height behind an edge, 400 to 600 ms, 60 ms apart.
- **By words or short groups.** 8 px, a 3 px blur that clears, 360 ms each, 45 ms apart, all within 600. Same script without the grouping by line.

```js
// Lines depend on the width: find them after the fonts have arrived.
await document.fonts.ready
const text = title.textContent
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
const words = title.textContent.trim().split(/\s+/).map((w) => Object.assign(document.createElement('span'), { textContent: w + ' ' }))
title.replaceChildren(...words)
const lines = Map.groupBy(words, (w) => w.offsetTop)
title.replaceChildren(...[...lines.values()].map((ws) => { const l = document.createElement('span'); l.className = 'line'; l.innerHTML = '<span></span>'; l.firstChild.textContent = ws.map((w) => w.textContent).join('').trim() + ' '; return l }))
Promise.allSettled(title.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => { title.textContent = text })   // a new width wraps normally
}
```
```css
.line { display: block; overflow: clip; overflow-clip-margin: .15em; }
.line > span { display: block; animation: rise .5s var(--slow-settle) backwards; }
.line:nth-child(2) > span { animation-delay: 60ms } .line:nth-child(3) > span { animation-delay: 120ms } .line:nth-child(n+4) > span { animation-delay: 180ms }
@keyframes rise { from { translate: 0 110% } }
```

If you choose the breaks yourself, write the lines in the HTML and forget the script. It keeps plain text only: links and emphasis need the hand-made version. If the fonts arrive late, the title is seen, then rises: preload its font, or skip the effect. **Calm:** do not split. **Avoid** one `<span>` per letter: screen readers may spell it, copying breaks, spacing changes. The clip margin saves accents and the tails of g and p.

## Check

`film.mjs page.html --frames 16` without an action films the loading. In the first two images, no text is seen, disappears and returns. Then block the script: everything can still be read.
