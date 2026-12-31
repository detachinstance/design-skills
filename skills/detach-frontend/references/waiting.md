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

## Trying again automatically

Repeat by yourself only what is safe to repeat and might work next time.

| What happened | Try again? |
| --- | --- |
| A read: no network, no answer in time, 5xx | Yes, two or three times, waiting longer each time, with a little chance in the delay so that everyone does not return together |
| A read: 429 | Yes, after `Retry-After` |
| Any other 4xx | No: the same request gets the same refusal |
| A write | No, unless the server recognises a repeat by a unique key sent with each attempt. Without one, a lost answer becomes two orders |

`Retry-After` holds seconds or a date. From another domain, JavaScript reads `null` unless the server lists it in `Access-Control-Expose-Headers`: have a delay ready. If it asks for minutes, say so instead of waiting in silence. Then stop, and show a button.

A person who presses Retry on a write faces the same risk: see the third ending in [Forms](forms.md).

## Saving over someone else

Two people open the same page. One saves, then the other, whose older copy erases the first change with no error anywhere.

Send back the version you loaded. With HTTP, that is the `ETag` of the reading, returned in `If-Match`: the server answers 412 if the content has changed since. A version number in the data works too. In both cases **the server must compare**: sending it alone protects nothing.

On refusal, keep what the person typed, show what changed, and let them choose. Do not send again with the new version by yourself: that is the overwriting you wanted to avoid. The same rule covers a second tab and a draft restored later.

## Time

Two different things, on two clocks:

- **The press is acknowledged at once**: the button looks pressed, the tab is selected, a second send is blocked. Never delay this, or people press again.
- **The waiting indicator comes later**, and only if the answer is not there yet. An indicator that flashes looks like a fault. Once shown, it stays long enough to be seen.

To start with, wait 150 to 300 ms before showing it and keep it 300 to 500 ms. These are settings, not laws: adjust them to the real response times. When an error arrives, show it without waiting for that minimum.

- Reserve the final space, so the page does not jump when the content arrives.
- Stop timers, listeners and requests when the screen goes away.

## Try

Slow the network, swap the order of two responses, return an empty list, then an error after a first success. Answer in 50 ms, then in 400 ms: neither should flash. Save the same page from two tabs.
