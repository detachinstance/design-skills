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

## Try

The whole journey without a mouse, a tap, ten quick openings, closing halfway through.
