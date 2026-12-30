# Waiting for data

> Read when a page shows data it has to go and fetch.

## Tell the truth at every moment

"No courses" is a statement. Only write it after a response confirms it. Before that, the page does not know yet.

| Situation | On screen |
| --- | --- |
| First request in progress | Space for the content, or a word |
| Empty response | What is missing, and what to do |
| Search with no results | The words searched, and how to widen the search |
| Failure, nothing to show | The problem and a button to try again |
| Failure, older data available | The data, marked as older |
| Refresh | The content stays, with a discreet sign |

One variable that names the situation is better than separate `loading`, `error` and `empty`. Three booleans allow "failed and loading".

## The late response

Two requests leave. The first comes back last and replaces the right answer. It happens with search as you type, counters and quick tab changes.

```js
let latest = 0

async function showPlaces(id) {
  const number = ++latest
  const places = await readPlaces(id)
  if (number !== latest) return
  render(places)
}
```

Cancelling the old request with `AbortController` also saves bandwidth. The check above still helps for anything that cannot be cancelled. If the project already uses a request library, use its own mechanism.

## Showing before confirmation

Showing a "like" straight away is pleasant and easy to undo. For a payment, a sign-up or a deletion, wait for the response.

When you do show early, keep the old value, put it back if the server refuses, and say so.

## Time

- Below about a tenth of a second, show nothing: an indicator that flashes looks like a fault.
- Reserve the final space, so the page does not jump when the content arrives.
- Stop timers, listeners and requests when the screen goes away.

## Try

Slow the network, swap the order of two responses, return an empty list, then an error after a first success.
