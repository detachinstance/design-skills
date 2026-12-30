# Tests

> Read to choose, write, repair or remove an interface test.

## What deserves a test

Ask: if this breaks on Friday evening, who will notice, and when? Start with what would do harm quietly: a price, a date, an access right, a sent form, erased data.

| To check | Simplest way |
| --- | --- |
| A calculation, a format, a rule with several cases | A function tested alone |
| A component that reacts | A test in a simulated page |
| Focus, scrolling, size, navigation | A real browser |
| A vital journey, such as signing up | An end-to-end test, in small numbers |
| Alignment, colour, movement | A compared screenshot, or a look |

A simulated page does not calculate layout: `getBoundingClientRect()` returns zeros there. A test about position must run in a browser.

## Write from the person's side

- Name the test after the promise: "keeps the text when the server does not answer".
- Search by role and visible name: `getByRole('button', { name: 'Send' })`. If you cannot find the element that way, a screen reader may have the same problem.
- Check what changes on screen, not internal state or the number of renders.
- Give each test one reason to fail.

## The bug first

For a fix, reproduce the bug in a test and see it fail for the right reason. Fix it. See it pass. A test written afterwards and never seen failing may always pass.

If in doubt, break the code on purpose for a minute: the test must notice.

## Stable tests

- Wait for a visible sign, never for a duration.
- Fix the time, the time zone, the language and random values.
- Give each test its own data and clean up after it. The order must not matter.
- Replace the network at the edge, with a response that looks like the real one, errors included. Replacing your own functions only tests the scenery.
- A test that fails one time in ten has a cause. Running it again until it passes hides that cause, and it is sometimes in the product.

## Compared screenshots

- Limit them to a few stable, important components.
- Fix the font, size, data and animations.
- Look at the difference before accepting a new reference. Updating everything at once also approves the faults.

For a large generated text, prefer two precise checks to a full copy nobody rereads.

## When a test gets in the way

Understand what it protects, then choose:

- the promise has changed: edit the test and say why;
- it describes the inside of the code: rewrite it from the person's side;
- another test covers the same risk: remove it;
- it is right: fix the code.

Never weaken it just to make it pass.

## Reporting

Run the tests close to the change first, then those the project asks for. Say which ones ran and their result. Mention any test you did not run, or that already failed before the change.
