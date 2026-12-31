# Examining what a script cannot judge

> Read for step 3 of a review, before writing `judged.json`.

## Method

Take the list of components from `--json` (`components`), and remove those that are not part of the product. Up to about fifteen, examine them all. Beyond, take the ten most used and five others, and write in the report which ones: the score then speaks about those only.

A finding needs a file, a line, a reason and a repair. If you cannot give the line, it is an impression: leave it out, or mention it in the message without counting it. A matter of taste is not a finding.

Judge an item as faulty only if you would ask for the correction in a review. Being different is not being wrong.

## `components`: do they agree with each other?

Item: one component. Put the options of all of them side by side in one table first. Contradictions appear there, not in the files.

- One idea, two words: `variant` and `kind`, `disabled` and `isDisabled`, `onClose` and `onDismiss`. Keep the most frequent, or the word of HTML. Count the component that must change, not both.
- One word, two ideas: `size="large"` here, a number of pixels there.
- Two components for one job, or a copy with a small change.
- An option that does nothing, or two that cancel each other. The script does not see it: follow each option to its effect.
- An option that lets any colour or class in, so the system no longer decides.

If there are no components, only CSS classes, take the families of classes: buttons, cards, fields. The questions are the same.

## `behaviour`: can everybody use them?

Item: one component people act on, or that announces something. Compare with the matching pattern of the [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/). If the native element does the job (`button`, `a`, `dialog`, `details`, `select`), the correct repair is usually to use it.

- Reached with Tab, and used with the expected keys: Enter and Space on a button, arrows in tabs or a menu, Escape for a dialog.
- A `div` or a `span` with a click and nothing else is a fault.
- Its name can be read: a cross alone needs a label, a field needs its `label`.
- Its state is announced: open, selected, invalid, busy.
- A dialog takes the focus, keeps it, and gives it back to the button that opened it.
- A disabled link still works unless its address is removed.
- The target measures at least 24 by 24 CSS px, or has room around it ([WCAG 2.2, 2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum)).

Start from the faults that `--rules wcag` prints for these components, and check each one. For the other questions, such as colour alone or text at 200 %, see [Accessibility rules](accessibility.md).

Try it in a browser if the project already starts, without sending a form. Otherwise read the code and write "read, not tried". What only a trial could show, such as the order of the focus, is then not examined.

## `pages`: is the documentation true and enough?

Item: one component entry or one page. Compare each example with the code: do the options exist, with these values? Could a newcomer choose between this component and its neighbour? Is there a copyable example, and a word about when not to use it? An entry that is wrong is worse than a short one. [Writing the page of a component](component-pages.md) says what a sufficient one holds.

The script has already compared the options written in the examples with those of the components (`usage`), for React, Vue, Svelte and Astro. Do not count the same fault twice: look at what it cannot see, such as a default value, a promise in a sentence, or the components it lists as not read.

If there is no documentation at all, the line is "not examined": the `described` line already counts the absence.

## `purpose`: do the names hold when the look changes?

Item: one group of names (texts, surfaces, actions, states, spaces, text sizes). Imagine a dark appearance, then another brand.

- `--blue-button` becomes false on the day it is green. `--action` does not.
- Two levels are useful when there are several brands: a palette that names colours, then roles that point to it. Components use the roles only. For one site with one look, one level is enough: do not ask for two.
- Brand and appearance are two choices. If "dark" and "brand B" share one switch, brand B can have no dark.

## `lookup`: can an agent find its way?

Item: one question. Write eight with the names of this project, one for each job, and note the right answer and its source before asking:

1. Which component for this need? (describe the need, without its name)
2. This one or its neighbour, in this situation?
3. What is the difference between two names that look alike?
4. Which options does this component have, with their values and defaults?
5. Which values does this option accept?
6. Which name for this colour, this space or this text?
7. Which keys work, and where does the focus go when it closes?
8. How do I make this? (something the system does not have: the right answer is that it does not exist, and what to do then)

Give all eight to an agent that has only the project. It answers each with the file that says so, or "not found", and changes nothing. Do the same with a second agent. A question is faulty if one of the answers is wrong, invented, without a source, or if the two differ on the facts. The place is the file that should have said it. Remove from the list a question that makes no sense here, such as keys in a project without components.

Two agents cost the user something: say so and ask first. With one only, or with none, write it in the report; with none, the line is "not examined", because you already know the project too well to answer yourself.

Keep the eight questions. After the repairs, ask the same ones to new agents: that is what shows whether the pages helped. With so few questions, a difference of one may be chance.

## Where will an agent have to invent?

This costs no point, and may be the most useful part of the report. An agent copies what it finds, and invents where there is nothing. Look for the needs the product already has, or will meet soon, without an answer in the system:

- colours of the series in a chart;
- error, warning, success, information;
- empty, loading, partial and refused screens;
- a field with its help and its error, a long form;
- tables and long lists on a phone;
- icons: which family, which sizes;
- layers: what passes above what;
- durations and curves of movements;
- how to import a component, and which file decides when two hold the same values;
- sending a form, a dangerous action, a link that is not available.

The script finds the first two when the files show them ("Gap:" under "Worth a look"). For each gap: the proof that the need exists, with a file; what is done there today; the smallest answer, often two names and one example. A need the product does not have is not a gap.

## The file

```json
{
  "components": {
    "examined": ["Tabs", "Drawer"],
    "findings": [
      {
        "item": "Drawer",
        "file": "src/Drawer.tsx",
        "line": 4,
        "reason": "The side is called position here and placement in the four other components",
        "repair": "Rename it placement, and keep position for one version with a warning"
      }
    ]
  },
  "behaviour": { "not_examined": "the project does not start on this computer" }
}
```

`examined` names everything you looked at, also what was fine. `item` is one of those names. A line that is absent counts as not examined. The script refuses the file if a place does not exist.

Write `reason` and `repair` without a final full stop, in the user's language: the script prints them as they are.
