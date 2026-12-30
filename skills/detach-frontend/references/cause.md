# Finding the cause

> Read when you can see the problem but not where it comes from.

## See it happen

Reproduce it before you change anything. Note the screen size, the browser, the content and the exact steps. If you cannot trigger a bug, you cannot say it is fixed.

If it does not appear, look for what differs: longer content, an empty account, a slow network, the cache, the zoom level, the system font, a second visit.

## Follow it back

Start from the screen and go back one step at a time:

1. **What is displayed**: is the text or value in the page already wrong?
2. **What was calculated**: the CSS rule that applied, the value passed to the component.
3. **What was received**: the server response, the address, local storage.

Stop at the first step that is wrong while its input is right. Fix it there.

## Test one idea at a time

Word the idea so that it can fail: "if the title width is the cause, a short title removes the overflow". Try it. If you were wrong, undo the attempt before the next one.

After two fixes with no effect, stop fixing and go back to measuring. The cause is somewhere else, or the browser is showing an old version.

## Plasters

These often hide the symptom and leave the cause in place:

- a `setTimeout` to "give it time";
- an `!important`, or a `z-index` of 9999;
- `overflow: hidden` to hide what sticks out;
- an empty `catch`;
- a fallback value that hides missing data;
- a second state copied from the first.

If you still need one, say why in the code.

## Look for its siblings

Once you know the cause, search for other places that use the same code. A price function that is wrong on one page is also wrong in the basket and in the email.
