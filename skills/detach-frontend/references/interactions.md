# Interactions

> Read when a control responds badly to a mouse, a finger or a keyboard.

## Pick the right element

A link goes somewhere. A button does something. With `<a href>` and `<button type="button">`, the keyboard and screen readers already work. A clickable `<div>` means rebuilding all of it.

A button with no text needs a name: `aria-label="Close"`.

## Every state of a control

Rest, hover, press, keyboard focus, selected, unavailable, in progress. Check the combinations too: a hovered button while sending, an active tab with focus.

- Keep a visible outline with `:focus-visible`.
- Put hover effects inside `@media (hover: hover)`: on touch screens, hover can stay stuck after the tap.
- Information shown only on hover does not exist on a phone.
- Aim for 44 px on each side of a touch target. A larger target does not need a larger drawing.

## Opening and closing

The browser already offers three solutions:

- `<details>` to unfold an answer;
- the `popover` attribute for a menu or a hint;
- `<dialog>` with `showModal()` for a window that blocks the page.

`showModal()` puts the window above everything, makes the page behind it inactive and closes with Escape. You still need a close button, a title linked with `aria-labelledby`, and a decision about page scrolling.

For a window built by hand, rebuild all of that: focus moves in, focus returns to the original button, Escape, click outside, inactive page.

A panel near an edge must stay fully on screen. Try it in all four corners and with the phone keyboard open.

### Closing with text inside

A click outside must not close a window that holds typed text: one slip and the work is gone. By default a `<dialog>` opened with `showModal()` ignores outside clicks. `closedby="any"`, `popover` and most hand-written versions do not. Once something is typed, stay open or ask first.

- With a hand-written `click` on the background, selecting text in a field and letting go outside also closes the window. Check where the press **started**.
- Escape too: cancel the `cancel` event and ask. Chrome closes anyway when Escape is pressed again and again, so keep a draft as well. See [Forms](forms.md).

## When something disappears

Delete a row, dismiss a message, hide a panel: if it held the focus, the focus falls to `body`. A screen reader loses its place, and keys handled inside the list stop answering. Move the focus yourself, straight after the change:

| What went | Where to go |
| --- | --- |
| A row | The same button in the next row, else the previous one, else the list's title |
| A message | The control that caused it, or what follows |
| A window whose opening button is gone | The same rule as for the row: the browser has nowhere to return |
| The whole page, inside an app | The new page's title, and change the tab title |

A title accepts focus from a script only with `tabindex="-1"`. If the focus was elsewhere, leave it alone.

## Areas that scroll

A box that scrolls and contains nothing focusable, such as a wide table or a block of code, may be out of reach without a mouse. Give it `tabindex="0"`, `role="region"` and an `aria-label`: the arrows then scroll it, and a screen reader says what it is. [Chrome does the first part by itself since version 132](https://developer.chrome.com/blog/keyboard-focusable-scrollers); do not count on every browser. If the box fits without scrolling, it does not need the extra stop.

## Messages that come and go

- A message with an action (Undo, Retry) does not leave on a timer, unless the same action stays available elsewhere. Some people read slowly, or need several keys to get there.
- A save that fails by itself in the background leaves a mark that stays until a save succeeds: "Not saved", next to the content, with Retry. A message that fades lets people close the page believing it is safe.
- "Saved" may fade: nothing is lost if nobody sees it.

## Try

The whole journey without a mouse, a tap, ten quick openings, closing halfway through. Delete the first row, the last and the only one, reading `document.activeElement` each time.
