# Components

> Read to create, split, extend or merge components. The examples use React; the rules apply elsewhere.

## Is a component needed?

Extract a piece when at least one of these is true:

- it has a name the team already uses: "course card", "date picker";
- it has its own state or its own life cycle;
- it changes for different reasons than its parent;
- it is used elsewhere, today.

"The file is long" is not enough. A page that reads from top to bottom is easier to fix than eight files to open to follow one click.

Two pieces that look alike are not always the same component. Ask: if one changes, must the other change too? If not, keep both.

## Where to put it

- Next to its only user, while it has just one.
- In the feature's shared folder from the second.
- In the shared library once it knows nothing about the business: a button, not a "sign-up button".

A shared component does not import code that belongs to one page.

## What it receives

- Ask for little, and only what it needs: `title` and `date` instead of the whole server object, if that is all it shows.
- Name a variant after its role: `variant="danger"`, not `red`.
- Replace options that exclude each other with one. `small`, `medium` and `large` as three booleans allow eight combinations, four of them absurd.
- Accept content (`children`) before adding `leftText`, `icon`, `iconAfter`.
- Let useful native attributes through: `id`, `aria-*`, `disabled`, `type`.
- Give a safe default. For a button, `type="button"` avoids sending a form by accident.

When options multiply, the component is probably doing two jobs.

## Who controls its value

A field is controlled by its parent, with `value` and `onChange`, or manages itself from a starting value. Choose one, and say so in the name: `value` or `defaultValue`.

Changing mode along the way creates bugs that are hard to read. In React, a `value` that goes from `undefined` to text triggers a warning about exactly this.

## Effects

An effect synchronises with something outside: the network, a timer, a browser listener, a library without React. For anything else, there is a simpler way:

| Temptation | Better |
| --- | --- |
| Calculate a total in an effect | Calculate it during render |
| React to a click in an effect | Do it in the click handler |
| Reset state when the identifier changes | Give the component `key={id}` |
| Tell the parent after a change | Call its function when the change happens |

Every effect that starts something returns a way to stop it:

```jsx
useEffect(() => {
  const close = (e) => { if (e.key === 'Escape') onClose() }
  document.addEventListener('keydown', close)
  return () => document.removeEventListener('keydown', close)
}, [onClose])
```

Do not silence the warning about dependencies. It often points to an old value the effect still remembers.

## Lists

`key` identifies a piece of data, not a position. With the index, deleting the first row leaves its typed text in the second. A random key recreates everything at every render.

## Extending what exists

In this order: use the component as it is, pass it content, add a variant that others can use, and only then create a new one.

Before changing a shared component, find where it is used and open the most different cases. A margin added for one screen moves all the others: the space around a component belongs to whoever places it.

## Warning signs

- The parent reaches inside the child with a CSS selector.
- A value crosses four levels that do not use it.
- The component checks which page it is on.
- A name contains "and", "new", "v2" or "final".
