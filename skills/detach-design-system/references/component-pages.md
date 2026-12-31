# Writing the page of a component

> Read when the user wants pages for components, or when `described`, `options`, `pages` or `lookup` lost points.

A person who hesitates asks a colleague. An agent takes the page literally, and invents what is missing. The same page serves both, if it writes down what the team knows by heart.

## Where to begin

From the script's answer, keep the lines `described`, `options` and `usage`, and the faults of the components concerned. Examine only these components and their neighbours, with the questions of [Examining](examining.md) that apply. No `judged.json`, no score, unless the user asks.

Not with all components. Take those that are confused with a neighbour (dialog and side panel, badge and tag, button and link), then the most used. Fill what is missing before moving anything to a new format.

Put the pages where the project already has its documentation. If there is none, a comment above the component and above each option is enough to start: editors, documentation tools and agents all read it. Comments change source files: do it if the request covers the documentation in general, and say so.

## What a page holds, in this order

1. **What it is**, in one sentence that would be false for its neighbour.
2. **When to use it, and when not to.** For each "not", name what to use instead. If only one part gets written, write this one: a list of options without it makes people use the component more, in the wrong places too.
3. **Rules.** Begin each with *Must*, *Must not*, *Should* or *Should not*. "Avoid", "sparingly" and "where possible" leave the reader to guess whether it is a law or a taste.
4. **What cannot be combined**, with the replacement.
5. **Keyboard and screen reader**: each key and its effect, where the focus goes when it opens and closes, what is announced. "Accessible" alone tells nothing.
6. **One or two examples** taken from the product, with real words in them.
7. **Options**: name, values, value by default, effect. Produced from the code if the project has a tool for it, because a table copied by hand soon lies. Otherwise the comments in the code, and no table.

```md
# Side panel

Shows content beside the page, which stays usable.

## When to use it
- To consult something while continuing: a basket, filters, the details of a row.

## When not to
- A decision that must stop everything: use Dialog.
- One sentence of explanation: use Tooltip.

## Rules
- Must: have a title, also given to `aria-labelledby`.
- Must not: open a second panel on top. Replace the content of the first.
- Should: stay closed when the page opens.

## Keyboard
Escape closes it, and the focus returns to the button that opened it. Tab goes on to the page: the focus is not kept inside.
```

When two components are confused, put their options side by side at the top of the page: `variant` here and `kind` there is often the real cause.

A component library alone has no product to take examples from. Write a plausible one, and tell the user which names and addresses are invented.

## A component inside another

A date field contains a button, a calendar and a message. Ask of each part: does it also live elsewhere?

- **Yes, like the button.** On the page of the parent, write only what the parent passes to it: which variant, which label, which event. Then link to its page. Its own options copied here would be a second version, soon out of date, and the reader would not know which one to believe.
- **No, it exists only inside the parent, like the calendar.** Describe it fully here, with its options and its keys, since no other page will. Say that it is not used alone.

If the parent hides an option that people look for, say so: "The size of the button cannot be changed here."

## What to leave out

The history of decisions, the list of known faults (unless one changes how the component must be used today, such as a disabled link that still opens), the praise, what every developer knows, and the same rule on ten pages. A long page costs an agent as much as a useful one, and hides the rule that mattered. What holds for the whole system (brand, spacing, accessibility) has its own page, once.

## Do not invent the rules

Read the code, the places where the component is used, and the existing pages. Then make three groups:

- **seen in the code**: options, keys, values. Write them;
- **seen in use**, always the same way: propose the rule, with two places that show it;
- **unknown**: ask the user, in one list, and leave the rule out of the page meanwhile. When two components do the same job, only they know which one stays.

If an existing page promises what the code does not have, write what the code does today and ask whether the promise should be built. If the code and the design file disagree, say so and stop there: documenting either one would settle the question by accident. Write two pages, show them, and wait for the answer before the others.

## Lead agents to the pages

A page nobody opens helps nobody. If no instruction file names the documentation, propose the few lines for `AGENTS.md` described in [Repairing](repairing.md), with the place of these pages. Create the file only with the user's agreement.

## The message

In this order: what was written and where; what remains to be guessed; the faults of the code that no page can repair, without repairing them; the questions.

## Check

Run the script: `usage` compares the examples with the options that exist, and `options` finds those without a word. Then ask the [eight questions](examining.md#lookup-can-an-agent-find-its-way) again.
