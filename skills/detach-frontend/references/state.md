# State

> Read when information changes as people act, lives in several places or gets lost.

## Where does it live?

| Nature | Place |
| --- | --- |
| Can be worked out from something else | Nowhere: calculate it |
| Page, filter, sort, tab, search | The address |
| Comes from the server | The project's request cache |
| Text being typed, open menu | The closest component |
| Needed by two neighbours | Their shared parent |
| Session, language, theme | A context or a global store |
| A choice to restore next time | Browser storage, or the account |

Start as low as possible and move up when a real need requires it.

## One source

The same number kept in two places will end up different. Keep the identifier of the chosen course, not a copy of the course: the copy keeps the old price.

An edit form is an exception. It starts from a copy on purpose. Decide what happens if the original changes while someone is typing.

## Make the impossible impossible

Three booleans allow "sent, failed and in progress". A single value does not:

```ts
type Sending =
  | { step: 'idle' }
  | { step: 'in-progress' }
  | { step: 'received'; reference: string }
  | { step: 'refused'; reason: string }
  | { step: 'no-answer' }
```

The reference exists only once the request is received. The code that displays it cannot forget that.

When several actions change several fields together, write the allowed moves in one function. In React, `useReducer` suits this.

## The previous value

A function keeps the values from the moment it was created. After a wait, they may have changed.

- To calculate from the previous value, pass a function: `setCount((n) => n + 1)`.
- After an `await`, check that the response still matches what is on screen. See [Waiting for data](waiting.md).
- Do not change an array or object in place: the screen may ignore it. `sort()` changes the array, `toSorted()` returns another.

## The address

- Read state from the address instead of copying it into local state.
- Add a history entry for what people see as a change of page. Replace the entry for each letter typed in a search.
- Accept a missing, old or wrong value without breaking.
- Never put an email, a token or personal data there: addresses end up in history and logs.

Try the Back button after each step.

## Browser storage

- It can be full, blocked or erased: wrap reading and writing in a `try`.
- It contains yesterday's version. Validate what you read, and number the format if it may change.
- It does not exist on the server. Reading it during the first render creates a gap between the HTML received and the screen.
- Do not keep a secret there: any script on the page can read it.
- Two open tabs share `localStorage`. The `storage` event tells the other tabs, not the one that writes.

## Server and browser

With server rendering, the first display must be identical on both sides. Today's date, random values, time zone, screen width and storage give different results. Send the value from the server, or show it after mounting in a space already reserved.

## Try

Back, Forward, reloading in the middle of a step, two tabs, a link opened by someone else, two clicks before the response.
