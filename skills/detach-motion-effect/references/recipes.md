# Recipes: where to look

> Read to find the page for a situation. Then read only that section.

## Find the page by what the person is doing

| The person… | Page | Contains |
| --- | --- | --- |
| touches a control | [A control](touch.md) | press, switch, tick, like, icon with two states, theme, copy, send, receipt, refused field, hold, slider, buttons that share a line, permission |
| wants to see more, then less | [Open and close](open.md) | menu, select, hint, command palette, capsule, short message, dialog, drawer, fold, sidebar, search field, row of panels |
| follows something that changes place | [The same thing, elsewhere](same-thing.md) | tabs, tab bar, steps, numbered pages, form in steps, introduction, sorted or filtered list, fan, two faces, ring of cards, card to detail, video cover, page changes, return |
| waits without knowing how long, or sees an icon act | [Weight](weight.md) | bookmark or save, landing arrow, growing bars; rolling block, dominoes, pile, a loader from the subject of the page, the whole wait |
| waits for content | [Arrival](arrive.md) | first screen, title, picture, placeholder, empty state |
| reads a value or a word that changes | [Values and words](values.md) | number, chart, ring, animated gradient, live row, word that alternates, decoding letters, light along a word, endless strip |
| scrolls | [With the page](scroll.md) | reading line, sections that arrive or hold, tighter bar, one scene per gesture, row of cards, fading edge, larger middle card, depth, piled pages, held stage, sideways gallery, image sequence, lit sentence, giant name |
| drags, throws, pinches | [By hand](hand.md) | picked item, bottom panel, swiped row, strip, back from the edge, pile of cards, photo pulled away, before and after, pull to refresh, hold for a menu, zoom, board |
| moves the pointer, or does nothing | [Around the content](around.md) | leaning button, tilt, light, dock, picture beside a link, leaning phone, slow colours, grain, band of light |
| has succeeded | [Rewards](reward.md) | basket, sent message, soft landing, liquid, heart in two halves, rings on water, sun and moon, pen marks, pass of light, streak, stage, badge, paper, draw |
| talks to a model | [Conversation](conversation.md) | thinking, writing, tools, code, stopping, sources, asking again |
| crosses several states without a cut | [One continuous shot](one-shot.md) | search, upload, purchase by scrolling, list to full screen |

A media player is a mix: its button is an icon with two meanings; the track goes from 4 to 6 px and its knob from .7 to 1 on hover or focus; while the knob is held, no transition at all; times in fixed-width digits; the cover becomes the player. In a list, only the track being played is alive.

## Words used in all of them

- **Interrupted:** what happens if the person clicks again, presses Escape or turns back in the middle.
- **Calm:** the version for people who ask for reduced motion. No displacement, no scale, no loop. Fades of 120 to 180 ms and all information remain.
- **Avoid:** the fault seen most often.

`--arrive`, `--leave` and `--slow-settle` are in [Feel](feel.md). `--tick`, `--settle`, `--stage` and `--lively` are printed by `node scripts/spring.mjs --all`; where a recipe writes `.23s var(--tick)`, that is their natural time.

Code that starts with `import … from './motion.js'` uses the [kit](kit.md). Identifiers such as `button` or `list` stand for elements that you have selected yourself. Selectors, texts and colours are examples: use those of the project. `.visually-hidden` is the usual class for text that only screen readers receive: `position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap`.

## Left out on purpose

Letters that fall or turn in space, photos that melt or break into pixels, full-screen shaders that never stop. They are hard to read, look like a display fault in a working tool, or drain the battery. If the request is precisely that, warn once, then do it in one place with a still version.
