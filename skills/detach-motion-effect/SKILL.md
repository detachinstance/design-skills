---
name: detach-motion-effect
description: "Give interface actions a quick, clear, natural response in code: buttons, menus, dialogs, page changes, lists, numbers, drag, scroll effects. Use to add a transition, make an animation feel better, or repair one that stutters, flashes, jumps or gets stuck. Not for static layout, for a finished drawing or set of icons that should act out what it shows (detach-icon), or for movement that needs filmed or generated video. — FR : Donner aux gestes d’une interface une réponse rapide et naturelle : bouton, menu, fenêtre, changement de page, liste, glisser, défilement ; ajouter une transition ou réparer une animation saccadée, qui clignote ou se bloque."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.5.1"
---

# Detach-motion-effect

Movement in an interface answers a question: did it work, where did it go, what is this connected to? If there is no question, there is nothing to animate.

Answer in the user's language. This skill decides how things move. The layout belongs to the design of the page, and scenes that must be filmed or generated belong to a video skill.

## 1. Decide whether it moves

| How often | What to do |
| --- | --- |
| Hundreds of times a day, or from the keyboard | No movement, or a change of colour |
| Several times a day | Very short, small |
| From time to time: a dialog, a panel | Clear and brief |
| Once, or rarely: a welcome, a success | Room for character |

When the user asks for "more life", choose one or two moments that deserve it. Twenty equal effects cancel each other out.

Look at what the project has: its curves, its library, its reduced-motion rules. Continue in the same voice.

## 2. Describe it before coding

Write one line: *trigger → what moves, from where to where → what it tells → what happens if it is interrupted*.

"Click on the photo → the photo itself grows from its place in the grid to the centre → it is the same photo → Escape halfway brings it back from where it is."

If you cannot fill in the last part, the animation is not designed yet. Do this for yourself; do not leave a plan file in the project.

If several things move together, or a gesture or the scroll drives the movement, read [Principles](references/principles.md) first.

## 3. Choose the simplest technique

1. **CSS `transition`** for two states. It turns around by itself when interrupted.
2. **CSS `@keyframes`** for a fixed sequence that nobody interrupts.
3. **View transitions**, or measuring before and after, when an element changes place or container.
4. **`element.animate()`** when values are known only at that moment.
5. **A small loop with physics** for a gesture that is thrown or pulled.
6. **A library already in the project** if it has one: [Other tools](references/stacks.md). Do not add one for a menu.

Most pages stop at 1 and 2. If a function is missing, take that one from the [kit](references/kit.md), not the whole file.

Starting points, to adjust by eye:

| Movement | Time | Curve |
| --- | --- | --- |
| Press | 80 to 110 ms | `ease-out` |
| Menu, tooltip | 140 to 200 ms | `cubic-bezier(.2, .8, .2, 1)` |
| Dialog, panel | 200 to 320 ms | `cubic-bezier(.2, .8, .2, 1)` |
| Large picture | 500 to 900 ms | `cubic-bezier(.16, 1, .3, 1)` |
| Leaving | About two thirds of the entrance | `cubic-bezier(.4, 0, 1, .6)`, or a simple fade |
| Constant progress | As long as it lasts | `linear` |

One curve to come and one to go for the whole page; vary the time. A spring starts slowly: keep it for something thrown, or something small that may bounce. `node <skill folder>/scripts/spring.mjs --help` calculates one for CSS and nine other tools. If a movement is right but feels wrong, read [Feel](references/feel.md).

## 4. Take the recipe

Read the section you need, not the whole page. [Recipes](references/recipes.md) lists every situation and explains the shared names.

| The person… | Read |
| --- | --- |
| presses, switches, ticks, likes, copies, sends, confirms | [A control](references/touch.md) |
| opens and closes a menu, dialog, drawer, fold, search, message | [Open and close](references/open.md) |
| changes tab, step or page, sorts, filters, enlarges a card | [The same thing, elsewhere](references/same-thing.md) |
| arrives on a page, waits for content whose shape is known, finds nothing | [Arrival](references/arrive.md) |
| waits for an answer, with no end in sight, or uses an icon that should act | [Weight](references/weight.md) |
| reads a number, a chart, a word that changes | [Values and words](references/values.md) |
| scrolls through a story | [With the page](references/scroll.md) |
| drags, throws, pinches, pulls, compares two pictures | [By hand](references/hand.md) |
| moves the pointer over something expressive | [Around the content](references/around.md) |
| has succeeded, or loves something | [Rewards](references/reward.md) |
| talks to a model | [Conversation](references/conversation.md) |
| crosses several states in one movement | [One continuous shot](references/one-shot.md) |

## 5. Hold these seven rules

1. **The result does not wait.** The action happens at once; the movement accompanies it.
2. **It can be interrupted.** A second click goes back from the current position. No fixed timer decides that a panel is closed.
3. **Nothing is deformed.** Text, photos and rounded corners keep their proportions while growing. A frame that changes shape is cut with `clip-path`, not squeezed, and a sidebar slides under its edge.
4. **Content already visible does not disappear in order to appear.** Hide before the first display, or do not hide. Between two pictures there is never an empty moment.
5. **Invisible means unreachable.** What has left cannot be clicked, focused or read.
6. **Focus follows.** It enters the dialog and returns to the button that opened it. Escape closes, the page behind does not scroll. Safari does not focus a button on click: keep the button in a variable instead of reading `document.activeElement`.
7. **Reduced motion is a version, not a switch.** Remove movement, keep a short fade and all information. A rule that shortens every animation to 0.01 ms removes the fades and keeps the jumps.

## 6. Look at it slowly

```sh
node <skill folder>/scripts/film.mjs page.html --audit --out audit.png --playwright <folder>
node <skill folder>/scripts/film.mjs page.html --click "#open" --playwright <folder>
```

The first command finds the menus, dialogs, tabs and folds, tries each one quickly and slowly, and follows the focus. Run it again with `--size 390x844`. The second one slows a single action and saves its images on one sheet. `--rapid`, `--scroll` and `--timeline` film quick clicks, a scroll section with its return, and real time. `--stutter 600` counts the dropped images on a slower processor, before and after a repair. Both scripts require Node.js 20; the film also needs Playwright. Details and the meaning of each remark: [Look slowly](references/check.md).

Open the sheet and look for: a white edge, squeezed text, a jump on the first or last image, two copies of the same thing, a moment of emptiness.

Correct every ✗. Read the other remarks: some describe a choice. Do not remove a good movement to please a number.

Then use it at normal speed: ten quick clicks, a reversal halfway, the keyboard, a phone. The sheet shows faults. Only the hand can tell whether it feels right.

If something is wrong, or the user sends a screen recording of a fault, read [Repairs](references/repairs.md).

## 7. Hand over

Say what moves and why, the durations kept, what was tested (browser, size, reduced motion), and what was not felt on a real device.
