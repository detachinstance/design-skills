# Changing existing code

> Read before touching existing code, to replace an old version, or to review someone's work.

## Before adding

Search the project for a component, a function or a variable that already does the job. Look at how nearby screens are built. Two ways of making the same button cost more than one imperfect button.

If a shared component has to change, open the screens that use it first.

## Replace for good

If the old version is a screen people use, record its links, fields and identifiers first: [Nothing lost in a redesign](nothing-lost.md).

When a new version takes over from an old one, remove the old one: code, styles, text, images, settings. Search the whole project for its name to be sure.

If both must live together for a while, write down what will allow the first to be removed.

## Reviewing

Read the purpose of the change, then follow one action from the click to the final screen. Look above all for the forgotten cases: the empty response, the refusal, the Back button.

For each problem, give:

- the file and line;
- the exact situation where it breaks;
- the consequence for the person;
- a short fix.

Start with the most serious. Separate a certain fault from a doubt, and a preference from both. If nothing breaks, say so.
